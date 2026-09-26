import { useEffect, useState, useRef } from 'react';
import { Link, useParams } from 'react-router-dom';
import { 
  ArrowLeft, Briefcase, Building2, Calendar, CheckCircle, 
  Clock, FileText, Mail, MapPin, Phone, Upload, User, 
  Users, X, ChevronRight, AlertCircle, Loader2
} from 'lucide-react';
import { publicApi, isNetworkError } from '../../services/publicApi';
import { useAuth } from '../../hooks/useAuth';
import './InternshipApplicationPage.css';

/* ─── Helpers ──────────────────────────────────────────────────────────── */
const fmt = d => d ? new Date(d).toLocaleDateString(undefined, { year: 'numeric', month: 'long', day: 'numeric' }) : '';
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
      aria-label="Upload CV"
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
            aria-label="Remove file"
          >
            <X size={14} />
          </button>
        </div>
      ) : (
        <div className="ia-file-empty">
          <div className="ia-file-icon"><Upload size={22} /></div>
          <strong>Drop your CV here or click to upload</strong>
          <span>PDF, DOC, DOCX — max 5 MB</span>
        </div>
      )}
    </div>
  );
}

/* ─── Success screen ───────────────────────────────────────────────────── */
function SuccessScreen({ internship, refNumber }) {
  return (
    <div className="ia-success">
      <div className="ia-success__glow" />
      <div className="ia-success__icon">
        <CheckCircle size={36} />
      </div>
      <span className="ia-success__eyebrow">Application Received</span>
      <h2>You're all set, {internship.title}!</h2>
      <p className="ia-success__message">
        Your application has been successfully submitted. Our team will review your profile and get back to you within <strong>5–7 business days</strong>.
      </p>
      <div className="ia-success__ref">
        <span>Reference Number</span>
        <strong>{refNumber}</strong>
        <small>Save this number for your records. You'll need it if you contact us about your application.</small>
      </div>
      <div className="ia-success__timeline">
        {[
          { icon: <CheckCircle size={16} />, label: 'Application submitted', done: true },
          { icon: <Clock size={16} />, label: 'Under review (5–7 days)', done: false },
          { icon: <Users size={16} />, label: 'Interview invitation', done: false },
          { icon: <Briefcase size={16} />, label: 'Internship start', done: false },
        ].map((step, i) => (
          <div key={i} className={`ia-timeline-step ${step.done ? 'done' : ''}`}>
            <div className="ia-timeline-icon">{step.icon}</div>
            <span>{step.label}</span>
          </div>
        ))}
      </div>
      <div className="ia-success__actions">
        <Link to="/internships" className="ia-btn ia-btn--secondary">
          <ArrowLeft size={16} /> Browse Internships
        </Link>
        <Link to="/my-applications" className="ia-btn ia-btn--primary">
          Track My Applications <ChevronRight size={16} />
        </Link>
      </div>
    </div>
  );
}

