import { useState } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Clock, Users, Calendar, CheckCircle, BookOpen, Award, GraduationCap, Loader } from 'lucide-react';
import { useApp } from '../../context/AppContext';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { formatDate, generateRef } from '../../utils';
import { publicApi } from '../../services/publicApi';

export default function CourseDetailPage() {
  const { t } = useTranslation();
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
  const isCohortPassed = course.nextStart ? new Date(course.nextStart) < new Date() : false;
  const isFull = course.status === 'full' || spotsLeft <= 0;
  const isClosed = course.status === 'closed' || isCohortPassed;

  const validate = () => {
    const e = {};
    if (!form.firstName.trim()) e.firstName = t('courses.detail.required');
    if (!form.lastName.trim()) e.lastName = t('courses.detail.required');
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = t('courses.detail.validEmail');
    if (!form.phone.trim()) e.phone = t('courses.detail.required');
    if (!form.paymentMethod) e.paymentMethod = t('courses.detail.selectPayment');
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
          title={t('courses.detail.enrollmentConfirmed')}
          message={t('courses.detail.enrollmentMessage', { title: course.title, date: formatDate(course.nextStart) })}
          refNumber={refNumber}
          links={[
            { label: `← ${t('courses.title')}`, to: '/courses', primary: false },
            { label: t('courses.detail.browseMore'), to: '/courses', primary: true },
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
          <ArrowLeft size={15} /> {t('courses.detail.backToCourse')}
        </button>

        <div className="page-header">
          <div className="badge badge-teal mb-16">{t('courses.detail.enrollNow')}</div>
          <h1 className="page-title" style={{ fontSize: '1.8rem' }}>{course.title}</h1>
          <p className="page-subtitle">{t('courses.detail.starts', { date: formatDate(course.nextStart) })} · {course.price}</p>
        </div>

        <form className="card" style={{ padding: '40px' }} onSubmit={handleSubmit} noValidate>

          {/* Personal details */}
          <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 24, paddingBottom: 16, borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
            {t('courses.detail.yourDetails')}
          </h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginBottom: 20 }}>
            {[["firstName", t('courses.detail.firstName'), 'Tigist'], ["lastName", t('courses.detail.lastName'), 'Bekele']].map(([key, label, ph]) => (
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
              <label>{t('courses.detail.email')} *</label>
              <input className={`input ${errors.email ? 'error' : ''}`} type="email" placeholder="tigist@email.com"
                value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} />
              {errors.email && <p className="error-msg mt-4">{errors.email}</p>}
            </div>
            <div className="form-group">
              <label>{t('courses.detail.phone')} *</label>
              <input className={`input ${errors.phone ? 'error' : ''}`} type="tel" placeholder="+251 9XX XXX XXX"
                value={form.phone} onChange={e => setForm(p => ({ ...p, phone: e.target.value }))} />
              {errors.phone && <p className="error-msg mt-4">{errors.phone}</p>}
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: 28 }}>
            <label>{t('courses.detail.employer')}</label>
            <input className="input" placeholder={t('courses.detail.employerPlaceholder')}
              value={form.employer} onChange={e => setForm(p => ({ ...p, employer: e.target.value }))} />
          </div>

          <div className="divider" />

          {/* Payment method */}
          <h3 className="course-section-title">{t('courses.detail.paymentMethod')}</h3>

          <div className="course-payment-methods">
            {[
              ['Telebirr', t('courses.detail.methods.telebirr')],
              ['CBE Birr', t('courses.detail.methods.cbe')],
              ['Bank Transfer (Commercial Bank of Ethiopia)', t('courses.detail.methods.bank')],
              ['Corporate Invoice', t('courses.detail.methods.invoice')],
            ].map(([method, label]) => (
              <label key={method} className={`course-payment-option ${form.paymentMethod === method ? 'selected' : ''}`}>
                <input type="radio" name="payment" value={method} checked={form.paymentMethod === method}
                  onChange={() => setForm(p => ({ ...p, paymentMethod: method }))} className="course-payment-radio" />
                <span className="course-payment-label">
                  {label}
                </span>
              </label>
            ))}
            {errors.paymentMethod && <p className="error-msg">{errors.paymentMethod}</p>}
          </div>

          {/* Order summary */}
          <div style={{ padding: '16px 20px', background: 'rgba(124,58,237,0.08)', borderRadius: 12, border: '1px solid rgba(124,58,237,0.2)', marginBottom: 24 }}>
            <p style={{ fontSize: '0.72rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.07em', color: '#64748b', marginBottom: 12 }}>
              {t('courses.detail.orderSummary')}
            </p>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8, fontSize: '0.875rem', color: '#cbd5e1' }}>
              <span>{course.title}</span>
              <span>{course.price}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.875rem', color: '#cbd5e1', marginBottom: 10 }}>
              <span>{t('courses.detail.duration')}</span>
              <span>{course.duration}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, color: '#ffffff', borderTop: '1px solid rgba(124,58,237,0.2)', paddingTop: 10, fontSize: '1rem' }}>
              <span>{t('courses.detail.total')}</span>
              <span style={{ color: '#a78bfa' }}>{course.price}</span>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <button type="button" className="btn btn-ghost" onClick={() => setStep('detail')} disabled={submitting}>{t('common.cancel')}</button>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? (
                <>
                  <Loader size={16} style={{ animation: 'spin 0.8s linear infinite', marginRight: 6 }} />
                  {t('courses.detail.enrolling')}
                </>
              ) : (
                t('courses.detail.confirmEnrollment')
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
          <ArrowLeft size={15} /> {t('courses.title')}
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 32, alignItems: 'start' }}>

          {/* ── Left: all LMS-sourced content ── */}
          <div>
            <div style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
              <span className={`badge ${course.level === 'Beginner' ? 'badge-teal' : course.level === 'Advanced' ? 'badge-amber' : 'badge-sky'}`}>
                {t(`courses.levels.${{ Beginner: 'beginner', Intermediate: 'intermediate', Advanced: 'advanced' }[course.level] || 'other'}`, { defaultValue: course.level })}
              </span>
              <span className="badge badge-slate">{course.category}</span>
              {isClosed ? (
                <span className="badge badge-red">{t('courses.closed', 'Closed')}</span>
              ) : isFull ? (
                <span className="badge badge-red">{t('courses.full')}</span>
              ) : null}
            </div>

            {/* Title — LMS sourced */}
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 8, lineHeight: 1.2 }}>
              {course.title}
            </h1>

            {/* Meta row — LMS sourced */}
            <div style={{ display: 'flex', gap: 20, flexWrap: 'wrap', marginBottom: 28, fontSize: '0.875rem', color: '#94a3b8' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Clock size={13} color="#8b5cf6" /> {course.duration}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Users size={13} color="#8b5cf6" /> {t('courses.detail.enrolledCount', { enrolled: course.enrolled, capacity: course.capacity })}</span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><Calendar size={13} color="#8b5cf6" /> {t('courses.detail.starts', { date: formatDate(course.nextStart) })}</span>
            </div>

            {/* Description — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
                <BookOpen size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>{t('courses.detail.about')}</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>{t('courses.detail.lmsSource')}</span>
              </div>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{course.description}</p>
            </div>

            {/* Modules — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <GraduationCap size={16} color="#8b5cf6" />
                <h3 className="course-section-title">{t('courses.detail.modules')}</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>{t('courses.detail.lmsSource')}</span>
              </div>
              {course.modules.map((mod, i) => (
                <div key={mod} className="course-module-row">
                  <div style={{
                    width: 28, height: 28, borderRadius: 8, flexShrink: 0,
                    background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: '0.7rem', fontWeight: 700, color: 'white',
                  }}>
                    {String(i + 1).padStart(2, '0')}
                  </div>
                  <div className="course-module-text">{mod}</div>
                </div>
              ))}
            </div>

            {/* Trainer info — LMS sourced */}
            <div className="card" style={{ padding: '28px', marginBottom: 20 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <Users size={16} color="#8b5cf6" />
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>{t('courses.detail.yourTrainer')}</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>{t('courses.detail.lmsSource')}</span>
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
                <h3 style={{ fontWeight: 700, color: 'var(--purple-300)' }}>{t('courses.detail.scheduleDelivery')}</h3>
                <span className="badge badge-slate" style={{ marginLeft: 'auto', fontSize: '0.65rem' }}>{t('courses.detail.lmsSource')}</span>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                {[
                  [Calendar, t('courses.detail.schedule'), course.schedule],
                  [Clock, t('courses.detail.duration'), course.duration],
                  [BookOpen, t('courses.detail.format'), t('courses.detail.liveOnline')],
                  [Award, 'Certificate', course.enrichment?.certificationBody
                    ? t('courses.detail.accreditedBy', { body: course.enrichment.certificationBody })
                    : t('courses.detail.completionCertificate')],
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
              <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 20 }}>{t('courses.detail.priceIncludes')}</p>

              {/* Key details */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 20 }}>
                {[
                  [t('courses.detail.startsLabel'), formatDate(course.nextStart)],
                  [t('courses.detail.schedule'), course.schedule],
                  [t('courses.detail.duration'), course.duration],
                  [t('courses.detail.spotsLeft'), isFull ? t('courses.detail.fullWaitlist') : t('courses.detail.spotsOf', { spots: spotsLeft, capacity: course.capacity })],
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
                style={{ justifyContent: 'center', marginBottom: 10, opacity: (isFull || isClosed) ? 0.6 : 1 }}
                onClick={() => { if (!isFull && !isClosed) setStep('enroll'); }}
                disabled={isFull || isClosed}
              >
                {isClosed ? `🔒 ${t('courses.detail.cohortClosed', 'Cohort Closed')}` : isFull ? `🔒 ${t('courses.detail.fullWaitlist')}` : `🎓 ${t('courses.detail.enrollNow')}`}
              </button>

              {!isFull && !isClosed && (
                <p style={{ fontSize: '0.72rem', color: '#64748b', textAlign: 'center', marginBottom: 16 }}>
                  {t('courses.detail.paymentNextStep')}
                </p>
              )}

              <div className="divider" />

              {/* Includes */}
              {[
                [CheckCircle, t('courses.detail.includes.certificate')],
                [CheckCircle, t('courses.detail.includes.materials')],
                [CheckCircle, t('courses.detail.includes.cpd', { count: course.enrichment?.cpdPoints || 0 })],
                [CheckCircle, t('courses.detail.includes.support')],
                [CheckCircle, t('courses.detail.includes.qa')],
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
                {t('courses.detail.nextCohort')}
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
