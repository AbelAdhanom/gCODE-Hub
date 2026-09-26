import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Clock, Tag, MessageSquare, Users, Award, Target } from 'lucide-react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { servicesApi } from '../../services/servicesApi';

function isConsultancyService(item) {
  return String(item?.category?.slug || '').toLowerCase().includes('consultancy') || 
         String(item?.name || '').toLowerCase().includes('consultancy');
}

export default function ConsultancyServiceDetailPage() {
  const params = useParams();
  const slug = params.slug || params.id;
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
        const item = response?.data?.data;

        if (!active) return;

        // Only show consultancy services
        if (!item || !isConsultancyService(item)) {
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
          <p>Loading consultancy service…</p>
        </div>
      </div>
    );
  }

  if (notFound || !service) return <Navigate to="/services" replace />;

  const benefits = [
    { icon: Target, title: 'Personalized Approach', description: 'Tailored solutions specific to your business needs and challenges' },
    { icon: Users, title: 'Expert Guidance', description: 'Access to industry experts with proven track records' },
    { icon: Award, title: 'Measurable Results', description: 'Focus on outcomes that drive real business value' },
    { icon: MessageSquare, title: 'Collaborative Process', description: 'Work together with our team to develop actionable strategies' },
  ];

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
            <span className="badge badge-slate" style={{ marginBottom: 14 }}>Consultancy</span>
            <h1 className="page-title">{service.name}</h1>
            <p className="page-subtitle" style={{ marginLeft: 0 }}>{service.description || 'Professional consultancy services to help your business grow.'}</p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) 320px', gap: 24, alignItems: 'start' }}>
            <div>
              <div className="card" style={{ padding: 28, marginBottom: 24 }}>
                <h2 style={{ color: '#030359', marginBottom: 14 }}>About This Consultancy</h2>
                <p style={{ color: '#475569', lineHeight: 1.8, marginBottom: 24 }}>
                  {service.description || 'Our consultancy services provide expert guidance and strategic support to help your organization achieve its goals.'}
                </p>

                <h3 style={{ color: '#030359', marginBottom: 14 }}>What’s Included</h3>
                {[
                  'Expert consultation with experienced professionals',
                  'Tailored recommendations for your specific needs',
                  'Strategic planning and implementation support',
                  'Ongoing guidance and follow-up sessions',
                  'Access to industry best practices and insights',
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

              <div className="card" style={{ padding: 28 }}>
                <h2 style={{ color: '#030359', marginBottom: 20 }}>What You'll Gain</h2>
                <div style={{ display: 'grid', gap: 20 }}>
                  {benefits.map((benefit, index) => (
                    <div key={index} style={{ display: 'flex', gap: 16, alignItems: 'start' }}>
                      <div style={{ 
                        flex: '0 0 auto', 
                        width: 48, 
                        height: 48, 
                        borderRadius: 12, 
                        background: 'linear-gradient(135deg, #f27c22 0%, #f59e0b 100%)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'white'
                      }}>
                        <benefit.icon size={24} />
                      </div>
                      <div>
                        <h3 style={{ color: '#1f2937', marginBottom: 4, fontSize: '1.1rem' }}>{benefit.title}</h3>
                        <p style={{ color: '#64748b', lineHeight: 1.6, fontSize: '0.95rem' }}>{benefit.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <aside className="card" style={{ padding: 26, position: 'sticky', top: 100 }}>
              <h3 style={{ color: '#030359', marginBottom: 20 }}>Consultancy Information</h3>
              <div style={{ display: 'grid', gap: 16 }}>
                <div>
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Category</span>
                  <strong style={{ color: '#030359' }}>Consultancy</strong>
                </div>
                <div>
                  <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Duration</span>
                  <strong style={{ display: 'inline-flex', alignItems: 'center', gap: 6, color: '#030359' }}><Clock size={15} /> {service.duration || 'Contact us'}</strong>
                </div>
                {service.price && (
                  <div>
                    <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Price</span>
                    <strong style={{ color: '#030359' }}>{service.currency} {Number(service.price).toLocaleString()}</strong>
                  </div>
                )}
                {service.targetAudience && (
                  <div>
                    <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Target Audience</span>
                    <strong style={{ color: '#030359' }}>{service.targetAudience}</strong>
                  </div>
                )}
              </div>
              <Link
                to={`/services/${service.slug}/consultancy-apply`}
                className="btn btn-primary"
                style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 24 }}
              >
                Apply for Consultancy
              </Link>
              <p style={{ textAlign: 'center', color: '#64748b', fontSize: '0.8rem', marginTop: 8 }}>
                Login required to apply
              </p>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}