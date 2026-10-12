import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Edit2, Trash2, Plus, MessageSquare } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { productsApi } from '../../services/productsApi';

function mapProduct(item) {
  return {
    id: item.id,
    title: item.name || item.title || '',
    description: item.description || '',
    price: item.price != null ? `${Number(item.price).toLocaleString()} ${item.currency || 'ETB'}` : '—',
    category: item.category?.name || 'Uncategorized',
    tags: Array.isArray(item.tags) ? item.tags.join(', ') : (item.tags || ''),
    featured: item.featured ?? item.isPublished ?? false,
    status: item.isArchived ? 'archived' : 'active',
  };
}

function extractList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

export default function ProductManagementPage() {
  const { t } = useTranslation();
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await productsApi.getAll({ limit: 100 });
      const list = extractList(response).map(mapProduct);
      setProducts(list);
    } catch (err) {
      setError(t('admin.productsPage.loadError', 'Failed to load products. Please try again.'));
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => products.filter(product => {
    const matchSearch = !search ||
      product.title.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || product.status === statusFilter;
    const matchCategory = categoryFilter === 'all' || product.category === categoryFilter;
    return matchSearch && matchStatus && matchCategory;
  }), [products, search, statusFilter, categoryFilter]);

  // Reset to first page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedProducts = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleDelete = async (id) => {
    if (window.confirm(t('admin.productsPage.confirmDelete', 'Are you sure you want to delete this item?'))) {
      try {
        await productsApi.delete(id);
        setProducts(products.filter(product => product.id !== id));
      } catch (err) {
        setError(t('admin.productsPage.deleteError', 'Failed to delete. Please try again.'));
        console.error('Error deleting product:', err);
      }
    }
  };

  const clearAll = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.productsPage.management', 'PRODUCTS'), className: 'badge-orange' }}
          title={t('admin.productsPage.title', 'Product Management')}
          subtitle={t('admin.productsPage.subtitle', 'Manage all product offerings')}
        >
          <Link 
            to="/products/create" 
            state={{ type: 'product' }}
            className="btn btn-primary btn-sm"
          >
            <Plus size={14} /> {t('admin.productsPage.addNewProduct', 'Add New Product')}
          </Link>
          <Link to="/products/inquiries" className="btn btn-secondary btn-sm">
            <MessageSquare size={14} /> {t('admin.productsPage.viewInquiries', 'View Inquiries')}
          </Link>
          <Link to="/dashboard" className="btn btn-ghost btn-sm">← {t('admin.dashboard.title', 'Dashboard')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <span>⚠️</span>
            <span>{error}</span>
          </div>
        )}

        {/* Filters */}
        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('admin.productsPage.searchPlaceholder', 'Search products…')}
            style={{ maxWidth: 320 }}
          />

          <select
            className="select"
            style={{ width: 'auto', minWidth: 140 }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">{t('admin.productsPage.allStatus', 'All Status')}</option>
            <option value="active">{t('admin.productsPage.table.active', 'Active')}</option>
            <option value="archived">{t('admin.form.statuses.archived', 'Archived')}</option>
          </select>
          <select className="select" style={{ width: 'auto', minWidth: 160 }} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="all">{t('admin.productsPage.allCategories', 'All Categories')}</option>
            {[...new Set(products.map(product => product.category))].sort().map(category => <option key={category} value={category}>{category}</option>)}
          </select>
          {(search || statusFilter !== 'all' || categoryFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>{t('admin.courses.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          {loading ? t('common.loading', 'Loading...') : t('admin.productsPage.showing', { count: filtered.length, total: products.length, defaultValue: `Showing ${filtered.length} of ${products.length} products` })}
        </p>

        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 20 }} />
            <p>{t('common.loading', 'Loading products…')}</p>
          </div>
        )}

        {!loading && filtered.length > 0 ? (
          <div className="table-wrap admin-course-table-wrap">
            <table className="admin-course-table">
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.productsPage.table.title', 'Title')}</th>
                  <th>{t('admin.productsPage.table.price', 'Price')}</th>
                  <th>{t('admin.productsPage.table.category', 'Category')}</th>
                  <th>{t('admin.productsPage.table.featured', 'Featured')}</th>
                  <th>{t('admin.productsPage.table.status', 'Status')}</th>
                  <th>{t('admin.productsPage.table.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map(product => (
                  <tr key={product.id}>
                    <td>
                      <div className="admin-course-title">{product.title}</div>
                    </td>
                    <td style={{ fontSize: '0.9rem', color: '#a78bfa', fontWeight: 600 }}>
                      {product.price}
                    </td>
                    <td>
                      <span className="badge badge-blue">{product.category}</span>
                    </td>
                    <td>
                      <span className={`badge ${product.featured ? 'badge-amber' : 'badge-slate'}`}>
                        {product.featured ? t('admin.productsPage.table.featured', 'Featured') : t('admin.products.table.regular', 'Regular')}
                      </span>
                    </td>
                    <td>
                      <span className={`badge ${product.status === 'active' ? 'badge-green' : 'badge-slate'}`}>
                        {product.status === 'active' ? t('admin.productsPage.table.active', 'Active') : t('admin.form.statuses.archived', 'Archived')}
                      </span>
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Link
                          to={`/products/${product.id}/edit`}
                          className="btn btn-secondary btn-sm"
                          title={t('admin.productsPage.table.edit', 'Edit')}
                        >
                          <Edit2 size={14} />
                        </Link>
                        <button
                          className="btn btn-danger btn-sm"
                          onClick={() => handleDelete(product.id)}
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
        ) : !loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('admin.productsPage.noProducts', 'No products found.')}</p>
            <Link to="/products/create" className="btn btn-primary mt-16">
              <Plus size={14} /> {t('admin.products.createFirst', 'Create First Product')}
            </Link>
          </div>
        )}

        {/* Pagination UI */}
        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
