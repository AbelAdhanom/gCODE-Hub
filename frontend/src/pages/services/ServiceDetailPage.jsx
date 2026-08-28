import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Tag } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { servicesApi } from '../../services/servicesApi';

function isTrainingService(item) {
  return String(item?.category?.slug || '').toLowerCase().includes('training');
}

export default function ServiceDetailPage() {
  const { id: slug } = useParams();
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  useEffect(() => {
    let active = true;

    const loadService = async () => {
      try {
        setLoading(true);
        setNotFound(false);
        const response = await servicesApi.getServiceBySlug(slug);
        const item = response?.data;

        if (!active) return;

        // Consultancy is no longer a service on this public route.
        if (!item || !isTrainingService(item)) {
          setNotFound(true);
          return;
        }

        setService(item);
      } catch (error) {
        console.error('Failed to load service:', error);
        if (active) setNotFound(true);
      } finally {
        if (active) setLoading(false);
      }
    };

    if (slug) loadService();
    return () => { active = false; };
  }, [slug]);

  if (loading) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '70px 0', color: '#64748b' }}>
          <p>Loading service…</p>
        </div>
      </div>
    );
  }

  if (notFound || !service) return <Navigate to="/services" replace />;

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link
          to="/services"
          className="btn btn-ghost btn-sm"
          style={{ display: 'inline-flex', alignItems: 'center', gap: 7, marginBottom: 24 }}
        >
          <ArrowLeft size={15} /> Back to Services
        </Link>

        <div style={{ maxWidth: 980, margin: '0 auto' }}>
          <div className="page-header" style={{ textAlign: 'left', marginBottom: 28 }}>
            <span className="badge badge-slate" style={{ marginBottom: 14 }}>Training</span>
            <h1 className="page-title">{service.name}</h1>
            <p className="page-subtitle" style={{ marginLeft: 0 }}>{service.description || 'Professional training designed to build practical skills.'}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 24, alignItems: 'start' }}>
            <div className="card" style={{ padding: 28 }}>
              <h2 style={{ color: '#030359', marginBottom: 14 }}>About This Training</h2>
              <p style={{ color: '#475569', lineHeight: 1.8, marginBottom: 24 }}>
                {service.description || 'Our training programmes combine practical learning with guidance from experienced professionals.'}
              </p>

              <h3 style={{ color: '#030359', marginBottom: 14 }}>What’s Included</h3>
              {[
                'Practical, instructor-led learning',
                'Hands-on exercises and real-world examples',
                'Guidance from experienced trainers',
                'Learning resources and supporting materials',
                'A clear path to applying the skills in practice',
              ].map(item => (
                <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <CheckCircle2 size={17} color="#f27c22" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span style={{ color: '#475569', lineHeight: 1.6 }}>{item}</span>
                </div>
              ))}

              {Array.isArray(service.tags) && service.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 22 }}>
                  {service.tags.map(tag => (
                    <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 999, background: '#fff7ed', color: '#c65b0d', border: '1px solid rgba(242,124,34,.25)', fontSize: '.8rem', fontWeight: 700 }}>
                      <Tag size={13} /> {tag}
                    </span>
                  ))}
                </div>
              )}
            </div>

            <aside className="card" style={{ padding: 26, position: 'sticky', top: 100 }}>
              <h3 style={{ color: '#030359', marginBottom: 20 }}>Training Information</h3>
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Category</span>
                  <strong style={{ color: '#030359' }}>Training</strong>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Duration</span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#030359' }}><Clock size={15} /> Contact us</strong>
                </div>
              </div>
              <Link
                to="/services?cat=consultations"
                className="btn btn-primary"
                style={{ width: '100%', justifyContent: 'center', marginTop: 24 }}
              >
                Need guidance? View Consultations
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
