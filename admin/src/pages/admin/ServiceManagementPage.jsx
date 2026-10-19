import { useState, useMemo, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Edit2, Trash2, Plus, MessageSquare, Users, CheckCircle, Archive, Download } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkActionBar from '../../components/common/BulkActionBar';
import BulkImportModal from '../../components/admin/BulkImportModal';
import { servicesApi } from '../../services/servicesApi';
import { bulkImportService } from '../../services/bulkImportService';
import { useTranslation } from 'react-i18next';

const serviceTypeLabels = {
  consultancy: 'Consultancy',
  training: 'Training',
};

function mapService(item) {
  const categorySlug = (item.category?.slug || item.category?.name || '').toLowerCase();
  return {
    id: item.id,
    title: item.name || item.title || '',
    description: item.description || '',
    price: item.price != null ? `${Number(item.price).toLocaleString()} ${item.currency || 'ETB'}` : '—',
    duration: item.duration || '—',
    targetAudience: item.targetAudience || '—',
    category: item.category?.name || 'Uncategorized',
    serviceType: categorySlug.includes('training') ? 'training' : 'consultancy',
    tags: Array.isArray(item.tags) ? item.tags.join(', ') : (item.tags || ''),
    featured: item.featured ?? item.isPublished ?? false,
    status: item.isArchived ? 'archived' : 'active',
    imageUrl: item.imageUrl || '',
    videoUrl: item.videoUrl || '',
  };
}

function extractList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

