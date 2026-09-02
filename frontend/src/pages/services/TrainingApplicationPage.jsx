import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, User, Mail, Phone, Users, Calendar, FileText, AlertCircle, Building2 } from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { useAuth } from '../../hooks/useAuth';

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
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '100px 0' }}>
          <div className="spinner" />
          <p style={{ color: '#64748b', marginTop: 16 }}>Loading training details...</p>
        </div>
      </div>
    );
  }

  if (error && !service) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '80px 20px' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h1 style={{ fontSize: '2rem', marginBottom: 12, color: '#1f2937' }}>Training Not Found</h1>
          <p style={{ color: '#64748b', marginBottom: 32, maxWidth: 500, margin: '0 auto 32px' }}>
            {error || 'The training you are looking for does not exist or has been removed.'}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
            <Link
              to="/services"
              className="btn btn-primary"
              style={{ textDecoration: 'none' }}
            >
              Browse Training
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
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link
          to={`/services/${slug}`}
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 24 }}
        >
          <ArrowLeft size={15} /> Back to Training
        </Link>

        <div style={{ maxWidth: 800, margin: '0 auto' }}>
          <div style={{ marginBottom: 32 }}>
            <h1 className="page-title" style={{ textAlign: 'left', marginBottom: 12 }}>
              Apply for Training
            </h1>
            <p className="page-subtitle" style={{ marginLeft: 0 }}>
              {service?.name || 'Training Application'}
            </p>
          </div>

          <div className="card" style={{ padding: 32 }}>
            {done ? (
              <div style={{ textAlign: 'center', padding: '40px 20px' }}>
                <div style={{ 
                  width: 80, 
                  height: 80, 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                  display: 'grid',
                  placeItems: 'center',
                  margin: '0 auto 24px'
                }}>
                  <CheckCircle size={40} color="white" />
                </div>
                <h2 style={{ color: '#030359', marginBottom: 12, fontSize: '1.5rem' }}>
                  Application Submitted!
                </h2>
                <p style={{ color: '#64748b', marginBottom: 24, lineHeight: 1.6 }}>
                  Your training application for "{service?.name}" has been received. 
                  We'll review it and update your application status soon.
                </p>
                {refNumber && (
                  <div style={{ 
                    padding: 16, 
                    background: 'rgba(16, 185, 129, 0.1)', 
                    borderRadius: 8, 
                    border: '1px solid rgba(16, 185, 129, 0.2)',
                    marginBottom: 24
                  }}>
                    <span style={{ display: 'block', fontSize: '0.85rem', color: '#64748b', marginBottom: 4 }}>
                      Your reference number
                    </span>
                    <strong style={{ fontSize: '1.2rem', color: '#10b981' }}>{refNumber}</strong>
                    <small style={{ display: 'block', color: '#64748b', marginTop: 4 }}>
                      Keep this number for your records. We'll be in touch soon.
                    </small>
                  </div>
                )}
                <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
                  <Link
                    to="/services"
                    className="btn btn-ghost"
                    style={{ textDecoration: 'none' }}
                  >
                    ← All Training
                  </Link>
                  <Link
                    to="/my-applications"
                    className="btn btn-primary"
                    style={{ textDecoration: 'none' }}
                  >
                    View My Applications
                  </Link>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 20 }}>
                {error && (
                  <div style={{ 
                    padding: '12px 16px', 
                    background: 'rgba(239, 68, 68, 0.1)', 
                    border: '1px solid rgba(239, 68, 68, 0.3)', 
                    borderRadius: 6, 
                    color: '#fca5a5',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8
                  }}>
                    <AlertCircle size={16} />
                    {error}
                  </div>
                )}

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <User size={16} />
                    Full name *
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={form.name}
                    onChange={e => setForm({ ...form, name: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <Mail size={16} />
                    Email *
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={e => setForm({ ...form, email: e.target.value })}
                    required
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <Phone size={16} />
                    Phone *
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={e => setForm({ ...form, phone: e.target.value })}
                    required
                    inputMode="tel"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <Building2 size={16} />
                    Organization *
                  </label>
                  <input
                    type="text"
                    name="organization"
                    value={form.organization}
                    onChange={e => setForm({ ...form, organization: e.target.value })}
                    required
                    placeholder="Your company or organization name"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <Users size={16} />
                    Number of participants *
                  </label>
                  <input
                    type="number"
                    name="participantCount"
                    value={form.participantCount}
                    onChange={e => setForm({ ...form, participantCount: e.target.value })}
                    required
                    min="1"
                    placeholder="Expected number of participants"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <Calendar size={16} />
                    Preferred training dates *
                  </label>
                  <input
                    type="text"
                    name="preferredDates"
                    value={form.preferredDates}
                    onChange={e => setForm({ ...form, preferredDates: e.target.value })}
                    required
                    placeholder="e.g., September 2026, or specific dates"
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <FileText size={16} />
                    Special requirements
                  </label>
                  <textarea
                    name="specialRequirements"
                    value={form.specialRequirements}
                    onChange={e => setForm({ ...form, specialRequirements: e.target.value })}
                    placeholder="Any specific topics, format preferences, or accessibility requirements"
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      resize: 'vertical',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>

                <div style={{ display: 'grid', gap: 8 }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 8, fontWeight: 600, color: '#030359' }}>
                    <FileText size={16} />
                    Additional message
                  </label>
                  <textarea
                    name="message"
                    value={form.message}
                    onChange={e => setForm({ ...form, message: e.target.value })}
                    placeholder="Any other information you'd like to share"
                    rows={3}
                    style={{
                      width: '100%',
                      padding: '12px 16px',
                      border: '1px solid #e2e8f0',
                      borderRadius: 8,
                      fontSize: '1rem',
                      outline: 'none',
                      transition: 'border-color 0.2s',
                      resize: 'vertical',
                      fontFamily: 'inherit'
                    }}
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={submitting}
                  style={{ 
                    width: '100%', 
                    justifyContent: 'center',
                    padding: '14px 24px',
                    fontSize: '1rem',
                    opacity: submitting ? 0.7 : 1
                  }}
                >
                  {submitting ? 'Submitting application…' : 'Submit Training Application'}
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}