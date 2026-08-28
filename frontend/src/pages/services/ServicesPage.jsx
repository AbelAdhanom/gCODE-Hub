import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import SearchBar from '../../components/common/SearchBar';

const categories = ['all', 'consultancy', 'training'];
const categoryLabels = { all: 'All Services', consultancy: 'Consultancy', training: 'Training' };

function mapService(item) {
  const categorySlug = (item.category?.slug || 'consultancy').toLowerCase();
  return {
    id: item.id,
    slug: item.slug,
    category: categorySlug.includes('training') ? 'training' : 'consultancy',
    title: item.name,
    description: item.description || '',
    price: item.price ? `${item.price} ${item.currency || 'ETB'}` : 'Contact us',
    duration: item.duration || '60 minutes',
    targetAudience: item.targetAudience || '',
    tags: item.tags || [],
    featured: item.isPublished,
  };
}

export default function ServicesPage() {
  const [activeCat, setActiveCat] = useState('all');
  const [search, setSearch] = useState('');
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
        setServices(list.map(mapService));
      } catch (err) {
        console.error('Failed to fetch services:', err);
        setError('Failed to load services. Please try again.');
        setServices([]);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, []);

  const filtered = useMemo(() => services.filter(p => {
    const matchCat = activeCat === 'all' || p.category === activeCat;
    const matchSearch = !search ||
      p.title.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  }), [services, activeCat, search]);

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">What We Offer</div>
          <h1 className="page-title">Services & Solutions</h1>
          <p className="page-subtitle">From digital strategy to corporate training — comprehensive services to support your business growth and transformation.</p>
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
            {filtered.map(product => (
              <Link key={product.id} to={`/services/${product.slug}`} style={{ textDecoration: 'none', display: 'flex' }}>
                <div className="card" style={{ padding: '28px', width: '100%', display: 'flex', flexDirection: 'column' }}>
                  {product.featured && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                      <span className="badge badge-amber"><Star size={10} /> Featured</span>
                    </div>
                  )}
                  <span className={`badge ${product.category === 'consultancy' ? 'badge-teal' : 'badge-slate'}`}
                    style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                    {categoryLabels[product.category]}
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.3 }}>
                    {product.title}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, flex: 1, marginBottom: 20 }}>
                    {product.description}
                  </p>
                  {product.targetAudience && (
                    <div style={{ fontSize: '0.8rem', color: '#64748b', marginBottom: 8 }}>
                      <span style={{ fontWeight: 500 }}>For:</span> {product.targetAudience}
                    </div>
                  )}
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {product.tags.map(t => (
                      <span key={t} style={{
                        padding: '3px 10px', background: 'rgba(255,255,255,0.07)', borderRadius: 100,
                        fontSize: '0.72rem', color: '#cbd5e1', fontWeight: 500,
                      }}>{t}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: '#a78bfa', fontSize: '0.95rem' }}>{product.price}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{product.duration}</div>
                    </div>
                    <span style={{ color: '#8b5cf6', display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.82rem', fontWeight: 600 }}>
                      Enquire <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
