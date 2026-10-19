import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Star, Play, Video as VideoIcon } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { servicesApi } from '../../services/servicesApi';
import { publicApi } from '../../services/publicApi';
import { consultations as consultationSeed } from '../Sprint3PublicPages';
import SearchBar from '../../components/common/SearchBar';

const categories = ['all', 'training', 'consultations'];
const categoryLabels = { all: 'All Services', training: 'Training', consultations: 'Consultations' };

function mapService(item) {
  const categorySlug = (item.category?.slug || '').toLowerCase();
  const categoryName = (item.category?.name || '').toLowerCase();
  
  // More precise category detection
  let category = null;
  if (categorySlug.includes('training') || categoryName.includes('training')) {
    category = 'training';
  } else if (categorySlug.includes('consultancy') || categorySlug.includes('consultation') || 
             categoryName.includes('consultancy') || categoryName.includes('consultation')) {
    category = 'consultations';
  }
  
  return {
    id: item.id,
    slug: item.slug,
    category: category,
    title: item.name,
    description: item.description || '',
    price: 'Contact us',
    duration: '—',
    tags: item.tags || [],
    featured: item.isPublished,
    imageUrl: item.imageUrl || item.iconUrl || '',
    videoUrl: item.videoUrl || '',
  };
}

export default function ServicesPage() {
  const { t, i18n } = useTranslation();
  const [searchParams] = useSearchParams();
  const [activeCat, setActiveCat] = useState(() => {
    const cat = searchParams.get('cat');
    return categories.includes(cat) ? cat : 'all';
  });
  const [search, setSearch] = useState('');
  const [services, setServices] = useState([]);
  const [consultations, setConsultations] = useState(consultationSeed);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const cat = searchParams.get('cat');
    setActiveCat(categories.includes(cat) ? cat : 'all');
  }, [searchParams]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        setLoading(true);
        setError('');
        const serviceResponse = await servicesApi.getAllServices({ limit: 100, sortBy: 'sortOrder', sortOrder: 'asc' });

        if (serviceResponse) {
          const list = Array.isArray(serviceResponse?.data) ? serviceResponse.data : [];
          const mappedServices = list.map(mapService);
          
          // Split into training and consultations based on category
          const trainingServices = mappedServices.filter(s => s.category === 'training');
          const consultationServices = mappedServices.filter(s => s.category === 'consultations');
          
          setServices(trainingServices);
          setConsultations(consultationServices.map(s => ({
            ...s,
            itemType: 'consultation',
            duration: s.duration || '60 minutes',
            consultant: 'gCODE Hub Advisory Team'
          })));
        } else {
          console.error('Failed to fetch services');
          setServices([]);
          setConsultations([]);
        }
      } catch (err) {
        console.error('Failed to fetch services:', err);
        setError('Failed to load services. Please try again.');
        setServices([]);
        setConsultations(consultationSeed);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [i18n.language]);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    
    // Only show items that truly belong to the selected category
    const trainingItems = services
      .filter(p => p.category === 'training') // Strict category check
      .filter(p => activeCat === 'all' || activeCat === 'training')
      .filter(p => !term || p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
      .map(p => ({ ...p, itemType: 'training' }));

    const consultationItems = consultations
      .filter(p => p.category === 'consultations') // Strict category check
      .filter(p => activeCat === 'all' || activeCat === 'consultations')
      .filter(p => !term || p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term) || String(p.category || '').toLowerCase().includes(term))
      .map(p => ({ ...p, itemType: 'consultation' }));

    return [...trainingItems, ...consultationItems];
  }, [services, consultations, activeCat, search]);

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">{t('services.badge', 'What We Offer')}</div>
          <h1 className="page-title">{t('services.title', 'Services & Solutions')}</h1>
          <p className="page-subtitle">{t('services.subtitle', 'Practical training programmes designed to build skills, strengthen teams, and support professional growth.')}</p>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <div className="tab-bar">
            {categories.map(cat => (
              <button key={cat} className={`tab-btn ${activeCat === cat ? 'active' : ''}`} onClick={() => setActiveCat(cat)}>
                {t(`services.categories.${cat}`, cat === 'all' ? 'All Services' : cat === 'training' ? 'Training' : 'Consultations')}
              </button>
            ))}
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder={t('services.searchPlaceholder', 'Search services…')} style={{ flex: 1, minWidth: 200, maxWidth: 340 }} />
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 6, color: '#fca5a5', marginBottom: 24, fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {loading ? t('services.loadingCount', 'Loading...') : t('services.found', { count: filtered.length, defaultValue: `${filtered.length} services found` })}
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('services.loadingMessage', 'Loading services...')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('services.emptyMessage', 'No services match your search.')}</p>
            <button className="btn btn-ghost mt-16" onClick={() => { setSearch(''); setActiveCat('all'); }}>{t('services.clearFilters', 'Clear filters')}</button>
          </div>
        ) : (
          <div className="grid-3 stagger">
            {filtered.map(item => {
              const isConsultation = item.itemType === 'consultation';
              const href = isConsultation ? `/services/${item.slug}/consultancy-apply` : `/services/${item.slug}/apply`;
              const label = isConsultation ? 'Consultancy' : 'Training';
              return (
                <Link key={`${item.itemType}-${item.id}`} to={href} style={{ textDecoration: 'none', display: 'flex' }}>
                  <div className="card" style={{ 
                    padding: '28px', 
                    width: '100%', 
                    display: 'flex', 
                    flexDirection: 'column',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    cursor: 'pointer',
                    borderRadius: '16px',
                    background: '#ffffff',
                    border: '1px solid #e2e8f0',
                    boxShadow: '0 4px 16px rgba(3, 3, 89, 0.06)'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.transform = 'translateY(-6px)';
                    e.currentTarget.style.boxShadow = '0 16px 32px rgba(3, 3, 89, 0.12)';
                    e.currentTarget.style.borderColor = 'rgba(242, 124, 34, 0.35)';
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.transform = 'translateY(0)';
                    e.currentTarget.style.boxShadow = '0 4px 16px rgba(3, 3, 89, 0.06)';
                    e.currentTarget.style.borderColor = '#e2e8f0';
                  }}>
                    {/* Service Media (Image or Video) */}
                    {(item.imageUrl || item.videoUrl) && (
                      <div style={{ 
                        position: 'relative',
                        width: '100%', 
                        height: '180px', 
                        marginBottom: 16, 
                        borderRadius: '10px', 
                        overflow: 'hidden',
                        background: '#090d16'
                      }}>
                        {item.imageUrl ? (
                          <img 
                            src={item.imageUrl} 
                            alt={item.title}
                            style={{ 
                              width: '100%', 
                              height: '100%', 
                              objectFit: 'cover',
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        ) : (
                          <div style={{
                            width: '100%',
                            height: '100%',
                            display: 'flex',
                            flexDirection: 'column',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: 8,
                            background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 100%)',
                            color: '#ffffff'
                          }}>
                            <VideoIcon size={36} style={{ color: '#ff8a00' }} />
                            <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'rgba(255,255,255,0.8)' }}>Service Video Demo</span>
                          </div>
                        )}

                        {item.videoUrl && (
                          <div style={{
                            position: 'absolute',
                            bottom: 10,
                            right: 10,
                            background: 'rgba(15, 23, 42, 0.85)',
                            backdropFilter: 'blur(6px)',
                            color: '#ffffff',
                            padding: '4px 10px',
                            borderRadius: '100px',
                            fontSize: '0.74rem',
                            fontWeight: 700,
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            border: '1px solid rgba(255, 255, 255, 0.25)',
                            boxShadow: '0 4px 12px rgba(0,0,0,0.3)'
                          }}>
                            <Play size={12} fill="#ff8a00" color="#ff8a00" /> Video Included
                          </div>
                        )}
                      </div>
                    )}
                    
                    {item.featured && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                        <span className="badge badge-amber"><Star size={10} /> {t('services.featured', 'Featured')}</span>
                      </div>
                    )}
                    <span className="badge badge-slate" style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                      {isConsultation && item.category ? item.category : t(`services.labels.${label}`, label)}
                    </span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--brand-primary, #030359)', marginBottom: 10, lineHeight: 1.35 }}>
                      {item.title}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.7, flex: 1, marginBottom: 20 }}>
                      {item.description}
                    </p>
                    {isConsultation ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                        <span style={{ padding: '4px 10px', background: 'rgba(242,124,34,0.10)', borderRadius: 100, fontSize: '0.74rem', color: '#c65b0d', fontWeight: 600 }}>
                          {item.duration || '60 minutes'}
                        </span>
                        {item.consultant && <span style={{ padding: '4px 10px', background: 'rgba(3,3,89,0.06)', borderRadius: 100, fontSize: '0.74rem', color: '#030359', fontWeight: 500 }}>{item.consultant}</span>}
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                        {(item.tags || []).map(t => (
                          <span key={t} style={{ padding: '4px 10px', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: 100, fontSize: '0.74rem', color: '#475569', fontWeight: 500 }}>{t}</span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 18, borderTop: '1px solid #f1f5f9', marginTop: 'auto' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: 'var(--brand-primary, #030359)', fontSize: '0.98rem' }}>{isConsultation ? t('services.expertGuidance', 'Expert guidance') : item.price}</div>
                        {item.duration && item.duration !== '—' && (
                          <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>
                            {isConsultation ? t('services.duration', { duration: item.duration || '60 minutes', defaultValue: `Duration: ${item.duration || '60 minutes'}` }) : item.duration}
                          </div>
                        )}
                      </div>
                      <span className="card-enquire-btn">
                        {isConsultation ? t('services.viewConsultancy', 'View consultancy') : t('services.enquire', 'Enquire')} <ArrowRight size={14} strokeWidth={2.2} />
                      </span>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
