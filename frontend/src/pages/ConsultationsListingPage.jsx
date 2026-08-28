import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Calendar, Clock, MessageSquare, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { servicesApi } from '../services/servicesApi';

export default function ConsultationsListingPage() {
  const { user } = useAuth();
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await servicesApi.getAllServices({ limit: 100, sortBy: 'sortOrder', sortOrder: 'asc' });
        const list = Array.isArray(response?.data) ? response.data : [];
        // Filter only consultancy services
        const consultancyServices = list.filter(service => 
          service.category?.slug?.toLowerCase().includes('consultancy') || 
          service.category?.name?.toLowerCase().includes('consultancy')
        );
        setServices(consultancyServices);
      } catch (err) {
        console.error('Failed to fetch consultation services:', err);
        setError('Failed to load consultation services. Please try again.');
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  if (loading) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p>Loading consultation services…</p>
        </div>
      </div>
    );
  }

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">Expert Guidance</div>
          <h1 className="page-title">Consultation Services</h1>
          <p className="page-subtitle">
            Choose a consultation and request a session with our advisory team. Get expert guidance on technology, business strategy, and digital transformation.
          </p>
        </div>

        {error && (
          <div className="card" style={{ 
            padding: '12px 16px', 
            background: 'rgba(239, 68, 68, 0.1)', 
            border: '1px solid rgba(239, 68, 68, 0.3)', 
            borderRadius: 6, 
            color: '#fca5a5', 
            marginBottom: 24, 
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            gap: 8
          }}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {services.length} consultation service{services.length !== 1 ? 's' : ''} available
        </p>

        {services.length === 0 ? (
          <div className="card" style={{ padding: 60, textAlign: 'center', color: '#64748b' }}>
            <MessageSquare size={48} style={{ marginBottom: 16, opacity: 0.5 }} />
            <h3 style={{ color: '#030359', marginBottom: 8 }}>No Consultation Services Available</h3>
            <p style={{ marginBottom: 24 }}>Check back later for new consultation opportunities.</p>
            <Link to="/" className="btn btn-primary">Back to Home</Link>
          </div>
        ) : (
          <div className="grid-3 stagger">
            {services.map(service => (
              <div key={service.id} className="card" style={{ padding: '28px', display: 'flex', flexDirection: 'column' }}>
                <span className="badge badge-teal" style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                  Consultancy
                </span>
                <h3 style={{ 
                  fontFamily: 'var(--font-display)', 
                  fontSize: '1.1rem', 
                  color: 'var(--purple-300)', 
                  marginBottom: 10, 
                  lineHeight: 1.3 
                }}>
                  {service.name}
                </h3>
                <p style={{ 
                  color: '#94a3b8', 
                  fontSize: '0.875rem', 
                  lineHeight: 1.7, 
                  flex: 1, 
                  marginBottom: 20 
                }}>
                  {service.description}
                </p>
                
                {service.targetAudience && (
                  <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}>
                    <span style={{ fontWeight: 500 }}>For:</span> {service.targetAudience}
                  </div>
                )}
                
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: '0.85rem', color: '#64748b' }}>
                  <Clock size={14} />
                  <span>{service.duration || '60 minutes'}</span>
                </div>

                {service.tags && service.tags.length > 0 && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {service.tags.map(tag => (
                      <span key={tag} style={{
                        padding: '3px 10px', background: 'rgba(255,255,255,0.07)', borderRadius: 100,
                        fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 500,
                      }}>
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                <Link 
                  to={`/consultations/create`}
                  state={{ serviceId: service.id, serviceName: service.name }}
                  className="btn btn-primary"
                  style={{ 
                    display: 'inline-flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    gap: 8,
                    marginTop: 'auto'
                  }}
                >
                  Book Consultation
                  <ArrowRight size={14} />
                </Link>
              </div>
            ))}
          </div>
        )}

        <div className="card" style={{ marginTop: 40, padding: 32, textAlign: 'center' }}>
          <h3 style={{ color: '#030359', marginBottom: 12 }}>Need a Custom Consultation?</h3>
          <p style={{ color: '#64748b', marginBottom: 20 }}>
            If you don't find a consultation that fits your needs, you can request a custom consultation with our team.
          </p>
          {user ? (
            <Link to="/consultations/create" className="btn btn-secondary">
              Request Custom Consultation
            </Link>
          ) : (
            <Link to="/login" className="btn btn-secondary">
              Login to Request Custom Consultation
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
