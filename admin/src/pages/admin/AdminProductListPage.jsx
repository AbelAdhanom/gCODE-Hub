import { useState, useMemo, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Edit2, Trash2, Plus, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkImportModal from '../../components/admin/BulkImportModal';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';
import { bulkImportService } from '../../services/bulkImportService';
import { useTranslation } from 'react-i18next';

const ITEMS_PER_PAGE = 3;

const typeLabels = {
  product: 'Product',
  service: 'Service',
};

const serviceTypeLabels = {
  consultancy: 'Consultancy',
  training: 'Training',
};

function mapProduct(item) {
  return {
    id: item.id,
    title: item.name || item.title || '',
    description: item.description || '',
    price: item.price != null ? `${Number(item.price).toLocaleString()} ${item.currency || 'ETB'}` : '—',
    duration: item.duration || '—',
    category: item.category?.name || 'Uncategorized',
    tags: Array.isArray(item.tags) ? item.tags.join(', ') : (item.tags || ''),
    featured: item.featured ?? item.isPublished ?? false,
    status: item.isArchived ? 'archived' : 'active',
    type: 'product',
  };
}

function extractList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

function mapService(item) {
  const categorySlug = (item.category?.slug || item.category?.name || '').toLowerCase();
  return {
    id: item.id,
    title: item.name || item.title || '',
    description: item.description || '',
    price: item.price != null ? `${Number(item.price).toLocaleString()} ${item.currency || 'ETB'}` : '—',
    duration: item.duration || '—',
    category: item.category?.name || 'Uncategorized',
    serviceType: categorySlug.includes('training') ? 'training' : 'consultancy',
    tags: Array.isArray(item.tags) ? item.tags.join(', ') : (item.tags || ''),
    featured: item.featured ?? item.isPublished ?? false,
    status: item.isArchived ? 'archived' : 'active',
    type: 'service',
  };
}

export default function AdminProductListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImportProducts, setShowBulkImportProducts] = useState(false);
  const [showBulkImportServices, setShowBulkImportServices] = useState(false);

  // Fetch items from API
  useEffect(() => {
    fetchItems();
  }, []);

  const fetchItems = async () => {
    try {
      setLoading(true);
      setError('');

      const [productsResult, servicesResult] = await Promise.allSettled([
        productsApi.getAll({ limit: 100 }),
        servicesApi.getAll({ limit: 100 }),
      ]);

      const products = productsResult.status === 'fulfilled'
        ? extractList(productsResult.value).map(mapProduct)
        : [];
      const services = servicesResult.status === 'fulfilled'
        ? extractList(servicesResult.value).map(mapService)
        : [];

      setItems([...products, ...services]);

      const failures = [
        productsResult.status === 'rejected' && `products (${productsResult.reason.message})`,
        servicesResult.status === 'rejected' && `services (${servicesResult.reason.message})`,
      ].filter(Boolean);

      if (failures.length) {
        setError(`Could not load ${failures.join(' and ')}. ${products.length || services.length ? 'Available items are still shown below.' : 'Please sign out and sign in again, then retry.'}`);
        console.error('Error fetching catalog items:', { productsResult, servicesResult });
      }
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => items.filter(item => {
    const matchSearch = !search ||
      item.title.toLowerCase().includes(search.toLowerCase());
    const matchType = typeFilter === 'all' || item.type === typeFilter;
    const matchServiceType = typeFilter !== 'service' || serviceTypeFilter === 'all' || item.serviceType === serviceTypeFilter;
    const matchStatus = statusFilter === 'all' || item.status === statusFilter;
    const matchCategory = categoryFilter === 'all' || item.category === categoryFilter;
    return matchSearch && matchType && matchServiceType && matchStatus && matchCategory;
  }), [items, search, typeFilter, serviceTypeFilter, statusFilter, categoryFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedItems = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, typeFilter, serviceTypeFilter, statusFilter, categoryFilter]);

  const handleDelete = async (id, type) => {
    if (window.confirm('Are you sure you want to delete this item?')) {
      try {
        if (type === 'product') {
          await productsApi.delete(id);
        } else {
          await servicesApi.delete(id);
        }
        setItems(items.filter(item => item.id !== id));
      } catch (err) {
        setError(`Failed to delete ${type}. Please try again.`);
        console.error('Error deleting item:', err);
      }
    }
  };

  const clearAll = () => {
    setSearch('');
    setTypeFilter('all');
    setServiceTypeFilter('all');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const handleBulkImportProducts = async (file, preview) => {
    try {
      const result = await bulkImportService.importProducts(file, preview);
      fetchItems();
      return result;
    } catch (err) {
      throw err;
    }
  };

  const handleBulkImportServices = async (file, preview) => {
    try {
      const result = await bulkImportService.importServices(file, preview);
      fetchItems();
      return result;
    } catch (err) {
      throw err;
    }
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.products.management', 'MANAGEMENT'), className: 'badge-orange' }}
          title={t('admin.products.title', 'Products & Services Management')}
          subtitle={t('admin.products.subtitle', 'Manage all products and service offerings')}
        >
          <Link to="/products-services/create" className="btn btn-primary btn-sm">
            <Plus size={14} /> {t('admin.products.addNew', 'Add New')}
          </Link>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImportProducts(true)}>
            📤 {t('admin.products.bulkImportProducts', 'Bulk Import Products')}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImportServices(true)}>
            📤 {t('admin.products.bulkImportServices', 'Bulk Import Services')}
          </button>
          <Link to="/" className="btn btn-ghost btn-sm">← {t('admin.products.backToDashboard', 'Dashboard')}</Link>
        </PageHeader>

        {/* Error Alert */}
        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="admin-course-filters" style={{ 
          marginBottom: 20,
          padding: '16px 20px',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center'
        }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('admin.products.searchPlaceholder', 'Search products or services…')}
            style={{ maxWidth: 280 }}
          />
          
          {/* Tab-style Type Filter */}
          <div className="tab-bar">
            {[
              { key: 'all', label: t('admin.products.tabs.all', 'All') },
              { key: 'product', label: t('admin.products.tabs.products', 'Products') },
              { key: 'service', label: t('admin.products.tabs.services', 'Services') },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`tab-btn ${typeFilter === key ? 'active' : ''}`}
                onClick={() => {
                  setTypeFilter(key);
                  setServiceTypeFilter('all');
                }}
              >
                {label}
                <span style={{
                  marginLeft: 5,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: typeFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                }}>
                  {key === 'all' ? items.length : items.filter(item => item.type === key).length}
                </span>
              </button>
            ))}
          </div>

          {/* Tab-style Service Type Filter (only shown when Service is selected) */}
          {typeFilter === 'service' && (
            <div className="tab-bar">
              {[
                { key: 'all', label: t('admin.products.tabs.all', 'All') },
                { key: 'consultancy', label: t('admin.products.tabs.consultancy', 'Consultancy') },
                { key: 'training', label: t('admin.products.tabs.training', 'Training') },
              ].map(({ key, label }) => (
                <button
                  key={key}
                  className={`tab-btn ${serviceTypeFilter === key ? 'active' : ''}`}
                  onClick={() => setServiceTypeFilter(key)}
                >
                  {label}
                  <span style={{
                    marginLeft: 5,
                    fontSize: '0.7rem',
                    fontWeight: 700,
                    color: serviceTypeFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                  }}>
                    {key === 'all' 
                      ? items.filter(item => item.type === 'service').length 
                      : items.filter(item => item.type === 'service' && item.serviceType === key).length}
                  </span>
                </button>
              ))}
            </div>
          )}

          <select
            className="select"
            style={{ 
              width: 'auto', 
              minWidth: 200,
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: 'white',
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">{t('admin.products.filters.allStatus', 'All Status')}</option>
            <option value="active">{t('admin.products.filters.active', 'Active')}</option>
            <option value="archived">{t('admin.products.filters.archived', 'Archived')}</option>
          </select>
          <select 
            className="select" 
            style={{ 
              width: 'auto', 
              minWidth: 200,
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: 'white',
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }} 
            value={categoryFilter} 
            onChange={e => setCategoryFilter(e.target.value)}
          >
            <option value="all">{t('admin.products.filters.allCategories', 'All Categories')}</option>
            {[...new Set(items.map(item => item.category))].sort().map(category => <option key={category} value={category}>{category}</option>)}
          </select>
          {(search || typeFilter !== 'all' || serviceTypeFilter !== 'all' || statusFilter !== 'all' || categoryFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>{t('admin.products.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 12 }}>
          {loading ? t('admin.products.loading', 'Loading products and services…') : t('admin.products.showing', { count: paginatedItems.length, total: filtered.length, defaultValue: `Showing ${paginatedItems.length} of ${filtered.length} items` })}
          {totalPages > 1 && <span style={{ marginLeft: 12 }}>• {t('admin.products.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>}
        </p>

        {/* Loading State */}
        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 20 }} />
            <p>{t('admin.products.loading', 'Loading products and services…')}</p>
          </div>
        )}

        {/* Table */}
        {!loading && filtered.length > 0 ? (
          <>
            <div className="table-wrap admin-course-table-wrap">
              <table className="admin-course-table">
                <thead className="admin-course-table-head">
                  <tr>
                    <th>{t('admin.products.table.title', 'Title')}</th>
                    <th>{t('admin.products.table.type', 'Type')}</th>
                    {typeFilter === 'service' && <th>{t('admin.products.table.serviceType', 'Service Type')}</th>}
                    <th>{t('admin.products.table.price', 'Price')}</th>
                    <th>{t('admin.products.table.duration', 'Duration')}</th>
                    <th>{t('admin.products.table.featured', 'Featured')}</th>
                    <th>{t('admin.products.table.status', 'Status')}</th>
                    <th>{t('admin.products.table.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-course-title">{item.title}</div>
                    </td>
                    <td>
                      <span className={`badge ${item.type === 'product' ? 'badge-blue' : 'badge-teal'}`}>
                        {typeLabels[item.type]}
                      </span>
                    </td>
                    {typeFilter === 'service' && (
                      <td>
                        <span className={`badge ${item.serviceType === 'consultancy' ? 'badge-slate' : 'badge-purple'}`}>
                          {serviceTypeLabels[item.serviceType]}
                        </span>
                      </td>
                    )}
                    <td style={{ fontSize: '0.9rem', color: '#a78bfa', fontWeight: 600 }}>
                      {item.price}
                    </td>
                    <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                      {item.duration}
                    </td>
                    <td>
                      <span className={`badge ${item.featured ? 'badge-amber' : 'badge-slate'}`}>
                        {item.featured ? t('admin.products.table.featured', 'Featured') : t('admin.products.table.regular', 'Regular')}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${item.status === 'active' ? 'badge-green' : 'badge-slate'}`}>
                        {item.status}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Link
                          to={`/products-services/${item.id}/edit`}
                          className="btn btn-secondary btn-sm"
                          title="Edit"
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(item.id, item.type)}
                          title="Delete"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              gap: 12,
              marginTop: 24,
              paddingTop: 28,
              paddingBottom: 16,
              borderTop: '1px solid #e2e8f0',
            }}>
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  background: currentPage === 1 ? '#f1f5f9' : 'white',
                  borderRadius: 4,
                  cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                  color: currentPage === 1 ? '#cbd5e1' : '#030359',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '13px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.borderColor = '#cbd5e1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = 'white';
                    e.target.style.borderColor = '#e2e8f0';
                  }
                }}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              <div style={{ display: 'flex', gap: 6 }}>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                  <button
                    key={pageNum}
                    onClick={() => setCurrentPage(pageNum)}
                    style={{
                      width: 32,
                      height: 32,
                      border: currentPage === pageNum ? 'none' : '1px solid #e2e8f0',
                      background: currentPage === pageNum ? '#030359' : 'white',
                      color: currentPage === pageNum ? 'white' : '#030359',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontWeight: 500,
                      fontSize: '13px',
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== pageNum) {
                        e.target.style.background = '#f1f5f9';
                        e.target.style.borderColor = '#cbd5e1';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== pageNum) {
                        e.target.style.background = 'white';
                        e.target.style.borderColor = '#e2e8f0';
                      }
                    }}
                  >
                    {pageNum}
                  </button>
                ))}
              </div>

              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                style={{
                  padding: '8px 12px',
                  border: '1px solid #e2e8f0',
                  background: currentPage === totalPages ? '#f1f5f9' : 'white',
                  borderRadius: 4,
                  cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                  color: currentPage === totalPages ? '#cbd5e1' : '#030359',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 4,
                  fontSize: '13px',
                  fontWeight: 500,
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.borderColor = '#cbd5e1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = 'white';
                    e.target.style.borderColor = '#e2e8f0';
                  }
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
        ) : !loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('admin.products.noItems', 'No items found.')}</p>
            <Link to="/products-services/create" className="btn btn-primary mt-16">
              <Plus size={14} /> {t('admin.products.createFirst', 'Create First Item')}
            </Link>
          </div>
        )}

        <BulkImportModal
          isOpen={showBulkImportProducts}
          onClose={() => setShowBulkImportProducts(false)}
          title="Bulk Import Products"
          itemType="product"
          onImport={handleBulkImportProducts}
        />

        <BulkImportModal
          isOpen={showBulkImportServices}
          onClose={() => setShowBulkImportServices(false)}
          title="Bulk Import Services"
          itemType="service"
          onImport={handleBulkImportServices}
        />
      </div>
    </div>
  );
}
