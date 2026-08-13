import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, Link, useNavigate } from 'react-router-dom';
import { ArrowRight, Star, ChevronDown, X } from 'lucide-react';
import { productsApi } from '../../services/productsApi';
import { publicApi } from '../../services/publicApi';
import SearchBar from '../../components/common/SearchBar';
import '../styles/listing.css';

export default function ProductsListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  // State
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [availableTags, setAvailableTags] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({ page: 1, limit: 12, total: 0, totalPages: 1 });

  // Filters
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategoryId, setSelectedCategoryId] = useState(searchParams.get('categoryId') || 'all');
  const [selectedTags, setSelectedTags] = useState(
    searchParams.get('tags') ? searchParams.get('tags').split(',') : []
  );
  const [showTagsDropdown, setShowTagsDropdown] = useState(false);
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'sortOrder');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'asc');

  // Fetch categories
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await publicApi.getCategories({ type: 'product' });
        if (response.data) {
          setCategories([{ id: 'all', name: 'All Categories', slug: 'all' }, ...response.data]);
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

    setSearchParams(params);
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

  const getBadgeColor = (index) => {
    const colors = ['badge-teal', 'badge-sky', 'badge-purple', 'badge-rose', 'badge-amber'];
    return colors[index % colors.length];
  };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        {/* Header */}
        <div className="page-header">
          <div className="badge badge-teal mb-16">Explore Our Catalog</div>
          <h1 className="page-title">Products & Solutions</h1>
          <p className="page-subtitle">Discover our comprehensive range of innovative products and solutions tailored to your needs.</p>
        </div>

        {/* Filters Section */}
        <div className="filters-section">
          <div className="filters-top">
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center', flex: 1 }}>
              <SearchBar 
                value={search} 
                onChange={handleSearchChange} 
                placeholder="Search products…" 
                style={{ flex: 1, minWidth: 200, maxWidth: 300 }}
              />

              {/* Sort */}
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#e2e8f0',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="sortOrder">Default</option>
                <option value="name">Name</option>
                <option value="price">Price</option>
                <option value="createdAt">Newest</option>
              </select>

              <select 
                value={sortOrder} 
                onChange={(e) => setSortOrder(e.target.value)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: '1px solid rgba(255,255,255,0.1)',
                  background: 'rgba(255,255,255,0.05)',
                  color: '#e2e8f0',
                  fontSize: '0.875rem',
                  cursor: 'pointer'
                }}
              >
                <option value="asc">Ascending</option>
                <option value="desc">Descending</option>
              </select>
            </div>

            {(search || selectedCategoryId !== 'all' || selectedTags.length > 0) && (
              <button 
                onClick={handleClearFilters}
                style={{
                  padding: '6px 12px',
                  background: 'rgba(239, 68, 68, 0.1)',
                  border: '1px solid rgba(239, 68, 68, 0.3)',
                  borderRadius: '6px',
                  color: '#ef4444',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  fontWeight: 500
                }}
              >
                Clear Filters
              </button>
            )}
          </div>

          {/* Categories */}
          <div className="tab-bar" style={{ marginTop: 16, marginBottom: 16 }}>
            {categories.map(cat => (
              <button 
                key={cat.id}
                className={`tab-btn ${selectedCategoryId === cat.id ? 'active' : ''}`} 
                onClick={() => handleCategoryChange(cat.id)}
              >
                {cat.name}
              </button>
            ))}
          </div>

          {/* Tags Filter */}
          {availableTags.length > 0 && (
            <div style={{ position: 'relative', marginTop: 16 }}>
              <button
                onClick={() => setShowTagsDropdown(!showTagsDropdown)}
                style={{
                  padding: '8px 12px',
                  borderRadius: '6px',
                  border: `1px solid ${selectedTags.length > 0 ? 'rgba(168, 85, 247, 0.3)' : 'rgba(255,255,255,0.1)'}`,
                  background: selectedTags.length > 0 ? 'rgba(168, 85, 247, 0.1)' : 'rgba(255,255,255,0.05)',
                  color: selectedTags.length > 0 ? '#d8b4fe' : '#e2e8f0',
                  fontSize: '0.875rem',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                Tags {selectedTags.length > 0 && <span style={{ background: '#a855f7', padding: '1px 6px', borderRadius: '3px', fontSize: '0.75rem' }}>{selectedTags.length}</span>}
                <ChevronDown size={14} />
              </button>

              {showTagsDropdown && (
                <div style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: '8px',
                  background: 'rgba(15, 23, 42, 0.95)',
                  border: '1px solid rgba(255,255,255,0.1)',
                  borderRadius: '8px',
                  padding: '12px',
                  zIndex: 10,
                  minWidth: '250px',
                  maxHeight: '300px',
                  overflowY: 'auto',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}>
                  {availableTags.map(tag => (
                    <label key={tag} style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '8px',
                      padding: '8px',
                      cursor: 'pointer',
                      borderRadius: '4px',
                      transition: 'background 0.2s'
                    }}>
                      <input
                        type="checkbox"
                        checked={selectedTags.includes(tag)}
                        onChange={() => handleTagToggle(tag)}
                        style={{ cursor: 'pointer' }}
                      />
                      <span style={{ color: '#e2e8f0', fontSize: '0.875rem' }}>{tag}</span>
                    </label>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Selected Tags Display */}
        {selectedTags.length > 0 && (
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 20 }}>
            {selectedTags.map(tag => (
              <div key={tag} style={{
                padding: '6px 12px',
                background: 'rgba(168, 85, 247, 0.2)',
                border: '1px solid rgba(168, 85, 247, 0.3)',
                borderRadius: '20px',
                color: '#d8b4fe',
                fontSize: '0.875rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}>
                {tag}
                <button onClick={() => handleTagToggle(tag)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, display: 'flex' }}>
                  <X size={14} />
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Results Info */}
        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 24 }}>
          {loading ? 'Loading...' : `${products.length} product${products.length !== 1 ? 's' : ''} found`}
          {pagination.total > 0 && ` (${pagination.total} total)`}
        </p>

        {/* Error Message */}
        {error && (
          <div style={{
            padding: '12px 16px',
            background: 'rgba(239, 68, 68, 0.1)',
            border: '1px solid rgba(239, 68, 68, 0.3)',
            borderRadius: '6px',
            color: '#fca5a5',
            marginBottom: 24,
            fontSize: '0.875rem'
          }}>
            {error}
          </div>
        )}

        {/* Products Grid */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>Loading products...</p>
          </div>
        ) : products.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>No products match your search.</p>
            <button 
              className="btn btn-ghost mt-16" 
              onClick={handleClearFilters}
            >
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div className="grid-3 stagger">
              {products.map((product, index) => (
                <Link key={product.id} to={`/products/${product.slug}`} style={{ textDecoration: 'none', display: 'flex' }}>
                  <div className="card" style={{ padding: '28px', width: '100%', display: 'flex', flexDirection: 'column' }}>
                    {product.imageUrl && (
                      <div style={{
                        width: '100%',
                        height: '180px',
                        background: 'linear-gradient(135deg, rgba(168,85,247,0.1), rgba(59,130,246,0.1))',
                        borderRadius: '8px',
                        marginBottom: '16px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        overflow: 'hidden'
                      }}>
                        <img 
                          src={product.imageUrl} 
                          alt={product.name}
                          style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        />
                      </div>
                    )}

                    {product.category && (
                      <span className={`badge ${getBadgeColor(index)}`} style={{ marginBottom: 14, alignSelf: 'flex-start' }}>
                        {product.category.name}
                      </span>
                    )}

                    <h3 style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: '1.1rem',
                      color: 'var(--purple-300)',
                      marginBottom: 10,
                      lineHeight: 1.3
                    }}>
                      {product.name}
                    </h3>

                    {product.description && (
                      <p style={{
                        color: '#94a3b8',
                        fontSize: '0.875rem',
                        lineHeight: 1.7,
                        flex: 1,
                        marginBottom: 20
                      }}>
                        {product.description}
                      </p>
                    )}

                    {product.tags && product.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginBottom: 20 }}>
                        {product.tags.slice(0, 3).map(tag => (
                          <span key={tag} style={{
                            padding: '3px 10px',
                            background: 'rgba(255,255,255,0.07)',
                            borderRadius: 100,
                            fontSize: '0.72rem',
                            color: '#cbd5e1',
                            fontWeight: 500,
                          }}>
                            {tag}
                          </span>
                        ))}
                        {product.tags.length > 3 && (
                          <span style={{
                            padding: '3px 10px',
                            color: '#a78bfa',
                            fontSize: '0.72rem',
                            fontWeight: 500,
                          }}>
                            +{product.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {(product.price || product.currency) && (
                      <div style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        paddingTop: 16,
                        borderTop: '1px solid rgba(255,255,255,0.08)',
                        marginTop: 'auto'
                      }}>
                        {product.price && (
                          <div>
                            <div style={{ fontWeight: 700, color: '#a78bfa', fontSize: '0.95rem' }}>
                              {product.currency === 'ETB' ? '₦' : product.currency} {product.price.toLocaleString()}
                            </div>
                          </div>
                        )}
                        <span style={{
                          color: '#8b5cf6',
                          display: 'flex',
                          alignItems: 'center',
                          gap: 4,
                          fontSize: '0.82rem',
                          fontWeight: 600
                        }}>
                          View <ArrowRight size={13} />
                        </span>
                      </div>
                    )}
                  </div>
                </Link>
              ))}
            </div>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                gap: '8px',
                marginTop: '40px',
                paddingTop: '24px',
                borderTop: '1px solid rgba(255,255,255,0.08)'
              }}>
                {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
                  <button
                    key={page}
                    onClick={() => setPagination(prev => ({ ...prev, page }))}
                    style={{
                      padding: '8px 12px',
                      borderRadius: '6px',
                      border: `1px solid ${pagination.page === page ? 'rgba(168,85,247,0.5)' : 'rgba(255,255,255,0.1)'}`,
                      background: pagination.page === page ? 'rgba(168,85,247,0.2)' : 'rgba(255,255,255,0.05)',
                      color: pagination.page === page ? '#d8b4fe' : '#e2e8f0',
                      cursor: 'pointer',
                      fontWeight: pagination.page === page ? '600' : '400',
                      fontSize: '0.875rem'
                    }}
                  >
                    {page}
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
