import { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, Briefcase, Building2, Calendar, CheckCircle, 
  Clock, FileText, Mail, MapPin, Phone, Upload, User, 
  Users, X, ChevronRight, AlertCircle, Loader2
} from 'lucide-react';
import { publicApi, isNetworkError } from '../../services/publicApi';
import { useAuth } from '../../hooks/useAuth';
import './InternshipApplicationPage.css';

/* ─── Helpers ──────────────────────────────────────────────────────────── */
const fmt = d => d ? new Date(d).toLocaleDateString(localStorage.getItem('language') === 'am' ? 'am-ET-u-ca-gregory' : undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
const localKey = (base, email) => `${base}:${String(email || 'guest').toLowerCase()}`;
const readLocal = (key, fallback = []) => { try { const v = localStorage.getItem(key); const parsed = v ? JSON.parse(v) : fallback; return Array.isArray(parsed) ? parsed : fallback } catch { return fallback } };
const writeLocal = (key, value) => { try { localStorage.setItem(key, JSON.stringify(value)); return true } catch { return false } };
const makeRef = prefix => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

const INITIAL_FORM = {
  firstName: '',
  lastName: '',
  email: '',
  phone: '',
  gender: 'Female',
  university: '',
  major: '',
  yearOfStudy: '',
  gpa: '',
  linkedin: '',
  portfolio: '',
  coverLetter: '',
  motivation: '',
  availability: '',
  hearAboutUs: '',
};

/* ─── Step indicator ───────────────────────────────────────────────────── */
function StepIndicator({ current, total, labels }) {
  return (
    <div className="ia-steps" role="progressbar" aria-valuenow={current} aria-valuemax={total}>
      {labels.map((label, i) => {
        const idx = i + 1;
        const isDone = idx < current;
        const isActive = idx === current;
        return (
          <div key={idx} className={`ia-step ${isDone ? 'done' : ''} ${isActive ? 'active' : ''}`}>
            <div className="ia-step__circle">
              {isDone ? <CheckCircle size={14} /> : <span>{idx}</span>}
            </div>
            <span className="ia-step__label">{label}</span>
            {i < total - 1 && <div className="ia-step__line" />}
          </div>
        );
      })}
    </div>
  );
}

/* ─── Field components ─────────────────────────────────────────────────── */
function Field({ label, required, error, children, hint }) {
  return (
    <div className={`ia-field ${error ? 'ia-field--error' : ''}`}>
      <label className="ia-label">
        {label} {required && <span className="ia-required">*</span>}
      </label>
      {children}
      {hint && !error && <span className="ia-hint">{hint}</span>}
      {error && <span className="ia-field-error"><AlertCircle size={12} /> {error}</span>}
    </div>
  );
}

/* ─── File Upload ──────────────────────────────────────────────────────── */
function FileUpload({ value, onChange, error }) {
  const { t } = useTranslation();
  const ref = useRef();
  const [dragging, setDragging] = useState(false);

  const handleDrop = (e) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) onChange(file);
  };

  const handleDragOver = (e) => { e.preventDefault(); setDragging(true); };
  const handleDragLeave = () => setDragging(false);

  return (
    <div
      className={`ia-file-drop ${dragging ? 'dragging' : ''} ${error ? 'error' : ''} ${value ? 'has-file' : ''}`}
      onClick={() => !value && ref.current?.click()}
      onDrop={handleDrop}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      role="button"
      tabIndex={0}
      onKeyDown={e => e.key === 'Enter' && !value && ref.current?.click()}
      aria-label={t('internshipApplication.uploadCv')}
    >
      <input
        ref={ref}
        type="file"
        accept=".pdf,.doc,.docx"
        style={{ display: 'none' }}
        onChange={e => e.target.files[0] && onChange(e.target.files[0])}
      />
      {value ? (
        <div className="ia-file-preview">
          <FileText size={24} color="#f27c22" />
          <div>
            <strong>{value.name}</strong>
            <span>{(value.size / 1024).toFixed(0)} KB</span>
          </div>
          <button
            className="ia-file-remove"
            type="button"
            onClick={e => { e.stopPropagation(); onChange(null); }}
            aria-label={t('internshipApplication.removeFile')}
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div className="ia-file-empty">
          <div className="ia-file-icon"><Upload size={22} /></div>
          <strong>{t('internshipApplication.dropCv')}</strong>
          <span>{t('internshipApplication.fileTypes')}</span>
        </div>
      )}
    </div>
  );
}

