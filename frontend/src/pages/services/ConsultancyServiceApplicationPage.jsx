import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle, User, Mail, Phone, Calendar, 
  FileText, AlertCircle, Building2, Sparkles, ShieldCheck, 
  ArrowRight, Loader2, Clock, Check, MessageSquare 
} from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { useAuth } from '../../hooks/useAuth';
import '../styles/pages-shared.css';

const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export default function ConsultancyServiceApplicationPage() {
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
          setError('Consultancy service not found');
          return;
        }
        
        setService(item);
      } catch (err) {
        console.error('Failed to load service:', err);
        setError(err.message || 'Failed to load consultancy details');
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
      setError('Full name is required.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (!form.phone.trim()) {
      setError('Phone number is required.');
      return;
    }
    if (!/^\+?[0-9\s().-]{7,20}$/.test(form.phone.trim())) {
      setError('Please enter a valid phone number.');
      return;
    }
    if (!form.organization.trim()) {
      setError('Organization name is required.');
      return;
    }
    if (!form.preferredDate) {
      setError('Please select a preferred date.');
      return;
    }
    if (form.preferredDate < new Date().toISOString().slice(0, 10)) {
      setError('Please select a future date.');
      return;
    }
    if (!form.preferredTime) {
      setError('Please select a preferred time.');
      return;
    }
    if (!form.subject.trim()) {
      setError('Please provide a subject for your consultation.');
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
      setError(err.message || 'We could not submit your consultancy application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="tap-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#f27c22', margin: '0 auto 16px' }} />
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Loading consultancy details…</p>
        </div>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="tap-page">
        <div className="tap-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '1.8rem', marginBottom: 12, color: '#0f172a' }}>Consultancy Not Found</h1>
          <p style={{ color: '#64748b', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
            {error || 'The consultancy service you are looking for does not exist or has been removed.'}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/services" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
              Browse Services
            </Link>
            <button onClick={() => navigate(-1)} className="tap-back-btn">
              Go Back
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
            <ArrowLeft size={15} /> Back to Services
          </Link>
          <div className="tap-badge">
            <Sparkles size={13} /> Advisory &amp; Consultation
          </div>
        </div>

        {done ? (
          /* Submission Confirmation Card */
          <div className="tap-card tap-success">
            <div className="tap-success__icon">
              <CheckCircle size={38} />
            </div>
            <h2 className="tap-success__title">Consultation Request Received!</h2>
            <p className="tap-success__msg">
              Your consultation request for <strong>"{service?.name}"</strong> has been logged. 
              Our senior consultants will review your brief and confirm the meeting slot within <strong>24 business hours</strong>.
            </p>
            {refNumber && (
              <div className="tap-ref-box">
                <div className="tap-ref-lbl">Consultation Reference</div>
                <div className="tap-ref-val">{refNumber}</div>
                <small style={{ display: 'block', color: '#166534', marginTop: 4, fontSize: '0.78rem' }}>
                  Please quote this reference number during all correspondence.
                </small>
              </div>
            )}
            <div className="tap-success-actions">
              <Link to="/services" className="tap-back-btn">
                Browse More Services
              </Link>
              <Link to="/my-consultations" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
                View My Consultations <ArrowRight size={14} />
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
                    {service?.category?.name || 'Enterprise Advisory'}
                  </span>
                  <h3 className="tap-sidebar__title">{service?.name}</h3>
                </div>
              </div>

              {service?.description && (
                <p className="tap-sidebar__desc">{service.description}</p>
              )}

              {/* Highlights */}
              <div className="tap-perks">
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Direct 1-on-1 access to senior domain experts</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Tailored architectural &amp; strategy review</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Actionable roadmap &amp; recommendations brief</span>
                </div>
              </div>

              <div className="tap-sidebar__help">
                <strong>Urgent request?</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>
                  For high-priority advisory, contact advisory@gcode.et directly.
                </p>
              </div>
            </aside>

            {/* Compact Form Card */}
            <main className="tap-card">
              <div className="tap-card__header">
                <h1 className="tap-card__title">Apply for Consultancy</h1>
                <p className="tap-card__subtitle">
                  Provide your organization details and session preferences below.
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
                      <User size={14} /> Full name <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      placeholder="e.g., Amanuel Gezahegne"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Mail size={14} /> Email address <span className="req">*</span>
                    </label>
                    <input
                      type="email"
                      className="tap-input"
                      name="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      placeholder="you@company.com"
                      required
                    />
                  </div>

                  {/* Phone */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Phone size={14} /> Phone number <span className="req">*</span>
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
                      <Building2 size={14} /> Organization / Company <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="organization"
                      value={form.organization}
                      onChange={e => setForm({ ...form, organization: e.target.value })}
                      placeholder="Company name"
                      required
                    />
                  </div>

                  {/* Preferred Date */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Calendar size={14} /> Preferred date <span className="req">*</span>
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
                      <Clock size={14} /> Preferred time slot <span className="req">*</span>
                    </label>
                    <select
                      className="tap-select"
                      name="preferredTime"
                      value={form.preferredTime}
                      onChange={e => setForm({ ...form, preferredTime: e.target.value })}
                      required
                    >
                      <option value="">Select time slot…</option>
                      <option value="09:00 - 10:00">Morning (09:00 – 10:00)</option>
                      <option value="10:30 - 11:30">Morning (10:30 – 11:30)</option>
                      <option value="14:00 - 15:00">Afternoon (14:00 – 15:00)</option>
                      <option value="15:30 - 16:30">Afternoon (15:30 – 16:30)</option>
                    </select>
                  </div>

                  {/* Subject */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <FileText size={14} /> Consultation Subject / Goal <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="subject"
                      value={form.subject}
                      onChange={e => setForm({ ...form, subject: e.target.value })}
                      placeholder="e.g., Cloud migration strategy or security assessment"
                      required
                    />
                  </div>

                  {/* Message */}
                  <div className="tap-form-group full-width">
                    <label className="tap-label">
                      <MessageSquare size={14} /> Additional Project Details <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <textarea
                      className="tap-textarea"
                      name="message"
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="Share your current challenges, timeline, or team context…"
                      style={{ height: 90 }}
                    />
                  </div>
                </div>

                {/* Actions */}
                <div className="tap-action-row">
                  <div className="tap-security-note">
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>Confidential advisory • Response within 24 hours</span>
                  </div>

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
                        Schedule Consultation <ArrowRight size={15} />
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