export default function ServiceManagementPage() {
  const { t } = useTranslation();
  const location = useLocation();
  const [search, setSearch] = useState('');
  const [serviceTypeFilter, setServiceTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

  // Set initial filter based on URL path
  useEffect(() => {
    if (location.pathname === '/services/consultancy') {
      setServiceTypeFilter('consultancy');
    } else if (location.pathname === '/services/training') {
      setServiceTypeFilter('training');
    } else {
      setServiceTypeFilter('all');
    }
  }, [location.pathname]);

  useEffect(() => {
    fetchServices();
  }, []);

  const fetchServices = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await servicesApi.getAll({ limit: 100 });
      const list = extractList(response).map(mapService);
      setServices(list);
    } catch (err) {
      setError('Failed to load services. Please try again.');
      setServices([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => services.filter(service => {
    const matchSearch = !search ||
      service.title.toLowerCase().includes(search.toLowerCase());
    const matchServiceType = serviceTypeFilter === 'all' || service.serviceType === serviceTypeFilter;
    const matchStatus = statusFilter === 'all' || service.status === statusFilter;
    const matchCategory = categoryFilter === 'all' || service.category === categoryFilter;
    return matchSearch && matchServiceType && matchStatus && matchCategory;
  }), [services, search, serviceTypeFilter, statusFilter, categoryFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, serviceTypeFilter, statusFilter, categoryFilter]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedServices = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this service?')) {
      try {
        await servicesApi.delete(id);
        setServices(services.filter(service => service.id !== id));
        setSelectedIds(prev => {
          const next = new Set(prev);
          next.delete(id);
          return next;
        });
      } catch (err) {
        setError('Failed to delete service. Please try again.');
        console.error('Error deleting service:', err);
      }
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllVisible = (e) => {
    if (e.target.checked) {
      const next = new Set(selectedIds);
      paginatedServices.forEach(service => next.add(service.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedServices.forEach(service => next.delete(service.id));
      setSelectedIds(next);
    }
  };

  const handleSelectAllMatching = () => {
    const next = new Set(selectedIds);
    filtered.forEach(service => next.add(service.id));
    setSelectedIds(next);
  };

  const handleBulkPublish = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => servicesApi.setPublished(id, true)));
      setServices(prev =>
        prev.map(s => selectedIds.has(s.id) ? { ...s, status: 'active', featured: true } : s)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error publishing selected services: ' + (err.message || 'Unknown error'));
      await fetchServices();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkArchive = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => servicesApi.archive(id)));
      setServices(prev =>
        prev.map(s => selectedIds.has(s.id) ? { ...s, status: 'archived' } : s)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error archiving selected services: ' + (err.message || 'Unknown error'));
      await fetchServices();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const itemsToExport = services.filter(s => selectedIds.has(s.id));
    if (itemsToExport.length === 0) return;
    const header = ['Title', 'Service Type', 'Category', 'Price', 'Duration', 'Target Audience', 'Featured', 'Status', 'Description'];
    const csv = [
      header.join(','),
      ...itemsToExport.map(s => [
        `"${(s.title || '').replace(/"/g, '""')}"`,
        `"${(serviceTypeLabels[s.serviceType] || s.serviceType || '').replace(/"/g, '""')}"`,
        `"${(s.category || '').replace(/"/g, '""')}"`,
        `"${(s.price || '').replace(/"/g, '""')}"`,
        `"${(s.duration || '').replace(/"/g, '""')}"`,
        `"${(s.targetAudience || '').replace(/"/g, '""')}"`,
        `"${s.featured ? 'Yes' : 'No'}"`,
        `"${(s.status || '').replace(/"/g, '""')}"`,
        `"${(s.description || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `services-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected service${count === 1 ? '' : 's'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => servicesApi.delete(id)));
      setServices(prev => prev.filter(s => !selectedIds.has(s.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to delete selected services: ' + (err.message || 'Unknown error'));
      await fetchServices();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const clearAll = () => {
    setSearch('');
    setServiceTypeFilter('all');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const handleBulkImport = async (file, preview) => {
    try {
      const result = await bulkImportService.importServices(file, preview);
      fetchServices();
      return result;
    } catch (err) {
      throw err;
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.services.management', 'SERVICES'), className: 'badge-orange' }}
          title={t('admin.services.title', 'Service Management')}
          subtitle={t('admin.services.subtitle', 'Manage consultancy and training service offerings')}
        >
          <Link 
            to="/services/create" 
            state={{ serviceType: serviceTypeFilter }}
            className="btn btn-primary btn-sm"
          >
            <Plus size={14} /> {serviceTypeFilter === 'consultancy' ? t('admin.services.createConsultancy', 'Create Consultancy') : serviceTypeFilter === 'training' ? t('admin.services.createTraining', 'Create Training') : t('admin.services.addNew', 'Add New Service')}
          </Link>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
            📤 {t('admin.services.bulkImport', 'Bulk Import')}
          </button>
          {serviceTypeFilter === 'consultancy' && (
            <Link to="/services/consultancy/requests" className="btn btn-secondary btn-sm">
              <MessageSquare size={14} /> {t('admin.services.consultationRequests', 'Consultation Requests')}
            </Link>
          )}
          {serviceTypeFilter === 'training' && (
            <Link to="/services/training/applications" className="btn btn-secondary btn-sm">
              <Users size={14} /> {t('admin.services.trainingApplications', 'Training Applications')}
            </Link>
          )}
          <Link to="/dashboard" className="btn btn-ghost btn-sm">← {t('admin.services.backToDashboard', 'Dashboard')}</Link>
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
            placeholder={t('admin.services.searchPlaceholder', 'Search services…')}
            style={{ maxWidth: 320 }}
          />
          
          {/* Tab-style Service Type Filter */}
          <div className="tab-bar">
            {[
              { key: 'all', label: t('admin.services.tabs.all', 'All Services') },
              { key: 'consultancy', label: t('admin.services.tabs.consultancy', 'Consultancy') },
              { key: 'training', label: t('admin.services.tabs.training', 'Training') },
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
                  {key === 'all' ? services.length : services.filter(service => service.serviceType === key).length}
                </span>
              </button>
            ))}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 140 }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">{t('admin.services.filters.allStatus', 'All Status')}</option>
            <option value="active">{t('admin.services.filters.active', 'Active')}</option>
            <option value="archived">{t('admin.services.filters.archived', 'Archived')}</option>
          </select>
          <select className="select" style={{ width: 'auto', minWidth: 160 }} value={categoryFilter} onChange={e => setCategoryFilter(e.target.value)}>
            <option value="all">{t('admin.services.filters.allCategories', 'All Categories')}</option>
            {[...new Set(services.map(service => service.category))].sort().map(category => <option key={category} value={category}>{category}</option>)}
          </select>
          {(search || serviceTypeFilter !== 'all' || statusFilter !== 'all' || categoryFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAll}>{t('admin.services.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          {loading ? t('admin.services.loading', 'Loading services…') : t('admin.services.showing', { count: filtered.length, total: services.length, defaultValue: `Showing ${filtered.length} of ${services.length} services` })}
        </p>

        {/* Selection notification banner for paginated lists */}
        {selectedIds.size > 0 && (
          <div style={{
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            color: '#9a3412',
            padding: '8px 16px',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}>
            <span>
              {selectedIds.size >= filtered.length ? (
                <>All <strong>{filtered.length}</strong> matching services are selected.</>
              ) : (
                <>All <strong>{paginatedServices.length}</strong> services on this page are selected.</>
              )}
            </span>
            {selectedIds.size < filtered.length ? (
              <button
                type="button"
                onClick={handleSelectAllMatching}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ea580c',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Select all {filtered.length} matching services
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ea580c',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Clear selection
              </button>
            )}
          </div>
        )}

        {loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 20 }} />
            <p>{t('admin.services.loading', 'Loading services…')}</p>
          </div>
        )}

        {!loading && filtered.length > 0 ? (
          <>
            <div className="table-wrap admin-course-table-wrap">
              <table className="admin-course-table">
                <thead className="admin-course-table-head">
                  <tr>
                    <th style={{ width: 42, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedServices.length > 0 && paginatedServices.every(service => selectedIds.has(service.id))}
                        onChange={handleSelectAllVisible}
                        aria-label="Select all on this page"
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                      />
                    </th>
                    <th>{t('admin.services.table.image', 'Image')}</th>
                    <th>{t('admin.services.table.title', 'Title')}</th>
                    <th>{t('admin.services.table.serviceType', 'Service Type')}</th>
                    <th>{t('admin.services.table.price', 'Price')}</th>
                    <th>{t('admin.services.table.duration', 'Duration')}</th>
                    <th>{t('admin.services.table.targetAudience', 'Target Audience')}</th>
                    <th>{t('admin.services.table.featured', 'Featured')}</th>
                    <th>{t('admin.services.table.status', 'Status')}</th>
                    <th>{t('admin.services.table.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedServices.map(service => {
                    const isSelected = selectedIds.has(service.id);
                    return (
                      <tr
                        key={service.id}
                        style={{
                          background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                        }}
                      >
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(service.id)}
                            aria-label={`Select service ${service.title}`}
                            style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                          />
                        </td>
                        <td>
                          {service.imageUrl ? (
                            <img 
                              src={service.imageUrl} 
                              alt={service.title}
                              style={{ 
                                width: '48px', 
                                height: '48px', 
                                objectFit: 'cover',
                                borderRadius: '6px',
                                border: '1px solid #e2e8f0'
                              }}
                              onError={(e) => {
                                e.target.style.display = 'none';
                              }}
                            />
                          ) : (
                            <div style={{ 
                              width: '48px', 
                              height: '48px', 
                              background: '#f1f5f9',
                              borderRadius: '6px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              color: '#94a3b8',
                              fontSize: '0.75rem'
                            }}>
                              {t('admin.services.table.noImage', 'No Image')}
                            </div>
                          )}
                        </td>
                        <td>
                          <div className="admin-course-title">{service.title}</div>
                        </td>
                        <td>
                          <span className={`badge ${service.serviceType === 'consultancy' ? 'badge-teal' : 'badge-purple'}`}>
                            {serviceTypeLabels[service.serviceType]}
                          </span>
                        </td>
                        <td style={{ fontSize: '0.9rem', color: '#a78bfa', fontWeight: 600 }}>
                          {service.price}
                        </td>
                        <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                          {service.duration}
                        </td>
                        <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                          {service.targetAudience}
                        </td>
                        <td>
                          <span className={`badge ${service.featured ? 'badge-amber' : 'badge-slate'}`}>
                            {service.featured ? t('admin.services.table.featured', 'Featured') : t('admin.services.table.regular', 'Regular')}
                          </span>
                        </td>
                        <td>
                          <span className={`badge ${service.status === 'active' ? 'badge-green' : 'badge-slate'}`}>
                            {service.status}
                          </span>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                            <Link
                              to={`/services/${service.id}/edit`}
                              className="btn btn-secondary btn-sm"
                              title="Edit"
                            >
                              <Edit2 size={14} />
                            </Link>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(service.id)}
                              title="Delete"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* Floating Bulk Action Bar */}
            <BulkActionBar
              selectedCount={selectedIds.size}
              singularLabel="service"
              pluralLabel="services"
              onClear={() => setSelectedIds(new Set())}
              loading={bulkActionLoading}
            >
              <button
                type="button"
                className="bulk-btn bulk-btn--success"
                onClick={handleBulkPublish}
                disabled={bulkActionLoading}
                title="Publish selected services"
              >
                <CheckCircle size={14} /> Publish
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkArchive}
                disabled={bulkActionLoading}
                title="Archive selected services"
              >
                <Archive size={14} /> Archive
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkExport}
                disabled={bulkActionLoading}
                title="Export selected services to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--danger"
                onClick={handleBulkDelete}
                disabled={bulkActionLoading}
                title="Delete selected services"
              >
                <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
              </button>
            </BulkActionBar>
          </>
        ) : !loading && (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('admin.services.noItems', 'No services found.')}</p>
            <Link to="/services/create" className="btn btn-primary mt-16">
              <Plus size={14} /> {t('admin.services.createFirst', 'Create First Service')}
            </Link>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>{t('admin.services.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        )}

        <BulkImportModal
          isOpen={showBulkImport}
          onClose={() => setShowBulkImport(false)}
          title="Bulk Import Services"
          itemType="service"
          onImport={handleBulkImport}
        />
      </div>
    </div>
  );
}
