import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Clock, Users, Calendar, CheckCircle, BookOpen, Award, GraduationCap, Loader } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { formatDate, generateRef } from '../../utils';
import { publicApi } from '../../services/publicApi';

export default function CourseDetailPage() {
  const { id } = useParams();
  const { courses } = useApp();
  const course = courses.find(c => c.id === Number(id)) || courses[0];

  const [step, setStep] = useState('detail'); // detail | enroll | confirm
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', employer: '', paymentMethod: '' });
  const [errors, setErrors] = useState({});
  const [refNumber, setRefNumber] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  if (!course) return <Navigate to="/courses" replace />;

  const spotsLeft = course.capacity - course.enrolled;
  const isFull = course.status === 'full' || spotsLeft <= 0;

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = 'Required';
    if (!form.lastName.trim()) e.lastName = 'Required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.phone.trim()) e.phone = 'Required';
    if (!form.paymentMethod) e.paymentMethod = 'Select a payment method';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    setSubmitting(true);
    try {
      const res = await publicApi.enrollCourse(course.id || id, form);
      const generatedRef = res?.data?.referenceNumber || generateRef('ENR');
      setRefNumber(generatedRef);
    } catch (err) {
      console.warn('Backend enrollment save notice:', err.message);
      setRefNumber(generateRef('ENR'));
    } finally {
      setSubmitting(false);
      setStep('confirm');
    }
  };

  /* ── Confirmation screen ─────────────────────────────────────── */
  if (step === 'confirm') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <ConfirmScreen
          title="Enrollment Confirmed!"
          message={`You're enrolled in "${course.title}" starting ${formatDate(course.nextStart)}. Check your email for joining instructions and pre-course materials.`}
          refNumber={refNumber}
          links={[
            { label: '← Course Catalog', to: '/courses', primary: false },
            { label: 'Browse More Courses', to: '/courses', primary: true },
          ]}
        />
      </div>
    </div>
  );

  /* ── Enrollment form ─────────────────────────────────────────── */
  if (step === 'enroll') return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container" style={{ maxWidth: 680 }}>
        <button className="btn btn-ghost btn-sm mb-24" onClick={() => setStep('detail')}>
          <ArrowLeft size={15} /> Back to Course
        </button>

        <div className="page-header">
          <div className="badge badge-teal mb-16">Enroll Now</div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>{course.title}</h1>
          <p className="page-subtitle">Starts {formatDate(course.nextStart)} · {course.price}</p>
        </div>

        <form className="card" style={{ padding: '40px' }} onSubmit={handleSubmit} noValidate>

          {/* Personal details */}
          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            Your Details
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            {[['firstName', 'First Name *', 'Tigist'], ['lastName', 'Last Name *', 'Bekele']].map(([key, label, ph]) => (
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
              <input className={`input ${errors.email ? 'error' : ''}`} type="email" placeholder="tigist@email.com"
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

          <div className="form-group" style={{ marginBottom: 28 }}>
            <label>Employer / Organisation (optional)</label>
            <input className="input" placeholder="Your company or institution"
              value={form.employer} onChange={e => setForm(p => ({ ...p, employer: e.target.value }))} />
          </div>

          <div className="divider" />

          {/* Payment method */}
          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 20 }}>Payment Method</h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 28 }}>
            {['Telebirr', 'CBE Birr', 'Bank Transfer (Commercial Bank of Ethiopia)', 'Corporate Invoice'].map(method => (
              <label key={method} style={{
                display: 'flex', alignItems: 'center', gap: 12, padding: '14px 16px',
                borderRadius: 10,
                border: `1.5px solid ${form.paymentMethod === method ? '#a78bfa' : 'rgba(255,255,255,0.1)'}`,
                background: form.paymentMethod === method ? 'rgba(124,58,237,0.15)' : 'rgba(255,255,255,0.03)',
                cursor: 'pointer', transition: 'all 0.15s',
              }}>
                <input type="radio" name="payment" value={method} checked={form.paymentMethod === method}
                  onChange={() => setForm(p => ({ ...p, paymentMethod: method }))} style={{ accentColor: '#8b5cf6' }} />
                <span style={{ fontSize: '0.9rem', color: form.paymentMethod === method ? '#e2e8f0' : '#94a3b8', fontWeight: form.paymentMethod === method ? 600 : 400 }}>
                  {method}
                </span>
              </label>
            ))}
            {errors.paymentMethod && <p className="error-msg">{errors.paymentMethod}</p>}
          </div>

          {/* Order summary */}
          <div style={{ padding: '16px 20px', background: 'rgba(124,58,237,0.08)', borderRadius: 12, border: '1px solid rgba(124,58,237,0.2)', marginBottom: 24 }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b', marginBottom: 12 }}>
              Order Summary
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.875rem', color: '#cbd5e1' }}>
              <span>{course.title}</span>
              <span>{course.price}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#cbd5e1', marginBottom: 10 }}>
              <span>Duration</span>
              <span>{course.duration}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#ffffff', borderTop: '1px solid rgba(124,58,237,0.2)', paddingTop: 10, fontSize: '1rem' }}>
              <span>Total</span>
              <span style={{ color: '#a78bfa' }}>{course.price}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep('detail')} disabled={submitting}>Cancel</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 0.8s linear infinite', marginRight: 6 }} />
                  Enrolling...
                </>
              ) : (
                'Confirm Enrollment'
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );

  /* ── Course detail page ──────────────────────────────────────── */
  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link to="/courses" className="btn btn-ghost btn-sm mb-24">
          <ArrowLeft size={15} /> Course Catalog
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>

          {/* ── Left: all LMS-sourced content ── */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <span className={`badge ${course.level === 'Beginner' ? 'badge-teal' : course.level === 'Advanced' ? 'badge-amber' : 'badge-sky'}`}>
                {course.level}
              </span>
              <span className="badge badge-slate">{course.category}</span>
              {isFull && <span className="badge badge-red">Full</span>}
            </div>

            {/* Title — LMS sourced */}
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 8, lineHeight: 1.2 }}>
              {course.title}
            </h1>

            {/* Meta row — LMS sourced */}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 28, fontSize: '0.875rem', color: '#94a3b8' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={13} color="#8b5cf6" /> {course.duration}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Users size={13} color="#8b5cf6" /> {course.enrolled}/{course.capacity} enrolled</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={13} color="#8b5cf6" /> Starts {formatDate(course.nextStart)}</span>
            </div>

            {/* Description — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <BookOpen size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>About This Course</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>LMS sourced</span>
              </div>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{course.description}</p>
            </div>

            {/* Modules — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <GraduationCap size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>Course Modules</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>LMS sourced</span>
              </div>
              {course.modules.map((mod, i) => (
                <div key={mod} style={{ display: 'flex', gap: 14, alignItems: 'flex-start', marginBottom: 14 }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                    background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700, color: 'white',
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div style={{ paddingTop: 5, color: '#cbd5e1', fontSize: '0.9rem' }}>{mod}</div>
                </div>
              ))}
            </div>

            {/* Trainer info — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <Users size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>Your Trainer</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>LMS sourced</span>
              </div>
              <div style={{ display: 'flex', gap: 16, alignItems: 'flex-start' }}>
                <div style={{
                  width: 56, height: 56, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontSize: '1rem', fontWeight: 700, color: 'white',
                  boxShadow: '0 4px 16px rgba(124,58,237,0.4)',
                }}>
                  {course.trainer.split(' ').map(n => n[0]).join('').substring(0, 2)}
                </div>
                <div>
                  <p style={{ fontWeight: 700, color: '#ffffff', marginBottom: 4, fontSize: '1rem' }}>{course.trainer}</p>
                  <p style={{ fontSize: '0.875rem', color: '#94a3b8', lineHeight: 1.7 }}>{course.trainerBio}</p>
                </div>
              </div>
            </div>

            {/* Schedule & delivery — LMS sourced */}
            <div className="card" style={{ padding: '28px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <Calendar size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>Schedule & Delivery</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>LMS sourced</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  [Calendar, 'Schedule', course.schedule],
                  [Clock, 'Duration', course.duration],
                  [BookOpen, 'Format', 'Live online (Zoom)'],
                  [Award, 'Certificate', course.enrichment?.certificationBody
                    ? `Accredited by ${course.enrichment.certificationBody}`
                    : 'Completion certificate'],
                ].map(([Icon, label, value]) => (
                  <div key={label} style={{ padding: '14px', background: 'rgba(124,58,237,0.07)', borderRadius: 10, border: '1px solid rgba(124,58,237,0.12)' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
                      <Icon size={13} color="#8b5cf6" />
                      <span style={{ fontSize: '0.7rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b' }}>{label}</span>
                    </div>
                    <p style={{ fontSize: '0.875rem', color: '#e2e8f0', fontWeight: 500 }}>{value}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* ── Right: Enroll CTA card ── */}
          <div style={{ position: 'sticky', top: 96 }}>
            <div className="card" style={{ padding: '28px' }}>
              <div style={{ fontSize: '1.8rem', fontWeight: 700, color: '#a78bfa', marginBottom: 4 }}>{course.price}</div>
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 20 }}>per person · includes all materials</p>

              {/* Key details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {[
                  ['Starts', formatDate(course.nextStart)],
                  ['Schedule', course.schedule],
                  ['Duration', course.duration],
                  ['Spots left', isFull ? 'Full — join waitlist' : `${spotsLeft} of ${course.capacity}`],
                ].map(([label, value]) => (
                  <div key={label} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.85rem', gap: 8 }}>
                    <span style={{ color: '#64748b', flexShrink: 0 }}>{label}</span>
                    <span style={{ color: '#e2e8f0', fontWeight: 500, textAlign: 'right' }}>{value}</span>
                  </div>
                ))}
              </div>

              {/* Enroll CTA */}
              <button
                className="btn btn-primary w-full"
                style={{ justifyContent: 'center', marginBottom: 10, opacity: isFull ? 0.6 : 1 }}
                onClick={() => { if (!isFull) setStep('enroll'); }}
                disabled={isFull}
              >
                {isFull ? '🔒 Course Full — Join Waitlist' : '🎓 Enroll Now'}
              </button>

              {!isFull && (
                <p style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center', marginBottom: 16 }}>
                  Secure your spot — payment confirmed at next step.
                </p>
              )}

              <div className="divider" />

              {/* Includes */}
              {[
                [CheckCircle, 'Certificate of completion'],
                [CheckCircle, 'All course materials included'],
                [CheckCircle, `${course.enrichment?.cpdPoints || 0} CPD points awarded`],
                [CheckCircle, 'Post-course support channel'],
                [CheckCircle, 'Live trainer Q&A sessions'],
              ].map(([Icon, text]) => (
                <div key={text} style={{ display: 'flex', gap: 8, alignItems: 'center', marginBottom: 10 }}>
                  <Icon size={14} color="#8b5cf6" />
                  <span style={{ fontSize: '0.82rem', color: '#cbd5e1' }}>{text}</span>
                </div>
              ))}
            </div>

            {/* Next start date card */}
            <div className="card" style={{ padding: '20px', marginTop: 16 }}>
              <p style={{ fontSize: '0.75rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b', marginBottom: 8 }}>
                Next cohort starts
              </p>
              <p style={{ fontSize: '1.1rem', fontWeight: 700, color: '#a78bfa' }}>{formatDate(course.nextStart)}</p>
              <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 4 }}>{course.schedule}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
