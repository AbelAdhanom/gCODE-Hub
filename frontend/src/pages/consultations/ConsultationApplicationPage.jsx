import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, User, Mail, Phone, Calendar, FileText, AlertCircle } from 'lucide-react';
import { publicApi } from '../../services/publicApi';
import { isNetworkError } from '../../services/publicApi';
import { useAuth } from '../../hooks/useAuth';
import './ConsultationDetailPage.css';

const makeRef = (prefix) => `${prefix}-${Math.random().toString(36).slice(2, 10).toUpperCase()}`;
const localKey = (base, email) => `${base}:${String(email || 'guest').toLowerCase()}`;
const readLocal = (key, fallback = []) => {
  try {
    const v = localStorage.getItem(key);
    const parsed = v ? JSON.parse(v) : fallback;
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
};
const writeLocal = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
};

export default function ConsultationApplicationPage() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);
  const [refNumber, setRefNumber] = useState('');
  
  const [form, setForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: '',
    organization: '',
    preferredDate: '',
    preferredTime: '',
    message: ''
  });

  useEffect(() => {
    setForm(f => ({
      ...f,
      name: f.name || user?.name || '',
      email: f.email || user?.email || ''
    }));
  }, [user]);

  useEffect(() => {
    const loadConsultation = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await publicApi.getConsultation(id);
        setConsultation(data);
      } catch (err) {
        if (!isNetworkError(err)) {
          setError(err.message || 'Failed to load consultation details');
        }
      } finally {
        setLoading(false);
      }
    };

    if (id) loadConsultation();
  }, [id]);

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

    setSubmitting(true);
    try {
      await publicApi.bookConsultation(id, {
        ...form,
        consultationTitle: consultation?.title
      });
      setRefNumber(makeRef('CON'));
      setDone(true);
    } catch (err) {
      if (!isNetworkError(err)) {
        setError(err.message || 'We could not submit your consultation application. Please try again.');
        return;
      }
      const key = localKey('gcode-my-consultations', user?.email || form.email);
      const referenceNumber = makeRef('CON');
      if (!writeLocal(key, [{
        id: Date.now(),
        consultationId: id,
        consultationTitle: consultation?.title,
        ...form,
        referenceNumber,
        status: 'Pending',
        createdAt: new Date().toISOString()
      }, ...readLocal(key, [])])) {
        setError('We could not save your consultation application locally. Please try again.');
        return;
      }
      setRefNumber(referenceNumber);
      setDone(true);
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" />
          <p style={{ color: '#64748b', marginTop: 16 }}>Loading consultation details...</p>
        </div>
      </div>
    );
  }

  if (error && !consultation) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '2rem', marginBottom: 12, color: '#1f2937' }}>Consultation Not Found</h1>
          <p style={{ color: '#64748b', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            {error || 'The consultation you are looking for does not exist or has been removed.'}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/services?cat=consultations"
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              Browse Consultations
            </Link>
            <button
              onClick={() => navigate(-1)}
              className="btn btn-ghost"
              style={{ textDecoration: 'none' }}
            >
              Go Back
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="consultation-detail-page" style={{ paddingBottom: '24px' }}>
      <div className="page-container" style={{ maxWidth: 840, paddingTop: '16px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
          <div>
            <h1 className="page-title" style={{ textAlign: 'left', marginBottom: '4px', fontSize: '1.75rem' }}>
              Apply for Consultation
            </h1>
            <p className="page-subtitle" style={{ marginLeft: 0, margin: 0, fontSize: '0.95rem' }}>
              {consultation?.title || 'Consultation Application'}
            </p>
          </div>
          <Link
            to={`/consultations/${id}`}
            className="btn btn-ghost btn-sm"
            style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
          >
            <ArrowLeft size={15} /> Back
          </Link>
        </div>

        <div className="card" style={{ padding: '24px 32px' }}>
            {done ? (
              <div style={{ textAlign: 'center', padding: '24px 20px' }}>
                <div style={{ 
                  width: 64, 
                  height: 64, 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 16px'
                }}>
                  <CheckCircle size={32} color="white" />
                </div>
                <h2 style={{ color: '#030359', marginBottom: 12, fontSize: '1.4rem' }}>
                  Application Submitted!
                </h2>
                <p style={{ color: '#64748b', marginBottom: 20, lineHeight: 1.5, fontSize: '0.95rem' }}>
                  Your consultation application for "{consultation?.title}" has been received. 
                  We'll review it and update your application status in My Consultations.
                </p>
                {refNumber && (
                  <div style={{ 
                    padding: 12, 
                    background: 'rgba(16, 185, 129, 0.1)', 
                    borderRadius: 8, 
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    marginBottom: 20
                  }}>
                    <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: 2 }}>
                      Your reference number
                    </span>
                    <strong style={{ fontSize: '1.1rem', color: '#10b981' }}>{refNumber}</strong>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link
                    to="/services?cat=consultations"
                    className="btn btn-ghost btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    ← All Consultations
                  </Link>
                  <Link
                    to="/my-consultations"
                    className="btn btn-primary btn-sm"
                    style={{ textDecoration: 'none' }}
                  >
                    View My Consultations
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ border: 'none' }}>
                {error && (
                  <div style={{ 
                    padding: '12px 16px', 
                    background: '#fef2f2', 
                    border: '1px solid #fee2e2', 
                    borderRadius: '8px', 
                    color: '#ef4444',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    marginBottom: '16px',
                    fontWeight: 500,
                    fontSize: '0.9rem'
                  }}>
                    <AlertCircle size={18} />
                    {error}
                  </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <User size={14} className="text-purple-500" />
                      Full name *
                    </label>
                    <input
                      type="text"
                      className="input"
                      name="name"
                      value={form.name}
                      onChange={e => setForm({ ...form, name: e.target.value })}
                      required
                      placeholder="e.g. Abebe Kebede"
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <Mail size={14} className="text-purple-500" />
                      Email address *
                    </label>
                    <input
                      type="email"
                      className="input"
                      name="email"
                      value={form.email}
                      onChange={e => setForm({ ...form, email: e.target.value })}
                      required
                      placeholder="e.g. abebe@example.com"
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <Phone size={14} className="text-purple-500" />
                      Phone number *
                    </label>
                    <input
                      type="tel"
                      className="input"
                      name="phone"
                      value={form.phone}
                      onChange={e => setForm({ ...form, phone: e.target.value })}
                      required
                      inputMode="tel"
                      placeholder="+251 911 234 567"
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <FileText size={14} className="text-purple-500" />
                      Organization
                    </label>
                    <input
                      type="text"
                      className="input"
                      name="organization"
                      value={form.organization}
                      onChange={e => setForm({ ...form, organization: e.target.value })}
                      placeholder="Company or institution (optional)"
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', marginTop: '16px' }}>
                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <Calendar size={14} className="text-purple-500" />
                      Preferred date *
                    </label>
                    <input
                      type="date"
                      className="input"
                      name="preferredDate"
                      value={form.preferredDate}
                      onChange={e => setForm({ ...form, preferredDate: e.target.value })}
                      required
                      min={new Date().toISOString().slice(0, 10)}
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>

                  <div className="form-group" style={{ marginBottom: 0 }}>
                    <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                      <Calendar size={14} className="text-purple-500" />
                      Preferred time *
                    </label>
                    <input
                      type="time"
                      className="input"
                      name="preferredTime"
                      value={form.preferredTime}
                      onChange={e => setForm({ ...form, preferredTime: e.target.value })}
                      required
                      style={{ padding: '10px 14px', borderRadius: '8px', fontSize: '0.95rem' }}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '16px', marginBottom: 0 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#030359', marginBottom: '6px', fontSize: '0.9rem' }}>
                    <FileText size={14} className="text-purple-500" />
                    Additional Information
                  </label>
                  <textarea
                    className="textarea"
                    name="message"
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    placeholder="Tell us what you would like to discuss..."
                    rows={3}
                    style={{ padding: '10px 14px', borderRadius: '8px', resize: 'vertical', fontSize: '0.95rem' }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ 
                    width: '100%', 
                    justifyContent: 'center',
                    padding: '14px',
                    fontSize: '1rem',
                    fontWeight: 700,
                    borderRadius: '8px',
                    marginTop: '20px',
                    boxShadow: '0 4px 12px rgba(124, 58, 237, 0.15)',
                    transition: 'all 0.2s ease'
                  }}
                >
                  {submitting ? 'Submitting application…' : 'Submit Application Request'}
                </button>
              </form>
            )}
          </div>
      </div>
    </div>
  );
}