import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, CheckCircle, User, Mail, Phone, Calendar, 
  FileText, AlertCircle, Building2, Sparkles, ShieldCheck, 
  ArrowRight, Loader2, Clock, Check, MessageSquare 
} from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { useAuth } from '../../hooks/useAuth';
import MediaViewer from '../../components/common/MediaViewer';
import '../styles/pages-shared.css';

const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export default function ConsultancyServiceApplicationPage() {
  const { t } = useTranslation();
  const { slug } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [refNumber, setRefNumber] = useState('');
  
  const [form, setForm] = useState({
    name: user?.fullName || '',
    email: user?.email || '',
    phone: '',
    organization: '',
    preferredDate: '',
    preferredTime: '',
    subject: '',
    message: ''
  });

  useEffect(() => {
    setForm(f => ({
      ...f,
      name: f.name || user?.fullName || '',
      email: f.email || user?.email || ''
    }));
  }, [user]);

  useEffect(() => {
    const loadService = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await servicesApi.getServiceBySlug(slug);
        const item = response?.data;
        
        if (!item) {
          setError(t('consultancyApplication.notFound'));
          return;
        }
        
        setService(item);
      } catch (err) {
        console.error('Failed to load service:', err);
        setError(err.message || t('consultancyApplication.loadError'));
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadService();
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (submitting) return;
    setError('');

    if (!form.name.trim()) {
      setError(t('consultancyApplication.errors.name'));
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError(t('consultancyApplication.errors.email'));
      return;
    }
    if (!form.phone.trim()) {
      setError(t('consultancyApplication.errors.phone'));
      return;
    }
    if (!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())) {
      setError(t('consultancyApplication.errors.validPhone'));
      return;
    }
    if (!form.organization.trim()) {
      setError(t('consultancyApplication.errors.organization'));
      return;
    }
    if (!form.preferredDate) {
      setError(t('consultationFlow.errors.date'));
      return;
    }
    if (form.preferredDate < new Date().toISOString().slice(0, 10)) {
      setError(t('consultationFlow.errors.futureDate'));
      return;
    }
    if (!form.preferredTime) {
      setError(t('consultationFlow.errors.time'));
      return;
    }
    if (!form.subject.trim()) {
      setError(t('consultancyApplication.errors.subject'));
      return;
    }

    const payload = {
      ...form, 
      consultancyName: service.name,
      ...(user?.id && { userId: user.id })
    };

    setSubmitting(true);
    try {
      const response = await servicesApi.applyForConsultancy(service.id, payload);
      const referenceNumber = response?.data?.referenceNumber || makeRef('CON');
      setRefNumber(referenceNumber);
      setDone(true);
    } catch (err) {
      console.error('Consultancy application error:', err);
      setError(err.message || t('consultancyApplication.errors.submit'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="tap-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#f27c22', margin: '0 auto 16px' }} />
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>{t('consultancyApplication.loading')}</p>
        </div>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="tap-page">
        <div className="tap-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '1.8rem', marginBottom: 12, color: '#0f172a' }}>{t('consultancyApplication.notFound')}</h1>
          <p style={{ color: '#64748b', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
            {error || t('consultancyApplication.notFoundText')}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/services" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
              {t('consultancyApplication.browseServices')}
            </Link>
            <button onClick={() => navigate(-1)} className="tap-back-btn">
              {t('consultancyApplication.goBack')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tap-page">
      <div className="tap-container">
        {/* Top Bar */}
        <div className="tap-topbar">
          <Link to="/services" className="tap-back-btn">
            <ArrowLeft size={15} /> {t('consultancyApplication.back')}
          </Link>
          <div className="tap-badge">
            <Sparkles size={13} /> {t('consultancyApplication.badge')}
          </div>
        </div>

        {done ? (
          /* Submission Confirmation Card */
          <div className="tap-card tap-success">
            <div className="tap-success__icon">
              <CheckCircle size={38} />
            </div>
            <h2 className="tap-success__title">{t('consultancyApplication.successTitle')}</h2>
            <p className="tap-success__msg">
              {t('consultancyApplication.successMessage', { name: service?.name, time: t('consultancyApplication.responseTime') })}
            </p>
            {refNumber && (
              <div className="tap-ref-box">
                <div className="tap-ref-lbl">{t('consultancyApplication.reference')}</div>
                <div className="tap-ref-val">{refNumber}</div>
                <small style={{ display: 'block', color: '#166534', marginTop: 4, fontSize: '0.78rem' }}>
                  {t('consultancyApplication.keepReference')}
                </small>
              </div>
            )}
            <div className="tap-success-actions">
              <Link to="/services" className="tap-back-btn">
                {t('consultancyApplication.browseServices')}
              </Link>
              <Link to="/my-consultations" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
                {t('myConsultations.title')} <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          /* Main Split Layout: Overview + Compact 2-Col Form */
          <div className="tap-layout">
            {/* Sidebar Overview */}
            <aside className="tap-sidebar">
              <div className="tap-sidebar__header">
                <div className="tap-sidebar__icon">
                  <MessageSquare size={24} />
                </div>
                <div>
                  <span className="tap-sidebar__cat">
                    {service?.category?.name || t('consultancyApplication.category')}
                  </span>
                  <h3 className="tap-sidebar__title">{service?.name}</h3>
                </div>
              </div>

              {/* Service Video & Image Media Viewer */}
              {(service?.imageUrl || service?.videoUrl) && (
                <div style={{ marginTop: 14, marginBottom: 16 }}>
                  <MediaViewer
                    imageUrl={service.imageUrl || service.iconUrl}
                    videoUrl={service.videoUrl}
                    title={service.name}
                    aspectRatio="16 / 9"
                    borderRadius="10px"
                  />
                </div>
              )}

              {service?.description && (
                <p className="tap-sidebar__desc">{service.description}</p>
              )}

              {/* Highlights */}
              <div className="tap-perks">
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('consultancyApplication.perks.experts')}</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('consultancyApplication.perks.review')}</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>{t('consultancyApplication.perks.roadmap')}</span>
                </div>
              </div>

              <div className="tap-sidebar__help">
                <strong>{t('consultancyApplication.urgent')}</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>
                  {t('consultancyApplication.urgentText')}
                </p>
              </div>
            </aside>

            {/* Compact Form Card */}
            <main className="tap-card">
              <div className="tap-card__header">
                <h1 className="tap-card__title">{t('consultancyApplication.title')}</h1>
                <p className="tap-card__subtitle">
                  {t('consultancyApplication.subtitle')}
                </p>
              </div>

              {error && (
                <div className="tap-error-banner">
                  <AlertCircle size={16} style={{ flexShrink: 0 }} />
                  <span>{error}</span>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="tap-form-grid">
                  {/* Full Name */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <User size={14} /> {t('consultationFlow.fullName')} <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder={t('consultancyApplication.namePlaceholder')}
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Mail size={14} /> {t('consultationFlow.email')} <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className="tap-input"
                      name="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder={t('consultancyApplication.emailPlaceholder')}
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Phone size={14} /> {t('consultationFlow.phone')} <span className="req">*</span>
                    </label>
                    <input
                      type="tel"
                      className="tap-input"
                      name="phone"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      placeholder="+251 9..."
                      required
                    />
                  </div>

                  {/* Organization */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Building2 size={14} /> {t('consultancyApplication.organization')} <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="organization"
                      value={form.organization}
                      onChange={e => setForm({ ...form, organization: e.target.value })}
                      placeholder={t('consultancyApplication.organizationPlaceholder')}
                      required
                    />
                  </div>

                  {/* Preferred Date */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Calendar size={14} /> {t('consultationFlow.preferredDate')} <span className="req">*</span>
                    </label>
                    <input
                      type="date"
                      className="tap-input"
                      name="preferredDate"
                      min={new Date().toISOString().slice(0, 10)}
                      value={form.preferredDate}
                      onChange={e => setForm({ ...form, preferredDate: e.target.value })}
                      required
                    />
                  </div>

                  {/* Preferred Time */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Clock size={14} /> {t('consultancyApplication.preferredTime')} <span className="req">*</span>
                    </label>
                    <select
                      className="tap-select"
                      name="preferredTime"
                      value={form.preferredTime}
                      onChange={e => setForm({ ...form, preferredTime: e.target.value })}
                      required
                    >
                      <option value="">{t('consultancyApplication.selectTime')}</option>
                      <option value="09:00 - 10:00">{t('consultancyApplication.timeOptions.morningOne')}</option>
                      <option value="10:30 - 11:30">{t('consultancyApplication.timeOptions.morningTwo')}</option>
                      <option value="14:00 - 15:00">{t('consultancyApplication.timeOptions.afternoonOne')}</option>
                      <option value="15:30 - 16:30">{t('consultancyApplication.timeOptions.afternoonTwo')}</option>
                    </select>
                  </div>

                  {/* Subject */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> {t('consultancyApplication.subject')} <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="subject"
                      value={form.subject}
                      onChange={e => setForm({ ...form, subject: e.target.value })}
                      placeholder={t('consultancyApplication.subjectPlaceholder')}
                      required
                    />
                  </div>

                  {/* Message */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <MessageSquare size={14} /> {t('consultancyApplication.details')} <span style={{ color: '#94a3b8', fontWeight: 400 }}>({t('consultancyApplication.optional')})</span>
                    </label>
                    <textarea
                      className="tap-textarea"
                      name="message"
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder={t('consultancyApplication.detailsPlaceholder')}
                      style={{ height: 90 }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="tap-action-row">
                  <div className="tap-security-note">
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>{t('consultancyApplication.secureNote', { time: t('consultancyApplication.responseTime') })}</span>
                  </div>

                  <button
                    type="submit"
                    className="tap-submit-btn"
                    disabled={submitting}
                  >
                    {submitting ? (
                      <>
                        <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
                        {t('consultancyApplication.submitting')}
                      </>
                    ) : (
                      <>
                        {t('consultancyApplication.submit')} <ArrowRight size={15} />
                      </>
                    )}
                  </button>
                </div>
              </form>
            </main>
          </div>
        )}
      </div>
    </div>
  );
}