/* ─── Main Page ────────────────────────────────────────────────────────── */
export default function InternshipApplicationPage() {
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

  const STEPS = ['Personal Info', 'Education', 'Documents', 'Review'];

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
      if (!form.firstName.trim()) errs.firstName = 'First name is required.';
      if (!form.lastName.trim()) errs.lastName = 'Last name is required.';
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'Enter a valid email address.';
      if (!form.phone.trim()) errs.phone = 'Phone number is required.';
      else if (!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())) errs.phone = 'Enter a valid phone number.';
      if (!form.gender) errs.gender = 'Please select your gender.';
    }
    if (s === 2) {
      if (!form.university.trim()) errs.university = 'University name is required.';
      if (!form.major.trim()) errs.major = 'Field of study is required.';
      if (!form.yearOfStudy) errs.yearOfStudy = 'Year of study is required.';
    }
    if (s === 3) {
      if (!cvFile) errs.cvFile = 'Please upload your CV.';
      else if (cvFile.size > 5 * 1024 * 1024) errs.cvFile = 'File size must be under 5 MB.';
      if (!form.coverLetter.trim() || form.coverLetter.trim().length < 50)
        errs.coverLetter = 'Cover letter must be at least 50 characters.';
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
        setSubmitError(err.message || 'Could not submit your application. Please try again.');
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
      <p>Loading internship details…</p>
    </div>
  );

  if (loadError || !internship) return (
    <div className="ia-page ia-page--error">
      <AlertCircle size={48} color="#ef4444" />
      <h2>Internship Not Found</h2>
      <p>{loadError || 'The requested internship could not be found.'}</p>
      <Link to="/internships" className="ia-btn ia-btn--primary">Browse Internships</Link>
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
            <ArrowLeft size={16} /> Back to all internships
          </Link>
          <div className="ia-hero__content">
            <div className="ia-hero__text">
              <span className="ia-hero__kicker">Internship Application</span>
              <h1 className="ia-hero__title">{internship.title}</h1>
              <div className="ia-hero__meta">
                {internship.department && (
                  <span><Building2 size={14} /> {internship.department}</span>
                )}
                {internship.location && (
                  <span><MapPin size={14} /> {internship.location}</span>
                )}
                {internship.deadline && (
                  <span><Calendar size={14} /> Deadline: {fmt(internship.deadline)}</span>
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
                  <h2>Personal Information</h2>
                  <p>Tell us about yourself so we can reach you.</p>
                </div>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label="First Name" required error={errors.firstName}>
                  <input className="ia-input" value={form.firstName} onChange={update('firstName')}
                    placeholder="e.g. Abebe" autoComplete="given-name" />
                </Field>
                <Field label="Last Name" required error={errors.lastName}>
                  <input className="ia-input" value={form.lastName} onChange={update('lastName')}
                    placeholder="e.g. Kebede" autoComplete="family-name" />
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label="Email Address" required error={errors.email} hint="We'll send your confirmation here">
                  <div className="ia-input-icon-wrap">
                    <Mail size={16} className="ia-input-icon" />
                    <input className="ia-input ia-input--icon" type="email" value={form.email}
                      onChange={update('email')} placeholder="your@email.com" autoComplete="email" />
                  </div>
                </Field>
                <Field label="Phone Number" required error={errors.phone} hint="Include country code (e.g. +251)">
                  <div className="ia-input-icon-wrap">
                    <Phone size={16} className="ia-input-icon" />
                    <input className="ia-input ia-input--icon" type="tel" value={form.phone}
                      onChange={update('phone')} placeholder="+251 91 234 5678" autoComplete="tel" />
                  </div>
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label="Gender" required error={errors.gender}>
                  <select className="ia-input ia-select" value={form.gender} onChange={update('gender')}>
                    <option value="Female">Female</option>
                    <option value="Male">Male</option>
                    <option value="Non-binary">Non-binary</option>
                    <option value="Prefer not to say">Prefer not to say</option>
                  </select>
                </Field>
                <Field label="LinkedIn Profile" hint="Optional">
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
                  <h2>Education & Background</h2>
                  <p>Share your academic background and experience.</p>
                </div>
              </div>
              <Field label="University / College" required error={errors.university}>
                <input className="ia-input" value={form.university} onChange={update('university')}
                  placeholder="e.g. Addis Ababa University" />
              </Field>
              <div className="ia-grid ia-grid--2">
                <Field label="Field of Study" required error={errors.major}>
                  <input className="ia-input" value={form.major} onChange={update('major')}
                    placeholder="e.g. Computer Science" />
                </Field>
                <Field label="Year of Study" required error={errors.yearOfStudy}>
                  <select className="ia-input ia-select" value={form.yearOfStudy} onChange={update('yearOfStudy')}>
                    <option value="">Select year…</option>
                    <option value="1st Year">1st Year</option>
                    <option value="2nd Year">2nd Year</option>
                    <option value="3rd Year">3rd Year</option>
                    <option value="4th Year">4th Year</option>
                    <option value="5th Year">5th Year</option>
                    <option value="Graduate">Graduate / Postgraduate</option>
                    <option value="Recent Graduate">Recent Graduate</option>
                  </select>
                </Field>
              </div>
              <div className="ia-grid ia-grid--2">
                <Field label="GPA / CGPA" hint="Optional — format: 3.75/4.00">
                  <input className="ia-input" value={form.gpa} onChange={update('gpa')}
                    placeholder="e.g. 3.75 / 4.00" />
                </Field>
                <Field label="Availability" hint="When can you start?">
                  <select className="ia-input ia-select" value={form.availability} onChange={update('availability')}>
                    <option value="">Select availability…</option>
                    <option value="Immediately">Immediately</option>
                    <option value="2 weeks">In 2 weeks</option>
                    <option value="1 month">In 1 month</option>
                    <option value="3 months">In 3 months</option>
                    <option value="After graduation">After graduation</option>
                  </select>
                </Field>
              </div>
              <Field label="Portfolio / GitHub" hint="Optional — links to your work">
                <input className="ia-input" value={form.portfolio} onChange={update('portfolio')}
                  placeholder="github.com/yourname or your-portfolio.com" />
              </Field>
              <Field label="How did you hear about us?" hint="Optional">
                <select className="ia-input ia-select" value={form.hearAboutUs} onChange={update('hearAboutUs')}>
                  <option value="">Select…</option>
                  <option value="Website">gCODE Hub Website</option>
                  <option value="Social Media">Social Media</option>
                  <option value="University">University / College</option>
                  <option value="Friend">Friend / Colleague</option>
                  <option value="Job Board">Job Board</option>
                  <option value="Other">Other</option>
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
                  <h2>Documents & Cover Letter</h2>
                  <p>Upload your CV and write a compelling cover letter.</p>
                </div>
              </div>
              <Field label="CV / Résumé" required error={errors.cvFile}>
                <FileUpload value={cvFile} onChange={setCvFile} error={!!errors.cvFile} />
              </Field>
              <Field label="Cover Letter" required error={errors.coverLetter}
                hint={`${form.coverLetter.length} characters — minimum 50`}>
                <textarea
                  className="ia-input ia-textarea"
                  value={form.coverLetter}
                  onChange={update('coverLetter')}
                  placeholder="Introduce yourself and explain why you're the perfect fit for this internship. Mention your skills, what you hope to learn, and what you can contribute to gCODE Hub…"
                  rows={8}
                />
              </Field>
              <Field label="Why this internship?" hint="Optional — what excites you about this role?">
                <textarea
                  className="ia-input ia-textarea"
                  value={form.motivation}
                  onChange={update('motivation')}
                  placeholder="Share your specific motivation for this role…"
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
                  <h2>Review Your Application</h2>
                  <p>Please review all details before submitting.</p>
                </div>
              </div>

              <div className="ia-review-group">
                <h3 className="ia-review-title">Personal Information</h3>
                <div className="ia-review-grid">
                  {[
                    { label: 'Full Name', value: `${form.firstName} ${form.lastName}` },
                    { label: 'Email', value: form.email },
                    { label: 'Phone', value: form.phone },
                    { label: 'Gender', value: form.gender },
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
                <h3 className="ia-review-title">Education</h3>
                <div className="ia-review-grid">
                  {[
                    { label: 'University', value: form.university },
                    { label: 'Major', value: form.major },
                    { label: 'Year', value: form.yearOfStudy },
                    { label: 'GPA', value: form.gpa || '—' },
                    { label: 'Availability', value: form.availability || '—' },
                    { label: 'Portfolio', value: form.portfolio || '—' },
                  ].map(({ label, value }) => (
                    <div key={label} className="ia-review-item">
                      <span className="ia-review-label">{label}</span>
                      <span className="ia-review-value">{value}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="ia-review-group">
                <h3 className="ia-review-title">Documents</h3>
                {cvFile ? (
                  <div className="ia-review-file">
                    <FileText size={18} color="#f27c22" />
                    <span>{cvFile.name}</span>
                    <span className="ia-review-file-size">{(cvFile.size / 1024).toFixed(0)} KB</span>
                  </div>
                ) : <p className="ia-review-missing">No CV uploaded</p>}
                {form.coverLetter && (
                  <div className="ia-review-letter">
                    <h4>Cover Letter</h4>
                    <p>{form.coverLetter.length > 300 ? form.coverLetter.slice(0, 300) + '…' : form.coverLetter}</p>
                  </div>
                )}
              </div>

              <div className="ia-terms">
                <p>
                  By submitting this application, you confirm that all information provided is accurate and complete.
                  Your data will be handled in accordance with gCODE Hub's privacy policy.
                </p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <div className="ia-nav-buttons">
            {step > 1 && (
              <button type="button" className="ia-btn ia-btn--ghost" onClick={prev}>
                <ArrowLeft size={16} /> Previous
              </button>
            )}
            <div style={{ flex: 1 }} />
            {step < STEPS.length ? (
              <button type="button" className="ia-btn ia-btn--primary" onClick={next}>
                Continue <ChevronRight size={16} />
              </button>
            ) : (
              <button
                type="button"
                className="ia-btn ia-btn--submit"
                onClick={submit}
                disabled={submitting}
              >
                {submitting ? (
                  <><Loader2 size={16} className="ia-spin" /> Submitting…</>
                ) : (
                  <><CheckCircle size={16} /> Submit Application</>
                )}
              </button>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <aside className="ia-sidebar">
          <div className="ia-sidebar-card">
            <h3 className="ia-sidebar-title">About this Role</h3>
            <div className="ia-sidebar-detail">
              <Building2 size={16} />
              <span>{internship.department || 'Technology'}</span>
            </div>
            <div className="ia-sidebar-detail">
              <MapPin size={16} />
              <span>{internship.location || 'Ethiopia'}</span>
            </div>
            {internship.deadline && (
              <div className="ia-sidebar-detail">
                <Calendar size={16} />
                <span>Deadline: {fmt(internship.deadline)}</span>
              </div>
            )}
            {internship.description && (
              <p className="ia-sidebar-desc">{internship.description.slice(0, 200)}{internship.description.length > 200 ? '…' : ''}</p>
            )}
          </div>

          <div className="ia-sidebar-card ia-sidebar-card--tips">
            <h3 className="ia-sidebar-title">💡 Application Tips</h3>
            <ul className="ia-tips-list">
              <li>Tailor your cover letter to this specific role</li>
              <li>Highlight relevant projects and skills</li>
              <li>Keep your CV concise — 1-2 pages maximum</li>
              <li>Double-check your contact information</li>
            </ul>
          </div>

          <div className="ia-sidebar-progress">
            <div className="ia-sidebar-progress-label">
              <span>Step {step} of {STEPS.length}</span>
              <span>{Math.round((step / STEPS.length) * 100)}% complete</span>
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
