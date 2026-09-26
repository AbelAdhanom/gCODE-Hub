import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { 
  ArrowLeft, CheckCircle, User, Mail, Phone, Users, Calendar, 
  FileText, AlertCircle, Building2, Sparkles, ShieldCheck, 
  ArrowRight, Loader2, GraduationCap, Check
} from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { useAuth } from '../../hooks/useAuth';
import './TrainingApplicationPage.css';

const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;

export default function TrainingApplicationPage() {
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
    participantCount: 1,
    preferredDates: '',
    specialRequirements: '',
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
          setError('Training not found');
          return;
        }
        
        setService(item);
      } catch (err) {
        console.error('Failed to load service:', err);
        setError(err.message || 'Failed to load training details');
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
    if (!form.participantCount || form.participantCount < 1) {
      setError('Please enter a valid number of participants.');
      return;
    }
    if (!form.preferredDates.trim()) {
      setError('Please specify your preferred training dates.');
      return;
    }

    setSubmitting(true);
    try {
      const response = await servicesApi.applyForTraining(service.id, { 
        ...form, 
        trainingName: service.name,
        userId: user?.id
      });
      
      const referenceNumber = response?.data?.referenceNumber || makeRef('TRN');
      setRefNumber(referenceNumber);
      setDone(true);
    } catch (err) {
      setError(err.message || 'We could not submit your training application. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="tap-page" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#f27c22', margin: '0 auto 16px' }} />
          <p style={{ color: '#64748b', fontSize: '0.95rem' }}>Loading training details…</p>
        </div>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="tap-page">
        <div className="tap-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '1.8rem', marginBottom: 12, color: '#0f172a' }}>Training Not Found</h1>
          <p style={{ color: '#64748b', marginBottom: 28, maxWidth: 480, margin: '0 auto 28px' }}>
            {error || 'The training program you are looking for does not exist or has been removed.'}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link to="/services" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
              Browse Training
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
        {/* ── Top Bar ── */}
        <div className="tap-topbar">
          <Link to="/services" className="tap-back-btn">
            <ArrowLeft size={15} /> Back to Training
          </Link>
          <div className="tap-badge">
            <Sparkles size={13} /> Training Application
          </div>
        </div>

        {done ? (
          /* ── Submission Confirmation Card ── */
          <div className="tap-card tap-success">
            <div className="tap-success__icon">
              <CheckCircle size={38} />
            </div>
            <h2 className="tap-success__title">Application Submitted!</h2>
            <p className="tap-success__msg">
              Your training application for <strong>"{service?.name}"</strong> has been received. 
              Our team will review your cohort request and contact you within <strong>24–48 hours</strong>.
            </p>
            {refNumber && (
              <div className="tap-ref-box">
                <div className="tap-ref-lbl">Application Reference</div>
                <div className="tap-ref-val">{refNumber}</div>
                <small style={{ display: 'block', color: '#166534', marginTop: 4, fontSize: '0.78rem' }}>
                  Please save this reference code for your records.
                </small>
              </div>
            )}
            <div className="tap-success-actions">
              <Link to="/services" className="tap-back-btn">
                Browse More Services
              </Link>
              <Link to="/my-applications" className="tap-submit-btn" style={{ textDecoration: 'none' }}>
                View My Applications <ArrowRight size={14} />
              </Link>
            </div>
          </div>
        ) : (
          /* ── Main Split Layout: Overview + Compact 2-Col Form ── */
          <div className="tap-layout">
            {/* ── Sidebar Overview ── */}
            <aside className="tap-sidebar">
              <div className="tap-sidebar__header">
                <div className="tap-sidebar__icon">
                  {service?.iconUrl ? (
                    <img src={service.iconUrl} alt={service.name} style={{ width: 32, height: 32, objectFit: 'contain' }} />
                  ) : (
                    <GraduationCap size={26} />
                  )}
                </div>
                <div>
                  <span className="tap-sidebar__cat">
                    {service?.category?.name || 'Professional Training'}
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
                  <span>Custom team &amp; corporate training modules</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Certified instructors &amp; hands-on labs</span>
                </div>
                <div className="tap-perk">
                  <Check size={16} className="tap-perk-icon" />
                  <span>Official certificate of completion for all attendees</span>
                </div>
              </div>

              {/* Support note */}
              <div className="tap-sidebar__help">
                <strong>Need custom curriculum?</strong>
                <p style={{ margin: '4px 0 0', color: '#64748b' }}>
                  Mention your requirements in the notes field and our coordinators will reach out.
                </p>
              </div>
            </aside>

            {/* ── Compact Form Card ── */}
            <main className="tap-card">
              <div className="tap-card__header">
                <h1 className="tap-card__title">Apply for Training</h1>
                <p className="tap-card__subtitle">
                  Fill in your organization and cohort details below. We'll coordinate schedules and pricing.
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
                      placeholder="Company or institution name"
                      required
                    />
                  </div>

                  {/* Participants Count */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Users size={14} /> Number of participants <span className="req">*</span>
                    </label>
                    <input
                      type="number"
                      className="tap-input"
                      name="participantCount"
                      value={form.participantCount}
                      onChange={e => setForm({ ...form, participantCount: e.target.value })}
                      min="1"
                      required
                    />
                  </div>

                  {/* Preferred Dates */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <Calendar size={14} /> Preferred training dates <span className="req">*</span>
                    </label>
                    <input
                      type="text"
                      className="tap-input"
                      name="preferredDates"
                      value={form.preferredDates}
                      onChange={e => setForm({ ...form, preferredDates: e.target.value })}
                      placeholder="e.g., Next month, or Oct 15 - 20"
                      required
                    />
                  </div>

                  {/* Special Requirements */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <FileText size={14} /> Special requirements <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <textarea
                      className="tap-textarea"
                      name="specialRequirements"
                      value={form.specialRequirements}
                      onChange={e => setForm({ ...form, specialRequirements: e.target.value })}
                      placeholder="Specific focus areas, skill level, online or on-site…"
                    />
                  </div>

                  {/* Additional Message */}
                  <div className="tap-form-group">
                    <label className="tap-label">
                      <FileText size={14} /> Additional message <span style={{ color: '#94a3b8', fontWeight: 400 }}>(Optional)</span>
                    </label>
                    <textarea
                      className="tap-textarea"
                      name="message"
                      value={form.message}
                      onChange={e => setForm({ ...form, message: e.target.value })}
                      placeholder="Any additional context for our instructors…"
                    />
                  </div>
                </div>

                {/* ── Actions Row ── */}
                <div className="tap-action-row">
                  <div className="tap-security-note">
                    <ShieldCheck size={16} color="#16a34a" />
                    <span>Secure application • We reply within 24–48 hours</span>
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
                        Submit Training Application <ArrowRight size={15} />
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