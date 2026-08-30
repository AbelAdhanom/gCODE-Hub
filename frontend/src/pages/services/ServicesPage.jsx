import { useState, useMemo, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { publicApi } from '../../services/publicApi';
import { consultations as consultationSeed } from '../Sprint3PublicPages';
import SearchBar from '../../components/common/SearchBar';

const categories = ['all', 'training', 'consultations'];
const categoryLabels = { all: 'All Services', training: 'Training', consultations: 'Consultations' };

function mapService(item) {
  const categorySlug = (item.category?.slug || '').toLowerCase();
  return {
    id: item.id,
    slug: item.slug,
    category: categorySlug.includes('training') ? 'training' : null,
    title: item.name,
    description: item.description || '',
    price: 'Contact us',
    duration: '—',
    tags: item.tags || [],
    featured: item.isPublished,
  };
}

export default function ServicesPage() {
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
        const [serviceResponse, consultationsResponse] = await Promise.allSettled([
          servicesApi.getAllServices({ limit: 100, sortBy: 'sortOrder', sortOrder: 'asc' }),
          publicApi.getServices(),
        ]);

        if (serviceResponse.status === 'fulfilled') {
          const list = Array.isArray(serviceResponse.value?.data) ? serviceResponse.value.data : [];
          const mappedServices = list.map(mapService);
          setServices(mappedServices.filter(service => service.serviceType === 'training'));
        } else {
          console.error('Failed to fetch services:', serviceResponse.reason);
          setServices([]);
        }

        if (consultationsResponse.status === 'fulfilled' && Array.isArray(consultationsResponse.value)) {
          const mappedConsultations = consultationsResponse.value.map(item => ({
            id: item.id,
            title: item.name,
            description: item.description,
            category: item.category?.name || 'Consultancy',
            duration: item.duration || '60 minutes',
            consultant: 'gCODE Hub Advisory Team',
            featured: item.isPublished,
            itemType: 'consultation'
          }));
          const filteredConsultations = mappedConsultations.filter(item => {
            const categoryName = item.category?.name?.toLowerCase() || '';
            const categorySlug = item.category?.slug?.toLowerCase() || '';
            return categoryName.includes('consultancy') || categorySlug.includes('consultancy');
          });
          setConsultations(filteredConsultations);
        } else if (consultationsResponse.status === 'rejected') {
          console.error('Failed to fetch consultations:', consultationsResponse.reason);
          setConsultations(consultationSeed);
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
  }, []);

  const filtered = useMemo(() => {
    const term = search.trim().toLowerCase();
    const trainingItems = services
      .filter(p => activeCat === 'all' || activeCat === 'training')
      .filter(p => !term || p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term))
      .map(p => ({ ...p, itemType: 'training' }));

    const consultationItems = consultations
      .filter(p => activeCat === 'all' || activeCat === 'consultations')
      .filter(p => !term || p.title.toLowerCase().includes(term) || p.description.toLowerCase().includes(term) || String(p.category || '').toLowerCase().includes(term))
      .map(p => ({ ...p, itemType: 'consultation' }));

    return [...trainingItems, ...consultationItems];
  }, [services, consultations, activeCat, search]);

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">What We Offer</div>
          <h1 className="page-title">Services & Solutions</h1>
          <p className="page-subtitle">Practical training programmes designed to build skills, strengthen teams, and support professional growth.</p>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <div className="tab-bar">
            {categories.map(cat => (
              <button key={cat} className={`tab-btn ${activeCat === cat ? 'active' : ''}`} onClick={() => setActiveCat(cat)}>
                {categoryLabels[cat]}
              </button>
            ))}
          </div>
          <SearchBar value={search} onChange={setSearch} placeholder="Search services…" style={{ flex: 1, minWidth: 200, maxWidth: 340 }} />
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 6, color: '#fca5a5', marginBottom: 24, fontSize: '0.875rem' }}>
            {error}
          </div>
        )}

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {loading ? 'Loading...' : `${filtered.length} service${filtered.length !== 1 ? 's' : ''} found`}
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>Loading services...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>No services match your search.</p>
            <button className="btn btn-ghost mt-16" onClick={() => { setSearch(''); setActiveCat('all'); }}>Clear filters</button>
          </div>
        ) : (
          <div className="grid-3 stagger">
            {filtered.map(item => {
              const isConsultation = item.itemType === 'consultation';
              const href = isConsultation ? `/consultations/${item.id}` : `/services/${item.slug}`;
              const label = isConsultation ? 'Consultation' : 'Training';
              return (
                <Link key={`${item.itemType}-${item.id}`} to={href} style={{ textDecoration: 'none', display: 'flex' }}>
                  <div className="card" style={{ padding: '28px', width: '100%', display: 'flex', flexDirection: 'column' }}>
                    {item.featured && (
                      <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                        <span className="badge badge-amber"><Star size={10} /> Featured</span>
                      </div>
                    )}
                    <span className="badge badge-slate" style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                      {isConsultation ? (item.category || label) : label}
                    </span>
                    <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.3 }}>
                      {item.title}
                    </h3>
                    <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, flex: 1, marginBottom: 20 }}>
                      {item.description}
                    </p>
                    {isConsultation ? (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                        <span style={{ padding: '3px 10px', background: 'rgba(242,124,34,0.10)', borderRadius: 100, fontSize: '0.72rem', color: '#c65b0d', fontWeight: 600 }}>
                          {item.duration || '60 minutes'}
                        </span>
                        {item.consultant && <span style={{ padding: '3px 10px', background: 'rgba(3,3,89,0.06)', borderRadius: 100, fontSize: '0.72rem', color: '#030359', fontWeight: 500 }}>{item.consultant}</span>}
                      </div>
                    ) : (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                        {(item.tags || []).map(t => (
                          <span key={t} style={{ padding: '3px 10px', background: 'rgba(255,255,255,0.07)', borderRadius: 100, fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 500 }}>{t}</span>
                        ))}
                      </div>
                    )}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                      <div>
                        <div style={{ fontWeight: 700, color: '#a78bfa', fontSize: '0.95rem' }}>{isConsultation ? 'Expert guidance' : item.price}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{isConsultation ? `Duration: ${item.duration || '60 minutes'}` : item.duration}</div>
                      </div>
                      <span style={{ color: '#f27c22', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
                        {isConsultation ? 'View consultation' : 'Enquire'} <ArrowRight size={13} />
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
