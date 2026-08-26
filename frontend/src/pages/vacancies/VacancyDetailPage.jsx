import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, MapPin, Clock, Banknote, CheckCircle, Briefcase } from 'lucide-react';
import { vacancies as mockVacancies } from '../../data/mockData';
import UploadZone from '../../components/common/UploadZone';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { formatDate, daysUntil, generateRef } from '../../utils';
import { vacanciesApi } from '../../services/vacanciesApi';

export default function VacancyDetailPage() {
  const { id } = useParams();
  const [vacancy, setVacancy] = useState(() => mockVacancies.find(v => v.id === Number(id) || v.id === id));
  const [loadingVacancy, setLoadingVacancy] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [step, setStep] = useState('detail'); // detail | apply | confirm
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', portfolio: '', coverLetter: '' });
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
        console.warn('Using fallback vacancy detail:', err);
      } finally {
        setLoadingVacancy(false);
      }
    }
    if (id) loadVacancy();
  }, [id]);

  if (loadingVacancy) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <p>Loading vacancy...</p>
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
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Required';
    if (cvFiles.length === 0) e.cv = 'Please upload your CV';
    if (!form.coverLetter.trim() || form.coverLetter.length < 50) e.coverLetter = 'Please write a brief cover letter (50+ characters)';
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
    } catch (err) {
      console.error('Application submission failed:', err);
      setSubmissionError(err.message || 'Unable to submit your application. Please try again.');
      return;
    } finally {
      setSubmitting(false);
    }

    setStep('confirm');
  };

  if (step === 'confirm') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <ConfirmScreen
          title="Application Submitted!"
          message={`Your application for "${vacancy.title}" has been received. We'll review it and reach out to shortlisted candidates within 5–7 business days.`}
          refNumber={refNumber}
          links={[
            { label: '← All Vacancies', to: '/vacancies', primary: false },
            { label: 'Browse More Roles', to: '/vacancies', primary: true },
          ]}
        />
      </div>
    </div>
  );

  if (step === 'apply') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container" style={{ maxWidth: 720 }}>
        <button className="btn btn-ghost btn-sm mb-24" onClick={() => setStep('detail')}>
          <ArrowLeft size={15} /> Back to Job Description
        </button>

        <div className="page-header">
          <div className="badge badge-teal mb-16">Apply Now</div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>Application: {vacancy.title}</h1>
        </div>

        <form className="card" style={{ padding: '40px' }} onSubmit={handleSubmit} noValidate>
          {submissionError && <div className="alert alert-error mb-24">{submissionError}</div>}
          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            Personal Information
          </h3>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            {[['firstName', 'First Name *', 'Abel'], ['lastName', 'Last Name *', 'Adhanom']].map(([key, label, ph]) => (
              <div key={key} className="form-group">
                <label>{label}</label>
                <input className={`input ${errors[key] ? 'error' : ''}`} placeholder={ph}
                  value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
                {errors[key] && <p className="error-msg mt-4">{errors[key]}</p>}
              </div>
            ))}
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            <div className="form-group">
              <label>Email Address *</label>
              <input className={`input ${errors.email ? 'error' : ''}`} type="email" placeholder="abel@email.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              {errors.email && <p className="error-msg mt-4">{errors.email}</p>}
            </div>
            <div className="form-group">
              <label>Phone Number *</label>
              <input className={`input ${errors.phone ? 'error' : ''}`} type="tel" placeholder="+251 9XX XXX XXX"
                value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
              {errors.phone && <p className="error-msg mt-4">{errors.phone}</p>}
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 20 }}>
            <label>Portfolio / LinkedIn URL</label>
            <input className="input" type="url" placeholder="https://linkedin.com/in/yourname"
              value={form.portfolio} onChange={e => setForm(p => ({ ...p, portfolio: e.target.value }))} />
          </div>

          <div className="divider" />

          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 24 }}>Documents</h3>

          <div className="form-group" style={{ marginBottom: 24 }}>
            <UploadZone
              label="CV / Résumé *"
              accept=".pdf,.doc,.docx"
              files={cvFiles}
              setFiles={setCvFiles}
              error={errors.cv}
            />
          </div>

          <div className="form-group" style={{ marginBottom: 24 }}>
            <label>Cover Letter *</label>
            <textarea className={`textarea ${errors.coverLetter ? 'error' : ''}`} rows={7}
              placeholder="Tell us why you're the right fit for this role and what you'd bring to the team…"
              value={form.coverLetter} onChange={e => setForm(p => ({ ...p, coverLetter: e.target.value }))}
              style={{ minHeight: 160 }} />
            {errors.coverLetter && <p className="error-msg mt-4">{errors.coverLetter}</p>}
            <p className="text-xs text-muted mt-4">{form.coverLetter.length} characters</p>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep('detail')} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>{submitting ? 'Submitting Application...' : 'Submit Application'}</button>
          </div>
        </form>
      </div>
    </div>
  );

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link to="/vacancies" className="btn btn-ghost btn-sm mb-24">
          <ArrowLeft size={15} /> All Vacancies
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 32, alignItems: 'start', overflow: 'visible' }}>
          {/* Main Content */}
          <div>
            <div style={{ marginBottom: 12 }}>
              <span className="badge badge-teal">{vacancy.department}</span>
              {days <= 7 && <span className="badge badge-red" style={{ marginLeft: 6 }}>Urgent</span>}
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 20, lineHeight: 1.2 }}>
              {vacancy.title}
            </h1>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 32 }}>
              {[
                [Briefcase, vacancy.type], [MapPin, vacancy.location],
                [Banknote, vacancy.salary || vacancy.salaryRange || 'Compensation discussed during the process'], [Clock, `Closes ${formatDate(vacancy.deadline)}`]
              ].map(([Icon, text]) => (
                <span key={text} style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8', fontSize: '0.875rem' }}>
                  <Icon size={14} color="var(--teal-500)" /> {text}
                </span>
              ))}
            </div>

            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>About the Role</h3>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{vacancy.description}</p>
            </div>

            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>Responsibilities</h3>
              {responsibilities.length ? responsibilities.map(r => (
                <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <CheckCircle size={15} color="var(--teal-500)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{r}</span>
                </div>
              )) : <p style={{ color: '#94a3b8', margin: 0 }}>Responsibilities will be discussed during the interview process.</p>}
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>Requirements</h3>
              {requirements.length ? requirements.map(r => (
                <div key={r} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', marginTop: 7, flexShrink: 0 }} />
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{r}</span>
                </div>
              )) : <p style={{ color: '#94a3b8', margin: 0 }}>Requirements are listed in the role description.</p>}
            </div>
          </div>

          {/* Apply Card */}
          <div style={{ position: 'sticky', top: 96 }}>
            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 6 }}>Ready to Apply?</h3>
              <p style={{ fontSize: '0.85rem', color: '#94a3b8', marginBottom: 20, lineHeight: 1.6 }}>
                Review the requirements above and submit your application below.
              </p>
              <div style={{
                padding: '14px', background: days <= 7 ? 'rgba(239,68,68,0.07)' : 'rgba(124,58,237,0.07)',
                borderRadius: 10, marginBottom: 20,
                border: `1px solid ${days <= 7 ? 'rgba(239,68,68,0.2)' : 'rgba(124,58,237,0.15)'}`,
              }}>
                <div style={{ fontSize: '0.78rem', color: '#64748b', marginBottom: 3 }}>Application deadline</div>
                <div style={{ fontWeight: 700, color: days <= 7 ? 'var(--error)' : '#6d28d9' }}>{formatDate(vacancy.deadline)}</div>
                <div style={{ fontSize: '0.8rem', color: days <= 7 ? 'var(--error)' : 'var(--slate-500)', marginTop: 2 }}>
                  {days > 0 ? `${days} days remaining` : 'Closing today'}
                </div>
              </div>
              <button className="btn btn-primary w-full mb-12" style={{ justifyContent: 'center' }} onClick={() => setStep('apply')}>
                Apply for this Role
              </button>
              <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
                Application takes ~10 minutes. CV and cover letter required.
              </p>
            </div>

            <div className="card" style={{ padding: '20px', marginTop: 16 }}>
              <p style={{ fontSize: '0.8rem', fontWeight: 600, color: '#cbd5e1', marginBottom: 12 }}>Share this role</p>
              <div style={{ display: 'flex', gap: 8 }}>
                {['Email', 'LinkedIn', 'Copy link'].map(label => (
                  <button key={label} className="btn btn-ghost btn-sm" style={{ flex: 1, justifyContent: 'center', fontSize: '0.75rem' }}>
                    {label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
