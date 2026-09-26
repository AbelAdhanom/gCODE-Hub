import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  ArrowRight, Search, ChevronDown, X, Package, 
  Sparkles, Loader2, RotateCcw, Filter, Check
} from 'lucide-react';
import { productsApi } from '../../services/productsApi';
import { publicApi } from '../../services/publicApi';
import '../styles/pages-shared.css';

export default function ProductsListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('categoryId') || 'all');
  const [selectedTags, setSelectedTags] = useState(
    searchParams.get('tags') ? searchParams.get('tags').split(',').filter(Boolean) : []
  );
  const [showTagsDropdown, setShowTagsDropdown] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'sortOrder');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'asc');
  
  const tagsRef = useRef(null);

  // Close tags dropdown on outside click
  useEffect(() => {
    function handleClickOutside(e) {
      if (tagsRef.current && !tagsRef.current.contains(e.target)) {
        setShowTagsDropdown(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await publicApi.getCategories({ type: 'product' });
        if (response.data) {
          setCategories([{ id: 'all', name: 'All Products', slug: 'all' }, ...response.data]);
        }
      } catch (err) {
        console.error('Failed to fetch categories:', err);
      }
    };
    fetchCategories();
  }, []);

  // Fetch available tags
  useEffect(() => {
    const fetchTags = async () => {
      try {
        const response = await productsApi.getProductTags();
        if (response.data) {
          setAvailableTags(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch tags:', err);
      }
    };
    fetchTags();
  }, []);

  // Fetch products
  const fetchProducts = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const filters = {
        search: search || undefined,
        categoryId: selectedCategoryId !== 'all' ? selectedCategoryId : undefined,
        tags: selectedTags.length > 0 ? selectedTags : undefined,
        sortBy,
        sortOrder,
        page: pagination.page,
        limit: pagination.limit,
      };

      const cleanFilters = Object.fromEntries(
        Object.entries(filters).filter(([_, v]) => v !== undefined)
      );

      const response = await productsApi.getAllProducts(cleanFilters);

      if (response.data) {
        setProducts(response.data);
        setPagination({
          page: response.page || 1,
          limit: response.limit || 12,
          total: response.total || 0,
          totalPages: response.totalPages || 1,
        });
      }
    } catch (err) {
      console.error('Failed to fetch products:', err);
      setError('Failed to load products. Please try again.');
    } finally {
      setLoading(false);
    }
  }, [search, selectedCategoryId, selectedTags, sortBy, sortOrder, pagination.page, pagination.limit]);

  // Update URL when filters change
  useEffect(() => {
    const params = new URLSearchParams();
    if (search) params.set('search', search);
    if (selectedCategoryId && selectedCategoryId !== 'all') params.set('categoryId', selectedCategoryId);
    if (selectedTags.length > 0) params.set('tags', selectedTags.join(','));
    if (sortBy !== 'sortOrder') params.set('sortBy', sortBy);
    if (sortOrder !== 'asc') params.set('sortOrder', sortOrder);

    setSearchParams(params, { replace: true });
  }, [search, selectedCategoryId, selectedTags, sortBy, sortOrder, setSearchParams]);

  // Fetch products when filters change
  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  // Handlers
  const handleSearchChange = (value) => {
    setSearch(value);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleCategoryChange = (categoryId) => {
    setSelectedCategoryId(categoryId);
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleTagToggle = (tag) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleClearFilters = () => {
    setSearch('');
    setSelectedCategoryId('all');
    setSelectedTags([]);
    setSortBy('sortOrder');
    setSortOrder('asc');
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const activeFilterCount = (selectedCategoryId !== 'all' ? 1 : 0) + 
    selectedTags.length + 
    (search ? 1 : 0);

  const selectedCategoryName = categories.find(c => c.id === selectedCategoryId)?.name;

  return (
    <div className="pp-page">
      {/* ── Hero Section ── */}
      <section className="pp-hero">
        <div className="pp-hero__inner">
          <div className="pp-hero__badge">
            <Sparkles size={13} /> Explore Our Catalog
          </div>
          <h1 className="pp-hero__title">Products &amp; Solutions</h1>
          <p className="pp-hero__subtitle">
            Discover our comprehensive suite of digital products, developer tools, and tailored enterprise software.
          </p>
        </div>
      </section>

      <div className="pp-container">
        {/* ── Controls Bar ── */}
        <div className="pp-controls">
          <div className="pp-controls__top">
            {/* Search Input */}
            <div className="pp-search-wrap">
              <Search size={16} className="pp-search-icon" />
              <input
                className="pp-search-input"
                type="text"
                value={search}
                onChange={e => handleSearchChange(e.target.value)}
                placeholder="Search products by title or keyword…"
              />
              {search && (
                <button className="pp-search-clear" onClick={() => handleSearchChange('')}>
                  <X size={14} />
                </button>
              )}
            </div>

            {/* Sort Field */}
            <select 
              className="pp-select" 
              value={sortBy} 
              onChange={e => {
                setSortBy(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            >
              <option value="sortOrder">Default Order</option>
              <option value="name">Name</option>
              <option value="price">Price</option>
              <option value="createdAt">Newest</option>
            </select>

            {/* Sort Direction */}
            <select 
              className="pp-select" 
              value={sortOrder} 
              onChange={e => {
                setSortOrder(e.target.value);
                setPagination(prev => ({ ...prev, page: 1 }));
              }}
            >
              <option value="asc">Ascending</option>
              <option value="desc">Descending</option>
            </select>

            {/* Tags Dropdown Button */}
            {availableTags.length > 0 && (
              <div className="pp-tags-dropdown-wrap" ref={tagsRef}>
                <button
                  type="button"
                  className={`pp-tags-btn ${selectedTags.length > 0 ? 'active' : ''}`}
                  onClick={() => setShowTagsDropdown(!showTagsDropdown)}
                >
                  Tags {selectedTags.length > 0 && `(${selectedTags.length})`}
                  <ChevronDown size={14} />
                </button>

                {showTagsDropdown && (
                  <div className="pp-tags-popover">
                    {availableTags.map(tag => (
                      <label key={tag} className="pp-tag-check-row">
                        <input
                          type="checkbox"
                          checked={selectedTags.includes(tag)}
                          onChange={() => handleTagToggle(tag)}
                        />
                        <span>{tag}</span>
                      </label>
                    ))}
                  </div>
                )}
              </div>
            )}

            {activeFilterCount > 0 && (
              <button className="pp-reset-btn" onClick={handleClearFilters}>
                <RotateCcw size={12} style={{ display: 'inline', marginRight: 4 }} /> Reset filters
              </button>
            )}
          </div>

          {/* Category Filter Chips */}
          {categories.length > 1 && (
            <div className="pp-controls__filters">
              <span className="pp-filter-label">Category:</span>
              {categories.map(cat => (
                <button
                  key={cat.id}
                  className={`pp-chip ${selectedCategoryId === cat.id ? 'active' : ''}`}
                  onClick={() => handleCategoryChange(cat.id)}
                >
                  {cat.name}
                </button>
              ))}
            </div>
          )}

          {/* Active Filter Pills */}
          {activeFilterCount > 0 && (
            <div className="pp-active-filters">
              <span style={{ fontSize: '0.8rem', color: '#94a3b8', fontWeight: 600 }}>Active:</span>
              {search && (
                <span className="pp-active-pill">
                  "{search}"
                  <button onClick={() => handleSearchChange('')}><X size={10} /></button>
                </span>
              )}
              {selectedCategoryId !== 'all' && selectedCategoryName && (
                <span className="pp-active-pill">
                  Category: {selectedCategoryName}
                  <button onClick={() => handleCategoryChange('all')}><X size={10} /></button>
                </span>
              )}
              {selectedTags.map(tag => (
                <span key={tag} className="pp-active-pill">
                  {tag}
                  <button onClick={() => handleTagToggle(tag)}><X size={10} /></button>
                </span>
              ))}
              <button
                onClick={handleClearFilters}
                style={{ background: 'none', border: 'none', color: '#64748b', fontSize: '0.78rem', textDecoration: 'underline', cursor: 'pointer', marginLeft: 4 }}
              >
                Clear all
              </button>
            </div>
          )}
        </div>

        {/* Results Meta */}
        <div className="pp-results-meta">
          <span>
            Showing <strong>{products.length}</strong> product{products.length !== 1 ? 's' : ''}
            {pagination.total > 0 && ` of ${pagination.total}`}
          </span>
        </div>

        {/* Error message */}
        {error && (
          <div className="pp-alert pp-alert--warning">
            <span>{error}</span>
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="pp-loading">
            <Loader2 size={34} className="pp-spinner" />
            <p>Loading products…</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && products.length === 0 && (
          <div className="pp-empty">
            <div className="pp-empty__icon"><Package size={26} /></div>
            <h3>No products found</h3>
            <p>No products match your current search or filter criteria.</p>
            <button className="pp-cta-btn" style={{ maxWidth: 180, margin: '0 auto' }} onClick={handleClearFilters}>
              Clear all filters
            </button>
          </div>
        )}

        {/* Products Grid */}
        {!loading && products.length > 0 && (
          <div className="pp-grid pp-stagger">
            {products.map((product) => (
              <Link key={product.id} to={`/products/${product.slug}`} style={{ textDecoration: 'none' }}>
                <div className="pp-card" style={{ height: '100%' }}>
                  {/* Media banner / image */}
                  {product.imageUrl ? (
                    <div className="pp-card__media">
                      <img src={product.imageUrl} alt={product.name} />
                      {product.category && (
                        <div className="pp-card__badge-overlay">
                          <span className="pp-badge pp-badge--dept" style={{ background: 'rgba(255,255,255,0.92)' }}>
                            {product.category.name}
                          </span>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="pp-card__media" style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0' }}>
                      <div className="pp-card__icon-box" style={{ margin: 0, width: 64, height: 64 }}>
                        <Package size={28} />
                      </div>
                      {product.category && (
                        <div className="pp-card__badge-overlay">
                          <span className="pp-badge pp-badge--dept">
                            {product.category.name}
                          </span>
                        </div>
                      )}
                    </div>
                  )}

                  <div className="pp-card__body">
                    {/* Title */}
                    <h3 className="pp-card__title" style={{ fontSize: '1.1rem', minHeight: '2.4em' }}>
                      {product.name}
                    </h3>

                    {/* Description */}
                    {product.description && (
                      <p className="pp-card__desc" style={{ minHeight: '3em' }}>
                        {product.description}
                      </p>
                    )}

                    {/* Tags */}
                    {product.tags && product.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
                        {product.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="pp-badge pp-badge--cat">
                            {tag}
                          </span>
                        ))}
                        {product.tags.length > 3 && (
                          <span className="pp-badge pp-badge--cat" style={{ color: '#c2410c' }}>
                            +{product.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Footer / Price & CTA */}
                    <div style={{
                      marginTop: 'auto',
                      paddingTop: 16,
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      gap: 12
                    }}>
                      <div>
                        {product.price ? (
                          <div>
                            <span style={{ fontSize: '0.72rem', color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em' }}>Price</span>
                            <div className="pp-card__price">
                              {product.currency === 'ETB' ? 'ETB' : (product.currency || 'ETB')} {product.price.toLocaleString()}
                            </div>
                          </div>
                        ) : (
                          <span style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 600 }}>Contact for Quote</span>
                        )}
                      </div>

                      <span className="pp-cta-btn" style={{ width: 'auto', padding: '9px 16px', fontSize: '0.84rem' }}>
                        View <ArrowRight size={13} />
                      </span>
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}

        {/* Pagination */}
        {!loading && pagination.totalPages > 1 && (
          <div className="pp-pagination">
            <button
              className="pp-page-btn"
              disabled={pagination.page <= 1}
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            >
              Previous
            </button>
            {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
              <button
                key={page}
                className={`pp-page-btn ${pagination.page === page ? 'active' : ''}`}
                onClick={() => setPagination(prev => ({ ...prev, page }))}
              >
                {page}
              </button>
            ))}
            <button
              className="pp-page-btn"
              disabled={pagination.page >= pagination.totalPages}
              onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
