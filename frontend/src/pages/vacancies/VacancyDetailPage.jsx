import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { 
  ArrowLeft, MapPin, Clock, Banknote, CheckCircle, Briefcase, 
  Sparkles, ShieldCheck, ArrowRight, User, Mail, Phone, Globe, 
  AlertCircle, Building2, Check, FileText, Loader2 
} from 'lucide-react';
import UploadZone from '../../components/common/UploadZone';
import { formatDate, daysUntil, generateRef } from '../../utils';
import { vacanciesApi } from '../../services/vacanciesApi';
import '../styles/pages-shared.css';

export default function VacancyDetailPage() {
  const { id } = useParams();
  const [vacancy, setVacancy] = useState(null);
  const [loadingVacancy, setLoadingVacancy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState('detail'); // detail | apply | confirm
  const [form, setForm] = useState({ 
    firstName: '', 
    lastName: '', 
    email: '', 
    phone: '', 
    gender: 'Female', 
    portfolio: '', 
    coverLetter: '' 
  });
  const [cvFiles, setCvFiles] = useState([]);
  const [errors, setErrors] = useState({});
  const [submissionError, setSubmissionError] = useState('');
  const [refNumber, setRefNumber] = useState(null);

  useEffect(() => {
    async function loadVacancy() {
      try {
        const res = await vacanciesApi.getVacancyBySlug(id).catch(() => null) ||
                    await vacanciesApi.getVacancyById(id).catch(() => null);
        if (res && res.data) {
          setVacancy(res.data);
        }
      } catch (err) {
        console.error('Failed to load vacancy:', err);
      } finally {
        setLoadingVacancy(false);
      }
    }
    if (id) loadVacancy();
  }, [id]);

  if (loadingVacancy) {
    return (
      <div className="tap-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#f27c22', margin: '0 auto 16px' }} />
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Loading vacancy details…</p>
        </div>
      </div>
    );
  }

  if (!vacancy) return <Navigate to="/vacancies" replace />;

  const days = daysUntil(vacancy.deadline || '2026-12-31');
  const responsibilities = Array.isArray(vacancy.responsibilities) ? vacancy.responsibilities : [];
  const requirements = Array.isArray(vacancy.requirements)
    ? vacancy.requirements
    : [vacancy.requiredEducation, vacancy.requiredExperience].filter(Boolean);

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'First name is required.';
    if (!form.lastName.trim()) e.lastName = 'Last name is required.';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email is required.';
    if (!form.phone.trim()) e.phone = 'Phone number is required.';
    if (cvFiles.length === 0) e.cv = 'Please upload your CV.';
    if (!form.coverLetter.trim() || form.coverLetter.length < 50) e.coverLetter = 'Cover letter must be at least 50 characters.';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmissionError('');
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setSubmitting(true);
    try {
      const cvFile = cvFiles[0];
      const cvUrl = cvFile
        ? await new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.onload = () => resolve(reader.result);
            reader.onerror = () => reject(new Error('Failed to read CV file'));
            reader.readAsDataURL(cvFile);
          })
        : 'resume.pdf';

      const res = await vacanciesApi.applyForVacancy(vacancy.id || id, {
        ...form,
        cvUrl,
      });

      if (res && res.data && res.data.referenceNumber) {
        setRefNumber(res.data.referenceNumber);
      } else {
        setRefNumber(generateRef('APP'));
      }
      setStep('confirm');
    } catch (err) {
      console.error('Application submission failed:', err);
      setSubmissionError(err.message || 'Unable to submit your application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  /* ── Confirm Screen ── */
  if (step === 'confirm') {
    return (
      <div className="tap-page">
        <div className="tap-container">
          <div className="tap-card tap-success">
            <div className="tap-success__icon">
              <CheckCircle size={38} />
            </div>
            <h2 className="tap-success__title">Application Submitted!</h2>
            <p className="tap-success__msg">
              Your application for <strong>"{vacancy.title}"</strong> has been received. 
              Our recruitment team will review your application and reach out to shortlisted candidates within <strong>5–7 business days</strong>.
            </p>
            {refNumber && (
              <div className="tap-ref-box">
                <div className="tap-ref-lbl">Application Reference Number</div>
                <div className="tap-ref-val">{refNumber}</div>
                <small style={{ display: 'block', color: '#166534', marginTop: 4, fontSize: '0.78rem' }}>
                  Keep this code for your reference when inquiring about this application.
                </small>
              </div>
            )}
            <div className="tap-success-actions">
              <Link to="/vacancies" className="tap-back-btn">
                ← All Vacancies
              </Link>
              <Link to="/my-applications" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
                Track My Applications <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  /* ── Compact Apply Screen ── */
  if (step === 'apply') {
    return (
      <div className="tap-page">
        <div className="tap-container">
          {/* Top Bar */}
          <div className="tap-topbar">
            <button className="tap-back-btn" onClick={() => setStep('detail')}>
              <ArrowLeft size={15} /> Back to Job Details
            </button>
            <div className="tap-badge">
              <Sparkles size={13} /> Job Application
            </div>
          </div>

          <div className="tap-layout">
            {/* ── Sidebar Overview ── */}
            <aside className="tap-sidebar">
              <div className="tap-sidebar__header">
                <div className="tap-sidebar__icon">
                  <Briefcase size={24} />
                </div>
                <div>
                  <span className="tap-sidebar__cat">{vacancy.department || 'Open Position'}</span>
                  <h3 className="tap-sidebar__title">{vacancy.title}</h3>
                </div>
              </div>

              {/* Quick Meta */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8, padding: '12px 0', borderTop: '1px solid #f1f5f9', borderBottom: '1px solid #f1f5f9', marginBottom: 16 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: '#475569' }}>
                  <MapPin size={14} color="#f27c22" />
                  <span>{vacancy.location || 'Ethiopia'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: '#475569' }}>
                  <Banknote size={14} color="#f27c22" />
                  <span>{vacancy.salary || vacancy.salaryRange || 'Competitive'}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', color: days <= 7 ? '#dc2626' : '#475569', fontWeight: days <= 7 ? 600 : 400 }}>
                  <Clock size={14} color={days <= 7 ? '#dc2626' : '#f27c22'} />
                  <span>Closes {formatDate(vacancy.deadline)} ({days > 0 ? `${days} days left` : 'Closing today'})</span>
                </div>
              </div>

              {/* Highlights */}
              <div className="tap-perks">
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Fast review by hiring managers</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Equal opportunity &amp; inclusive workspace</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Competitive compensation &amp; career growth</span>
                </div>
              </div>

              <div className="tap-sidebar__help">
                <strong>Need assistance?</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>
                  Having trouble uploading? Email us at careers@gcode.et with your reference.
                </p>
              </div>
            </aside>

            {/* ── Compact 2-Col Form Card ── */}
            <main className="tap-card">
              <div className="tap-card__header">
                <h1 className="tap-card__title">Apply for {vacancy.title}</h1>
                <p className="tap-card__subtitle">
                  Fill out your personal information and upload your CV to submit your application.
                </p>
              </div>

              {submissionError && (
                <div className="tap-error-banner">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{submissionError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} noValidate>
                <div className="tap-form-grid">
                  {/* First Name */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <User size={14} /> First Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className={`tap-input ${errors.firstName ? 'error' : ''}`}
                      placeholder="e.g., Abel"
                      value={form.firstName}
                      onChange={e => setForm(p => ({ ...p, firstName: e.target.value }))}
                      required
                    />
                    {errors.firstName && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.firstName}</span>}
                  </div>

                  {/* Last Name */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <User size={14} /> Last Name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className={`tap-input ${errors.lastName ? 'error' : ''}`}
                      placeholder="e.g., Adhanom"
                      value={form.lastName}
                      onChange={e => setForm(p => ({ ...p, lastName: e.target.value }))}
                      required
                    />
                    {errors.lastName && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.lastName}</span>}
                  </div>

                  {/* Email */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Mail size={14} /> Email Address <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className={`tap-input ${errors.email ? 'error' : ''}`}
                      placeholder="abel@email.com"
                      value={form.email}
                      onChange={e => setForm(p => ({ ...p, email: e.target.value }))}
                      required
                    />
                    {errors.email && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.email}</span>}
                  </div>

                  {/* Phone */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Phone size={14} /> Phone Number <span className="req">*</span>
                    </label>
                    <input
                      type="tel"
                      className={`tap-input ${errors.phone ? 'error' : ''}`}
                      placeholder="+251 9XX XXX XXX"
                      value={form.phone}
                      onChange={e => setForm(p => ({ ...p, phone: e.target.value }))}
                      required
                    />
                    {errors.phone && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.phone}</span>}
                  </div>

                  {/* Gender */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <User size={14} /> Gender <span className="req">*</span>
                    </label>
                    <select 
                      className="tap-select"
                      value={form.gender}
                      onChange={e => setForm(p => ({ ...p, gender: e.target.value }))}
                    >
                      <option value="Female">Female</option>
                      <option value="Male">Male</option>
                      <option value="Other">Other / Prefer not to say</option>
                    </select>
                  </div>

                  {/* Portfolio */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Globe size={14} /> Portfolio / LinkedIn URL
                    </label>
                    <input
                      type="url"
                      className="tap-input"
                      placeholder="https://linkedin.com/in/yourname"
                      value={form.portfolio}
                      onChange={e => setForm(p => ({ ...p, portfolio: e.target.value }))}
                    />
                  </div>

                  {/* CV Upload */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> CV / Résumé <span className="req">*</span>
                    </label>
                    <UploadZone
                      label="Upload CV (PDF, DOC, DOCX — max 5 MB)"
                      accept=".pdf,.doc,.docx"
                      files={cvFiles}
                      setFiles={setCvFiles}
                      error={errors.cv}
                    />
                  </div>

                  {/* Cover Letter */}
                  <div className="tap-form-group full-width">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <label className="tap-label">
                        <FileText size={14} /> Cover Letter <span className="req">*</span>
                      </label>
                      <span style={{ fontSize: '0.74rem', color: '#94a3b8' }}>
                        {form.coverLetter.length} characters (min 50)
                      </span>
                    </div>
                    <textarea
                      className={`tap-textarea ${errors.coverLetter ? 'error' : ''}`}
                      rows={4}
                      placeholder="Tell us why you're a great fit for this role and what you will bring to the gCODE team…"
                      value={form.coverLetter}
                      onChange={e => setForm(p => ({ ...p, coverLetter: e.target.value }))}
                      style={{ height: 100 }}
                    />
                    {errors.coverLetter && <span style={{ fontSize: '0.75rem', color: '#dc2626' }}>{errors.coverLetter}</span>}
                  </div>
                </div>

                {/* Actions */}
                <div className="tap-action-row">
                  <div className="tap-security-note">
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>Confidential &amp; secure application</span>
                  </div>

                  <div style={{ display: 'flex', gap: 10 }}>
                    <button 
                      type="button" 
                      className="tap-back-btn" 
                      onClick={() => setStep('detail')} 
                      disabled={submitting}
                    >
                      Cancel
                    </button>
                    <button 
                      type="submit" 
                      className="tap-submit-btn" 
                      disabled={submitting}
                    >
                      {submitting ? (
                        <>
                          <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                          Submitting…
                        </>
                      ) : (
                        <>
                          Submit Application <ArrowRight size={15} />
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </form>
            </main>
          </div>
        </div>
      </div>
    );
  }

  /* ── Detail Screen ── */
  return (
    <div className="tap-page">
      <div className="tap-container">
        {/* Top bar */}
        <div className="tap-topbar">
          <Link to="/vacancies" className="tap-back-btn">
            <ArrowLeft size={15} /> All Vacancies
          </Link>
          <div className="tap-badge">
            <Sparkles size={13} /> Open Position
          </div>
        </div>

        {/* 2-Col Layout: Main Content + Sticky Apply Box */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 28, alignItems: 'start' }}>
          {/* Main Info */}
          <div>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 12 }}>
              <span className="pp-badge pp-badge--dept">{vacancy.department}</span>
              {days <= 7 && <span className="pp-badge pp-badge--urgent">Urgent: {days}d left</span>}
            </div>

            <h1 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', margin: '0 0 16px', lineHeight: 1.25 }}>
              {vacancy.title}
            </h1>

            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 24 }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.88rem' }}>
                <Briefcase size={15} color="#ea580c" /> {vacancy.type || 'Full-time'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.88rem' }}>
                <MapPin size={15} color="#ea580c" /> {vacancy.location || 'Ethiopia'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#64748b', fontSize: '0.88rem' }}>
                <Banknote size={15} color="#ea580c" /> {vacancy.salary || vacancy.salaryRange || 'Competitive'}
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 6, color: days <= 7 ? '#dc2626' : '#64748b', fontSize: '0.88rem', fontWeight: days <= 7 ? 600 : 400 }}>
                <Clock size={15} color={days <= 7 ? '#dc2626' : '#ea580c'} /> Closes {formatDate(vacancy.deadline)}
              </span>
            </div>

            {/* About Role */}
            <div className="tap-card" style={{ marginBottom: 20, padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 12px' }}>About the Role</h3>
              <p style={{ color: '#475569', lineHeight: 1.75, margin: 0 }}>{vacancy.description}</p>
            </div>

            {/* Responsibilities */}
            <div className="tap-card" style={{ marginBottom: 20, padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>Key Responsibilities</h3>
              {responsibilities.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {responsibilities.map(r => (
                    <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <CheckCircle size={15} color="#16a34a" style={{ marginTop: 3, flexShrink: 0 }} />
                      <span style={{ color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 }}>{r}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b', margin: 0 }}>Responsibilities will be discussed in detail during the interview process.</p>
              )}
            </div>

            {/* Requirements */}
            <div className="tap-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 14px' }}>Requirements &amp; Qualifications</h3>
              {requirements.length ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {requirements.map(r => (
                    <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#ea580c', marginTop: 8, flexShrink: 0 }} />
                      <span style={{ color: '#334155', fontSize: '0.9rem', lineHeight: 1.5 }}>{r}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p style={{ color: '#64748b', margin: 0 }}>Requirements are summarized in the job description.</p>
              )}
            </div>
          </div>

          {/* Sticky Apply Action Card */}
          <div style={{ position: 'sticky', top: 90 }}>
            <div className="tap-card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#0f172a', margin: '0 0 6px' }}>Ready to Apply?</h3>
              <p style={{ fontSize: '0.85rem', color: '#64748b', margin: '0 0 18px', lineHeight: 1.6 }}>
                Submit your CV and details to start your journey with gCODE Hub.
              </p>

              <div style={{
                padding: 14,
                borderRadius: 10,
                background: days <= 7 ? '#fef2f2' : '#fff7ed',
                border: `1px solid ${days <= 7 ? '#fecaca' : '#fed7aa'}`,
                marginBottom: 18
              }}>
                <div style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', fontWeight: 700, marginBottom: 2 }}>
                  Application Deadline
                </div>
                <div style={{ fontWeight: 800, color: days <= 7 ? '#dc2626' : '#c2410c', fontSize: '1rem' }}>
                  {formatDate(vacancy.deadline)}
                </div>
                <div style={{ fontSize: '0.78rem', color: days <= 7 ? '#dc2626' : '#ea580c', marginTop: 2 }}>
                  {days > 0 ? `${days} days remaining` : 'Closing today'}
                </div>
              </div>

              <button 
                className="tap-submit-btn" 
                style={{ width: '100%', marginBottom: 12 }} 
                onClick={() => setStep('apply')}
              >
                Apply for this Role <ArrowRight size={15} />
              </button>

              <p style={{ fontSize: '0.76rem', color: '#94a3b8', textAlign: 'center', margin: 0 }}>
                Takes ~5 minutes. CV and brief cover letter required.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
