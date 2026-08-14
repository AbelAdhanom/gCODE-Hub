import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { products } from '../../data/mockData';
import SearchBar from '../../components/common/SearchBar';

export default function ProductsPage() {
  const [search, setSearch] = useState('');

  // Filter to only show development products
  const developmentProducts = useMemo(() => 
    products.filter(p => p.category === 'development'), 
    []
  );

  const filtered = useMemo(() => 
    developmentProducts.filter(p => {
      const matchSearch = !search || p.title.toLowerCase().includes(search.toLowerCase()) || p.description.toLowerCase().includes(search.toLowerCase());
      return matchSearch;
    }), [search]
  );

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">Our Products</div>
          <h1 className="page-title">Development & Custom Solutions</h1>
          <p className="page-subtitle">Cutting-edge development services tailored to your unique business needs. From custom web applications to API integrations and enterprise software solutions.</p>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search products…" style={{ flex: 1, minWidth: 200, maxWidth: 340 }} />
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {filtered.length} product{filtered.length !== 1 ? 's' : ''} found
        </p>

        {filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>No products match your search.</p>
            <button className="btn btn-ghost mt-16" onClick={() => setSearch('')}>Clear filters</button>
          </div>
        ) : (
          <div className="grid-3 stagger">
            {filtered.map(product => (
              // ✅ Entire card is now a Link — .card:hover scale fires correctly
              <Link key={product.id} to={`/products/${product.id}`} style={{ textDecoration: 'none', display: 'flex' }}>
                <div className="card" style={{ padding: '28px', width: '100%', display: 'flex', flexDirection: 'column' }}>
                  {product.featured && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                      <span className="badge badge-amber"><Star size={10} /> Featured</span>
                    </div>
                  )}
                  <span className="badge badge-sky" style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                    Development
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.3 }}>
                    {product.title}
                  </h3>
                  <p style={{ color: '#94a3b8', fontSize: '0.875rem', lineHeight: 1.7, flex: 1, marginBottom: 20 }}>
                    {product.description}
                  </p>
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
