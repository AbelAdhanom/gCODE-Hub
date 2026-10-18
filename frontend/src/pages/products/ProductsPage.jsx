import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Star } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { productsApi } from '../../services/productsApi';
import SearchBar from '../../components/common/SearchBar';

function formatPrice(product) {
  if (product.price != null) {
    const amount = Number(product.price).toLocaleString();
    return `From ${amount} ${product.currency === 'ETB' ? 'Birr' : product.currency || 'Birr'}`;
  }
  return 'Contact us';
}

function mapProduct(item) {
  const categorySlug = item.category?.slug || item.category?.name?.toLowerCase() || 'development';
  return {
    id: item.id,
    slug: item.slug,
    category: categorySlug,
    title: item.name,
    description: item.description || '',
    rawPrice: item.price,
    duration: '—',
    tags: item.tags || [],
    featured: item.isPublished,
  };
}

export default function ProductsPage() {
  const { t, i18n } = useTranslation();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        setError('');
        const response = await productsApi.getAllProducts({ limit: 100, sortBy: 'sortOrder', sortOrder: 'asc' });
        const list = Array.isArray(response?.data) ? response.data : [];
        setProducts(list.map(mapProduct));
      } catch (err) {
        console.error('Failed to fetch products:', err);
        setError('failed');
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
  }, [i18n.language]);

  const filtered = useMemo(() =>
    products.filter(p => {
      const matchSearch = !search ||
        p.title.toLowerCase().includes(search.toLowerCase()) ||
        p.description.toLowerCase().includes(search.toLowerCase());
      const matchCategory = categoryFilter === 'all' || p.category === categoryFilter;
      return matchSearch && matchCategory;
    }), [products, search, categoryFilter]);

  const categories = useMemo(() => {
    const uniqueCategories = [...new Set(products.map(p => p.category))];
    return ['all', ...uniqueCategories.sort()];
  }, [products]);

  const categoryLabels = {
    all: t('products.allCategories', 'All Categories'),
    development: t('products.cats.development', 'Development'),
    software: t('products.cats.software', 'Software'),
    electronics: t('products.cats.electronics', 'Electronics'),
  };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal mb-16">{t('products.badge', 'Our Products')}</div>
          <h1 className="page-title">{t('products.title', 'Development & Custom Solutions')}</h1>
          <p className="page-subtitle">{t('products.subtitle', 'Cutting-edge development services tailored to your unique business needs. From custom web applications to API integrations and enterprise software solutions.')}</p>
        </div>

        <div style={{ display: 'flex', gap: 16, flexWrap: 'wrap', marginBottom: 32, alignItems: 'center' }}>
          <SearchBar value={search} onChange={setSearch} placeholder={t('products.searchPlaceholder', "Search products…")} style={{ flex: 1, minWidth: 200, maxWidth: 340 }} />
          <select
            className="select"
            style={{ width: 'auto', minWidth: 160 }}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            {categories.map(cat => (
              <option key={cat} value={cat}>{categoryLabels[cat] || cat}</option>
            ))}
          </select>
          {(search || categoryFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setCategoryFilter('all'); }}>{t('products.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        {error && (
          <div style={{ padding: '12px 16px', background: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', borderRadius: 6, color: '#fca5a5', marginBottom: 24, fontSize: '0.875rem' }}>
            {t('products.errorLoading', 'Failed to load products. Please try again.')}
          </div>
        )}

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {loading ? t('products.loading', 'Loading products...') : t('products.found', { count: filtered.length, defaultValue: `${filtered.length} product${filtered.length !== 1 ? 's' : ''} found` })}
        </p>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('products.loading', 'Loading products...')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('products.noProducts', 'No products match your search.')}</p>
            <button className="btn btn-ghost mt-16" onClick={() => setSearch('')}>{t('products.clearFilters', 'Clear filters')}</button>
          </div>
        ) : (
          <div className="grid-3 stagger">
            {filtered.map(product => (
              <Link key={product.id} to={`/products/${product.slug}`} style={{ textDecoration: 'none', display: 'flex' }}>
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
                  {product.featured && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 12 }}>
                      <span className="badge badge-amber"><Star size={10} /> {t('products.featured', 'Featured')}</span>
                    </div>
                  )}
                  <span className="badge badge-sky" style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                    {categoryLabels[product.category] || (product.category.charAt(0).toUpperCase() + product.category.slice(1))}
                  </span>
                  <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', fontWeight: 700, color: 'var(--brand-primary, #030359)', marginBottom: 10, lineHeight: 1.35 }}>
                    {product.title}
                  </h3>
                  <p style={{ color: '#64748b', fontSize: '0.875rem', lineHeight: 1.7, flex: 1, marginBottom: 20 }}>
                    {product.description}
                  </p>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                    {product.tags.map(t => (
                      <span key={t} style={{
                        padding: '4px 10px',
                        background: '#f1f5f9',
                        border: '1px solid #e2e8f0',
                        borderRadius: 100,
                        fontSize: '0.74rem',
                        color: '#475569',
                        fontWeight: 500,
                        transition: 'all 0.2s ease'
                      }}>{t}</span>
                    ))}
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 18, borderTop: '1px solid #f1f5f9', marginTop: 'auto' }}>
                    <div>
                      <div style={{ fontWeight: 700, color: 'var(--brand-primary, #030359)', fontSize: '0.98rem' }}>
                        {product.rawPrice != null ? t('products.fromBirr', { amount: Number(product.rawPrice).toLocaleString(), defaultValue: `From ${Number(product.rawPrice).toLocaleString()} Birr` }) : t('products.contactUs', 'Contact us')}
                      </div>
                      {product.duration && product.duration !== '—' && (
                        <div style={{ fontSize: '0.75rem', color: '#64748b', marginTop: 2 }}>{product.duration}</div>
                      )}
                    </div>
                    <span className="card-enquire-btn">
                      {t('products.enquire', 'Enquire')} <ArrowRight size={14} strokeWidth={2.2} />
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
