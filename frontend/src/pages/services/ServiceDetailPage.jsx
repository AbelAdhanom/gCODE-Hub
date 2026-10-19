import { useEffect, useState } from 'react';
import { Link, Navigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft } from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import MediaViewer from '../../components/common/MediaViewer';

function isTrainingService(item) {
  const categorySlug = String(item?.category?.slug || '').toLowerCase();
  const categoryName = String(item?.category?.name || '').toLowerCase();
  const itemName = String(item?.name || '').toLowerCase();
  
  return categorySlug.includes('training') || 
         categoryName.includes('training') ||
         itemName.includes('training') ||
         itemName.includes('tran'); // Handle "sport-traning" typo
}

function isConsultancyService(item) {
  const categorySlug = String(item?.category?.slug || '').toLowerCase();
  const categoryName = String(item?.category?.name || '').toLowerCase();
  const itemName = String(item?.name || '').toLowerCase();
  
  return categorySlug.includes('consultancy') || 
         categorySlug.includes('consultation') ||
         categoryName.includes('consultancy') || 
         categoryName.includes('consultation') ||
         itemName.includes('consultancy') ||
         itemName.includes('consultation');
}

export default function ServiceDetailPage() {
  const { t } = useTranslation();
  const params = useParams();
  const slug = params.slug || params.id;
  const [service, setService] = useState(null);
  const [loading, setLoading] = useState(true);
  const [redirect, setRedirect] = useState(null);

  useEffect(() => {
    let active = true;

    const loadService = async () => {
      try {
        setLoading(true);
        const response = await servicesApi.getServiceBySlug(slug);
        const item = response?.data?.data || response?.data;

        if (!active) return;

        if (item) {
          // Service found - determine type and redirect to apply page
          if (isConsultancyService(item)) {
            setRedirect(`/services/${slug}/consultancy-apply`);
          } else if (isTrainingService(item)) {
            setRedirect(`/services/${slug}/apply`);
          } else {
            // Default to training apply page
            setRedirect(`/services/${slug}/apply`);
          }
        } else {
          // No data returned
          setRedirect('/services');
        }
      } catch (error) {
        console.error('Failed to load service:', error);
        if (active) {
          setRedirect('/services');
        }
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
          <p>{t('serviceDetail.loading')}</p>
        </div>
      </div>
    );
  }

  if (redirect) return <Navigate to={redirect} replace />;

  if (!service) return <Navigate to="/services" replace />;

  // Render training service detail (the original component)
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
              {/* Media Section: Video & Image */}
              {(service.imageUrl || service.videoUrl) && (
                <div style={{ marginBottom: 24 }}>
                  <MediaViewer
                    imageUrl={service.imageUrl || service.iconUrl}
                    videoUrl={service.videoUrl}
                    title={service.name}
                    aspectRatio="16 / 9"
                    borderRadius="12px"
                  />
                </div>
              )}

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
                  <div style={{ width: 17, height: 17, borderRadius: '50%', background: '#f27c22', display: 'grid', placeItems: 'center', marginTop: 3, flexShrink: 0 }}>
                    <span style={{ color: 'white', fontSize: '10px', fontWeight: 'bold' }}>✓</span>
                  </div>
                  <span style={{ color: '#475569', lineHeight: 1.6 }}>{item}</span>
                </div>
              ))}

              {Array.isArray(service.tags) && service.tags.length > 0 && (
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 22 }}>
                  {service.tags.map(tag => (
                    <span key={tag} style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '6px 12px', borderRadius: 999, background: '#fff7ed', color: '#c65b0d', border: '1px solid rgba(242,124,34,.25)', fontSize: '.8rem', fontWeight: 700 }}>
                      {tag}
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
                  <strong style={{ color: '#030359' }}>{service.duration || 'Contact us'}</strong>
                </div>
                {service.price && (
                  <div>
                    <span style={{ display: 'block', fontSize: '.78rem', color: '#64748b', marginBottom: 5 }}>Price</span>
                    <strong style={{ color: '#030359' }}>{service.currency} {Number(service.price).toLocaleString()}</strong>
                  </div>
                )}
              </div>
              <Link
                to={`/services/${service.slug}/apply`}
                className="btn btn-primary"
                style={{ display: 'block', textAlign: 'center', textDecoration: 'none', marginTop: 24 }}
              >
                Apply for Training
              </Link>
            </aside>
          </div>
        </div>
      </div>
    </div>
  );
}
