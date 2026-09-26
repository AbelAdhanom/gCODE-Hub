import { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  ArrowRight, Search, ChevronDown, X, Briefcase, 
  Sparkles, Loader2, RotateCcw, GraduationCap
} from 'lucide-react';
import { servicesApi } from '../../services/servicesApi';
import { publicApi } from '../../services/publicApi';
import '../styles/pages-shared.css';

export default function ServicesListingPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  // State
  const [services, setServices] = useState([]);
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
        const response = await publicApi.getCategories({ type: 'service' });
        if (response.data) {
          const trainingCategories = response.data.filter(category =>
            String(category.slug || '').toLowerCase().includes('training')
          );
          setCategories([{ id: 'all', name: 'All Services', slug: 'all' }, ...trainingCategories]);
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
        const response = await servicesApi.getServiceTags();
        if (response.data) {
          setAvailableTags(response.data);
        }
      } catch (err) {
        console.error('Failed to fetch tags:', err);
      }
    };
    fetchTags();
  }, []);

  // Fetch services
  const fetchServices = useCallback(async () => {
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

      const response = await servicesApi.getAllServices(cleanFilters);

      if (response.data) {
        // Consultancy is handled by the dedicated Consultations area.
        const trainingOnly = response.data.filter(service =>
          String(service.category?.slug || '').toLowerCase().includes('training')
        );
        setServices(trainingOnly);
        setPagination({
          page: response.page || 1,
          limit: response.limit || 12,
          total: response.total || 0,
          totalPages: response.totalPages || 1,
        });
      }
    } catch (err) {
      console.error('Failed to fetch services:', err);
      setError('Failed to load services. Please try again.');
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

  // Fetch services when filters change
  useEffect(() => {
    fetchServices();
  }, [fetchServices]);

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
            <Sparkles size={13} /> Our Services &amp; Training
          </div>
          <h1 className="pp-hero__title">Professional Services</h1>
          <p className="pp-hero__subtitle">
            Explore our specialized technical programs, corporate training, and technology services designed to elevate skills and businesses.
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
                placeholder="Search services and training programs…"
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
            Showing <strong>{services.length}</strong> service{services.length !== 1 ? 's' : ''}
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
            <p>Loading services…</p>
          </div>
        )}

        {/* Empty State */}
        {!loading && services.length === 0 && (
          <div className="pp-empty">
            <div className="pp-empty__icon"><GraduationCap size={26} /></div>
            <h3>No services found</h3>
            <p>No services match your current search or filter criteria.</p>
            <button className="pp-cta-btn" style={{ maxWidth: 180, margin: '0 auto' }} onClick={handleClearFilters}>
              Clear all filters
            </button>
          </div>
        )}

        {/* Services Grid */}
        {!loading && services.length > 0 && (
          <div className="pp-grid pp-stagger">
            {services.map((service) => (
              <Link key={service.id} to={`/services/${service.slug}`} style={{ textDecoration: 'none' }}>
                <div className="pp-card" style={{ height: '100%' }}>
                  <div className="pp-card__body">
                    {/* Header: Icon & Category */}
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                      <div className="pp-card__icon-box" style={{ margin: 0 }}>
                        {service.iconUrl ? (
                          <img src={service.iconUrl} alt={service.name} />
                        ) : (
                          <GraduationCap size={24} />
                        )}
                      </div>
                      {service.category && (
                        <span className="pp-badge pp-badge--dept">
                          {service.category.name}
                        </span>
                      )}
                    </div>

                    {/* Title */}
                    <h3 className="pp-card__title" style={{ fontSize: '1.1rem', minHeight: '2.4em' }}>
                      {service.name}
                    </h3>

                    {/* Description */}
                    {service.description && (
                      <p className="pp-card__desc" style={{ minHeight: '3.6em' }}>
                        {service.description}
                      </p>
                    )}

                    {/* Tags */}
                    {service.tags && service.tags.length > 0 && (
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 5, marginBottom: 16 }}>
                        {service.tags.slice(0, 3).map(tag => (
                          <span key={tag} className="pp-badge pp-badge--cat">
                            {tag}
                          </span>
                        ))}
                        {service.tags.length > 3 && (
                          <span className="pp-badge pp-badge--cat" style={{ color: '#c2410c' }}>
                            +{service.tags.length - 3}
                          </span>
                        )}
                      </div>
                    )}

                    {/* Footer / CTA */}
                    <div style={{
                      marginTop: 'auto',
                      paddingTop: 16,
                      borderTop: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'flex-end'
                    }}>
                      <span className="pp-cta-btn" style={{ width: 'auto', padding: '9px 18px', fontSize: '0.84rem' }}>
                        Learn More <ArrowRight size={13} />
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