/* ─── Success screen ───────────────────────────────────────────────────── */
function SuccessScreen({ internship, refNumber }) {
  const { t } = useTranslation();
  return (
    <div className="ia-success">
      <div className="ia-success__glow" />
      <div className="ia-success__icon">
        <CheckCircle size={36} />
      </div>
      <span className="ia-success__eyebrow">{t('internshipApplication.success.eyebrow')}</span>
      <h2>{t('internshipApplication.success.title', { title: internship.title })}</h2>
      <p className="ia-success__message">
        {t('internshipApplication.success.message')} <strong>{t('internshipApplication.success.reviewTime')}</strong>.
      </p>
      <div className="ia-success__ref">
        <span>{t('internshipApplication.success.reference')}</span>
        <strong>{refNumber}</strong>
        <small>{t('internshipApplication.success.keepReference')}</small>
      </div>
      <div className="ia-success__timeline">
        {[
          { icon: <CheckCircle size={16} />, label: t('internshipApplication.success.timelineSubmitted'), done: true },
          { icon: <Clock size={16} />, label: t('internshipApplication.success.timelineReview'), done: false },
          { icon: <Users size={16} />, label: t('internshipApplication.success.timelineInterview'), done: false },
          { icon: <Briefcase size={16} />, label: t('internshipApplication.success.timelineStart'), done: false },
        ].map((step, i) => (
          <div key={i} className={`ia-timeline-step ${step.done ? 'done' : ''}`}>
            <div className="ia-timeline-icon">{step.icon}</div>
            <span>{step.label}</span>
          </div>
        ))}
      </div>
      <div className="ia-success__actions">
        <Link to="/internships" className="ia-btn ia-btn--secondary">
          <ArrowLeft size={16} /> {t('internshipApplication.browseInternships')}
        </Link>
        <Link to="/my-applications" className="ia-btn ia-btn--primary">
          {t('internshipApplication.trackApplications')} <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}

/* ─── Main Page ────────────────────────────────────────────────────────── */
export default function InternshipApplicationPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const { user } = useAuth();

  const [internship, setInternship] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');

  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [cvFile, setCvFile] = useState(null);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [done, setDone] = useState(false);
  const [refNumber, setRefNumber] = useState('');

  const STEPS = [
    t('internshipApplication.steps.personal'),
    t('internshipApplication.steps.education'),
    t('internshipApplication.steps.documents'),
    t('internshipApplication.steps.review'),
  ];

  /* load internship */
  useEffect(() => {
    let active = true;
    setLoading(true);
    publicApi.getInternship(id)
      .then(v => active && setInternship(v))
      .catch(e => active && !isNetworkError(e) && setLoadError(e.message || 'Internship not found.'))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [id]);

  /* pre-fill from user */
  useEffect(() => {
    if (!user) return;
    const parts = (user.name || user.fullName || '').split(' ');
    setForm(f => ({
      ...f,
      firstName: f.firstName || parts[0] || '',
      lastName: f.lastName || parts.slice(1).join(' ') || '',
      email: f.email || user.email || '',
    }));
  }, [user]);

  /* ── Validate step ── */
  const validateStep = (s) => {
    const errs = {};
    if (s === 1) {
      if (!form.firstName.trim()) errs.firstName = t('internshipApplication.errors.firstName');
      if (!form.lastName.trim()) errs.lastName = t('internshipApplication.errors.lastName');
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = t('internshipApplication.errors.email');
      if (!form.phone.trim()) errs.phone = t('internshipApplication.errors.phone');
      else if (!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())) errs.phone = t('internshipApplication.errors.validPhone');
      if (!form.gender) errs.gender = t('internshipApplication.errors.gender');
    }
    if (s === 2) {
      if (!form.university.trim()) errs.university = t('internshipApplication.errors.university');
      if (!form.major.trim()) errs.major = t('internshipApplication.errors.major');
      if (!form.yearOfStudy) errs.yearOfStudy = t('internshipApplication.errors.year');
    }
    if (s === 3) {
      if (!cvFile) errs.cvFile = t('internshipApplication.errors.cv');
      else if (cvFile.size > 5 * 1024 * 1024) errs.cvFile = t('internshipApplication.errors.fileSize');
      if (!form.coverLetter.trim() || form.coverLetter.trim().length < 50)
        errs.coverLetter = t('internshipApplication.errors.coverLetter');
    }
    return errs;
  };

  const next = () => {
    const errs = validateStep(step);
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep(s => Math.min(s + 1, STEPS.length));
  };

  const prev = () => { setErrors({}); setStep(s => Math.max(s - 1, 1)); };

  /* ── Submit ── */
  const submit = async () => {
    const errs = validateStep(3);
    if (Object.keys(errs).length) { setErrors(errs); setStep(3); return; }
    setSubmitting(true);
    setSubmitError('');
    try {
      let cvUrl = '';
      if (cvFile) {
        cvUrl = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(new Error('Failed to read file'));
          reader.readAsDataURL(cvFile);
        });
      }
      const payload = { ...form };
      if (cvUrl) payload.cvUrl = cvUrl;
      // Strip empty or whitespace-only values
      Object.keys(payload).forEach(key => {
        if (payload[key] === '' || payload[key] === null || payload[key] === undefined) {
          delete payload[key];
        }
      });
      const res = await publicApi.applyInternship(id, payload);
      const ref = res?.referenceNumber || res?.data?.referenceNumber || makeRef('INT');
      setRefNumber(ref);
      setDone(true);
    } catch (err) {
      if (!isNetworkError(err)) {
        setSubmitError(err.message || t('internshipApplication.errors.submit'));
        return;
      }
      // Offline fallback
      const key = localKey('gcode-my-applications', user?.email || form.email);
      const submittedAt = new Date().toISOString();
      const ref = makeRef('INT');
      writeLocal(key, [
        { id: Date.now(), internshipId: id, internshipTitle: internship?.title, createdAt: submittedAt, submittedAt, referenceNumber: ref, status: 'Pending' },
        ...readLocal(key, []),
      ]);
      setRefNumber(ref);
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  const update = (field) => (e) => setForm(f => ({ ...f, [field]: e.target.value }));

  /* ── Render states ── */
  if (loading) return (
    <div className="ia-page ia-page--loading">
      <div className="ia-spinner"><Loader2 size={32} className="ia-spin" /></div>
      <p>{t('internshipApplication.loading')}</p>
    </div>
  );

  if (loadError || !internship) return (
    <div className="ia-page ia-page--error">
      <AlertCircle size={48} color="#ef4444" />
      <h2>{t('internshipApplication.notFound')}</h2>
      <p>{loadError || t('internshipApplication.notFoundText')}</p>
      <Link to="/internships" className="ia-btn ia-btn--primary">{t('internshipApplication.browseInternships')}</Link>
    </div>
  );

  const isPast = internship.deadline ? new Date(internship.deadline) < new Date() : false;
  const isClosed = internship.status === 'closed' || isPast;

  if (isClosed) return (
    <div className="ia-page ia-page--error">
      <AlertCircle size={48} color="#dc2626" />
      <h2>{t('internshipApplication.closedTitle', 'Applications Closed')}</h2>
      <p>{t('internshipApplication.closedDesc', 'The application period for this internship has closed because the deadline has passed.')}</p>
      <Link to="/internships" className="ia-btn ia-btn--primary">{t('internshipApplication.browseInternships', 'Browse Open Internships')}</Link>
    </div>
  );

  if (done) return (
    <div className="ia-page">
      <div className="ia-container ia-container--narrow">
        <SuccessScreen internship={internship} refNumber={refNumber} />
      </div>
    </div>
  );

  return (
    <div className="ia-page">
      {/* Hero Header */}
      <div className="ia-hero">
        <div className="ia-hero__bg" />
        <div className="ia-container">
          <Link to="/internships" className="ia-back-link">
            <ArrowLeft size={16} /> {t('internshipApplication.backToInternships')}
          </Link>
          <div className="ia-hero__content">
            <div className="ia-hero__text">
              <span className="ia-hero__kicker">{t('internshipApplication.kicker')}</span>
              <h1 className="ia-hero__title">{internship.title}</h1>
              <div className="ia-hero__meta">
                {internship.department && (
                  <span><Building2 size={14} /> {internship.department}</span>
                )}
                {internship.location && (
                  <span><MapPin size={14} /> {internship.location}</span>
                )}
                {internship.deadline && (
                  <span><Calendar size={14} /> {t('internshipApplication.deadline')}: {fmt(internship.deadline)}</span>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Step Indicator */}
      <div className="ia-step-bar">
        <div className="ia-container">
          <StepIndicator current={step} total={STEPS.length} labels={STEPS} />
        </div>
      </div>

      {/* Form Body */}
      <div className="ia-container ia-container--with-sidebar">

        {/* Main Form */}
        <div className="ia-form-wrap">
          {submitError && (
            <div className="ia-alert ia-alert--error">
              <AlertCircle size={16} /> {submitError}
            </div>
          )}

          {/* Step 1: Personal Info */}
          {step === 1 && (
            <div className="ia-form-section">
              <div className="ia-section-header">
                <div className="ia-section-icon"><User size={18} /></div>
                <div>
                  <h2>{t('internshipApplication.personalTitle')}</h2>
                  <p>{t('internshipApplication.personalSubtitle')}</p>
                </div>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label={t('internshipApplication.firstName')} required error={errors.firstName}>
                  <input className="ia-input" value={form.firstName} onChange={update('firstName')}
                    placeholder="e.g. Abebe" autoComplete="given-name" />
                </Field>
                <Field label={t('internshipApplication.lastName')} required error={errors.lastName}>
                  <input className="ia-input" value={form.lastName} onChange={update('lastName')}
                    placeholder="e.g. Kebede" autoComplete="family-name" />
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label={t('internshipApplication.email')} required error={errors.email} hint={t('internshipApplication.emailHint')}>
                  <div className="ia-input-icon-wrap">
                    <Mail size={16} className="ia-input-icon" />
                    <input className="ia-input ia-input--icon" type="email" value={form.email}
                      onChange={update('email')} placeholder="your@email.com" autoComplete="email" />
                  </div>
                </Field>
                <Field label={t('internshipApplication.phone')} required error={errors.phone} hint={t('internshipApplication.phoneHint')}>
                  <div className="ia-input-icon-wrap">
                    <Phone size={16} className="ia-input-icon" />
                    <input className="ia-input ia-input--icon" type="tel" value={form.phone}
                      onChange={update('phone')} placeholder="+251 91 234 5678" autoComplete="tel" />
                  </div>
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label={t('internshipApplication.gender')} required error={errors.gender}>
                  <select className="ia-input ia-select" value={form.gender} onChange={update('gender')}>
                    <option value="Female">{t('internshipApplication.genders.female')}</option>
                    <option value="Male">{t('internshipApplication.genders.male')}</option>
                    <option value="Non-binary">{t('internshipApplication.genders.nonBinary')}</option>
                    <option value="Prefer not to say">{t('internshipApplication.genders.preferNotToSay')}</option>
                  </select>
                </Field>
                <Field label={t('internshipApplication.linkedin')} hint={t('internshipApplication.optional')}>
                  <input className="ia-input" value={form.linkedin} onChange={update('linkedin')}
                    placeholder="linkedin.com/in/your-profile" />
                </Field>
              </div>
            </div>
          )}

          {/* Step 2: Education */}
          {step === 2 && (
            <div className="ia-form-section">
              <div className="ia-section-header">
                <div className="ia-section-icon"><Briefcase size={18} /></div>
                <div>
                  <h2>{t('internshipApplication.educationTitle')}</h2>
                  <p>{t('internshipApplication.educationSubtitle')}</p>
                </div>
              </div>
              <Field label={t('internshipApplication.university')} required error={errors.university}>
                <input className="ia-input" value={form.university} onChange={update('university')}
                  placeholder="e.g. Addis Ababa University" />
              </Field>
              <div className="ia-grid ia-grid--2">
                <Field label={t('internshipApplication.major')} required error={errors.major}>
                  <input className="ia-input" value={form.major} onChange={update('major')}
                    placeholder="e.g. Computer Science" />
                </Field>
                <Field label={t('internshipApplication.year')} required error={errors.yearOfStudy}>
                  <select className="ia-input ia-select" value={form.yearOfStudy} onChange={update('yearOfStudy')}>
                    <option value="">{t('internshipApplication.selectYear')}</option>
                    <option value="1st Year">{t('internshipApplication.years.first')}</option>
                    <option value="2nd Year">{t('internshipApplication.years.second')}</option>
                    <option value="3rd Year">{t('internshipApplication.years.third')}</option>
                    <option value="4th Year">{t('internshipApplication.years.fourth')}</option>
                    <option value="5th Year">{t('internshipApplication.years.fifth')}</option>
                    <option value="Graduate">{t('internshipApplication.years.graduate')}</option>
                    <option value="Recent Graduate">{t('internshipApplication.years.recentGraduate')}</option>
                  </select>
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label="GPA / CGPA" hint={t('internshipApplication.gpaHint')}>
                  <input className="ia-input" value={form.gpa} onChange={update('gpa')}
                    placeholder="e.g. 3.75 / 4.00" />
                </Field>
                <Field label={t('internshipApplication.availability')} hint={t('internshipApplication.availabilityHint')}>
                  <select className="ia-input ia-select" value={form.availability} onChange={update('availability')}>
                    <option value="">{t('internshipApplication.selectAvailability')}</option>
                    <option value="Immediately">{t('internshipApplication.availabilityOptions.immediately')}</option>
                    <option value="2 weeks">{t('internshipApplication.availabilityOptions.twoWeeks')}</option>
                    <option value="1 month">{t('internshipApplication.availabilityOptions.oneMonth')}</option>
                    <option value="3 months">{t('internshipApplication.availabilityOptions.threeMonths')}</option>
                    <option value="After graduation">{t('internshipApplication.availabilityOptions.afterGraduation')}</option>
                  </select>
                </Field>
              </div>
              <Field label={t('internshipApplication.portfolio')} hint={t('internshipApplication.portfolioHint')}>
                <input className="ia-input" value={form.portfolio} onChange={update('portfolio')}
                  placeholder="github.com/yourname or your-portfolio.com" />
              </Field>
              <Field label={t('internshipApplication.heardAbout')} hint={t('internshipApplication.optional')}>
                <select className="ia-input ia-select" value={form.hearAboutUs} onChange={update('hearAboutUs')}>
                  <option value="">{t('internshipApplication.select')}</option>
                  <option value="Website">gCODE Hub</option>
                  <option value="Social Media">{t('internshipApplication.heardOptions.social')}</option>
                  <option value="University">{t('internshipApplication.heardOptions.university')}</option>
                  <option value="Friend">{t('internshipApplication.heardOptions.friend')}</option>
                  <option value="Job Board">{t('internshipApplication.heardOptions.jobBoard')}</option>
                  <option value="Other">{t('internshipApplication.heardOptions.other')}</option>
                </select>
              </Field>
            </div>
          )}

          {/* Step 3: Documents */}
          {step === 3 && (
            <div className="ia-form-section">
              <div className="ia-section-header">
                <div className="ia-section-icon"><FileText size={18} /></div>
                <div>
                  <h2>{t('internshipApplication.documentsTitle')}</h2>
                  <p>{t('internshipApplication.documentsSubtitle')}</p>
                </div>
              </div>
              <Field label={t('internshipApplication.cv')} required error={errors.cvFile}>
                <FileUpload value={cvFile} onChange={setCvFile} error={!!errors.cvFile} />
              </Field>
              <Field label={t('internshipApplication.coverLetter')} required error={errors.coverLetter}
                hint={t('internshipApplication.characterHint', { count: form.coverLetter.length })}>
                <textarea
                  className="ia-input ia-textarea"
                  value={form.coverLetter}
                  onChange={update('coverLetter')}
                  placeholder={t('internshipApplication.coverLetterPlaceholder')}
                  rows={8}
                />
              </Field>
              <Field label={t('internshipApplication.motivation')} hint={t('internshipApplication.motivationHint')}>
                <textarea
                  className="ia-input ia-textarea"
                  value={form.motivation}
                  onChange={update('motivation')}
                  placeholder={t('internshipApplication.motivationPlaceholder')}
                  rows={4}
                />
              </Field>
            </div>
          )}

          {/* Step 4: Review */}
          {step === 4 && (
            <div className="ia-form-section">
              <div className="ia-section-header">
                <div className="ia-section-icon"><CheckCircle size={18} /></div>
                <div>
                  <h2>{t('internshipApplication.reviewTitle')}</h2>
                  <p>{t('internshipApplication.reviewSubtitle')}</p>
                </div>
              </div>

              <div className="ia-review-group">
                <h3 className="ia-review-title">{t('internshipApplication.personalTitle')}</h3>
                <div className="ia-review-grid">
                  {[
                    { label: t('internshipApplication.fullName'), value: `${form.firstName} ${form.lastName}` },
                    { label: t('internshipApplication.email'), value: form.email },
                    { label: t('internshipApplication.phone'), value: form.phone },
                    { label: t('internshipApplication.gender'), value: t(`internshipApplication.genders.${form.gender === 'Female' ? 'female' : form.gender === 'Male' ? 'male' : form.gender === 'Non-binary' ? 'nonBinary' : 'preferNotToSay'}`) },
                    { label: 'LinkedIn', value: form.linkedin || '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="ia-review-item">
                      <span className="ia-review-label">{label}</span>
                      <span className="ia-review-value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ia-review-group">
                <h3 className="ia-review-title">{t('internshipApplication.educationTitle')}</h3>
                <div className="ia-review-grid">
                  {[
                    { label: t('internshipApplication.university'), value: form.university },
                    { label: t('internshipApplication.major'), value: form.major },
                    { label: t('internshipApplication.year'), value: form.yearOfStudy ? t(`internshipApplication.years.${{ '1st Year': 'first', '2nd Year': 'second', '3rd Year': 'third', '4th Year': 'fourth', '5th Year': 'fifth', Graduate: 'graduate', 'Recent Graduate': 'recentGraduate' }[form.yearOfStudy] || 'first'}`) : '—' },
                    { label: 'GPA', value: form.gpa || '—' },
                    { label: t('internshipApplication.availability'), value: form.availability ? t(`internshipApplication.availabilityOptions.${{ Immediately: 'immediately', '2 weeks': 'twoWeeks', '1 month': 'oneMonth', '3 months': 'threeMonths', 'After graduation': 'afterGraduation' }[form.availability] || 'immediately'}`) : '—' },
                    { label: t('internshipApplication.portfolio'), value: form.portfolio || '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="ia-review-item">
                      <span className="ia-review-label">{label}</span>
                      <span className="ia-review-value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ia-review-group">
                <h3 className="ia-review-title">{t('internshipApplication.documentsTitle')}</h3>
                {cvFile ? (
                  <div className="ia-review-file">
                    <FileText size={18} color="#f27c22" />
                    <span>{cvFile.name}</span>
                    <span className="ia-review-file-size">{(cvFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                ) : <p className="ia-review-missing">{t('internshipApplication.noCv')}</p>}
                {form.coverLetter && (
                  <div className="ia-review-letter">
                    <h4>{t('internshipApplication.coverLetter')}</h4>
                    <p>{form.coverLetter.length > 300 ? form.coverLetter.slice(0, 300) + '…' : form.coverLetter}</p>
                  </div>
                )}
              </div>

              <div className="ia-terms">
                <p>
                  {t('internshipApplication.terms')}
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="ia-nav-buttons">
            {step > 1 && (
              <button type="button" className="ia-btn ia-btn--ghost" onClick={prev}>
                <ArrowLeft size={16} /> {t('internshipApplication.previous')}
              </button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length ? (
              <button type="button" className="ia-btn ia-btn--primary" onClick={next}>
                {t('internshipApplication.continue')} <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="ia-btn ia-btn--submit"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? (
                  <><Loader2 size={16} className="ia-spin" /> {t('internshipApplication.submitting')}</>
                ) : (
                  <><CheckCircle size={16} /> {t('internshipApplication.submit')}</>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="ia-sidebar">
          <div className="ia-sidebar-card">
            <h3 className="ia-sidebar-title">{t('internshipApplication.aboutRole')}</h3>
            <div className="ia-sidebar-detail">
              <Building2 size={16} />
              <span>{internship.department || t('internshipApplication.technology')}</span>
            </div>
            <div className="ia-sidebar-detail">
              <MapPin size={16} />
              <span>{internship.location || t('internshipApplication.ethiopia')}</span>
            </div>
            {internship.deadline && (
              <div className="ia-sidebar-detail">
                <Calendar size={16} />
                <span>{t('internshipApplication.deadline')}: {fmt(internship.deadline)}</span>
              </div>
            )}
            {internship.description && (
              <p className="ia-sidebar-desc">{internship.description.slice(0, 200)}{internship.description.length > 200 ? '…' : ''}</p>
            )}
          </div>

          <div className="ia-sidebar-card ia-sidebar-card--tips">
            <h3 className="ia-sidebar-title">{t('internshipApplication.tipsTitle')}</h3>
            <ul className="ia-tips-list">
              <li>{t('internshipApplication.tips.tailor')}</li>
              <li>{t('internshipApplication.tips.highlight')}</li>
              <li>{t('internshipApplication.tips.concise')}</li>
              <li>{t('internshipApplication.tips.contact')}</li>
            </ul>
          </div>

          <div className="ia-sidebar-progress">
            <div className="ia-sidebar-progress-label">
              <span>{t('internshipApplication.stepProgress', { step, total: STEPS.length })}</span>
              <span>{t('internshipApplication.percentComplete', { percent: Math.round((step / STEPS.length) * 100) })}</span>
            </div>
            <div className="ia-progress-bar">
              <div className="ia-progress-fill" style={{ width: `${(step / STEPS.length) * 100}%` }} />
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
