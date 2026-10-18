import { useState, useEffect, useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Edit2, Trash2, Eye, AlertCircle, CheckCircle, CheckCircle2,
  Clock, DollarSign, RefreshCw, ChevronLeft, ChevronRight,
  Download, XCircle
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkImportModal from '../../components/admin/BulkImportModal';
import BulkActionBar from '../../components/common/BulkActionBar';
import { tendersApi } from '../../services/tendersApi';
import { bulkImportService } from '../../services/bulkImportService';
import { formatDate } from '../../utils';
import { useTranslation } from 'react-i18next';

const ITEMS_PER_PAGE = 3;

export default function AdminTenderListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [tenders, setTenders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  // Fetch tenders from API
  useEffect(() => {
    loadTenders();
  }, [statusFilter, categoryFilter]);

  const loadTenders = async () => {
    try {
      setLoading(true);
      setError(null);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (categoryFilter !== 'all') params.category = categoryFilter;
      
      const response = await tendersApi.getAllTenders(params);
      // Extract the nested data array from the paginated response
      const data = response.data?.data || response || [];
      setTenders(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error('Error fetching tenders:', err);
      setError(err.message || 'Failed to load tenders');
      setTenders([]);
    } finally {
      setLoading(false);
    }
  };

  const categories = useMemo(() => {
    const cats = new Set(tenders.map(t => t.category || 'Uncategorized'));
    return ['all', ...Array.from(cats).sort()];
  }, [tenders]);

  const filtered = useMemo(() => {
    return tenders.filter(t => {
      const matchSearch = !search || 
        t.title?.toLowerCase().includes(search.toLowerCase()) ||
        t.referenceNumber?.toLowerCase().includes(search.toLowerCase()) ||
        t.description?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || t.status === statusFilter;
      const matchCategory = categoryFilter === 'all' || t.category === categoryFilter;
      return matchSearch && matchStatus && matchCategory;
    });
  }, [tenders, search, statusFilter, categoryFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedTenders = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter]);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this tender?')) return;
    
    try {
      setDeleting(id);
      await tendersApi.deleteTender(id);
      setTenders(tenders.filter(t => t.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      alert('Failed to delete tender: ' + err.message);
    } finally {
      setDeleting(null);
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
      paginatedTenders.forEach(item => next.add(item.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedTenders.forEach(item => next.delete(item.id));
      setSelectedIds(next);
    }
  };

  const handleSelectAllMatching = () => {
    const next = new Set(selectedIds);
    filtered.forEach(item => next.add(item.id));
    setSelectedIds(next);
  };

  const handleBulkPublish = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => tendersApi.publishTender(id)));
      setTenders(prev =>
        prev.map(t => selectedIds.has(t.id) ? { ...t, status: 'published' } : t)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error publishing selected tenders: ' + (err.message || 'Unknown error'));
      await loadTenders();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkDraft = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => tendersApi.updateTender(id, { status: 'draft' })));
      setTenders(prev =>
        prev.map(t => selectedIds.has(t.id) ? { ...t, status: 'draft' } : t)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error setting selected tenders to draft: ' + (err.message || 'Unknown error'));
      await loadTenders();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkClose = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => tendersApi.closeTender(id)));
      setTenders(prev =>
        prev.map(t => selectedIds.has(t.id) ? { ...t, status: 'closed' } : t)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error closing selected tenders: ' + (err.message || 'Unknown error'));
      await loadTenders();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const itemsToExport = tenders.filter(t => selectedIds.has(t.id));
    if (itemsToExport.length === 0) return;
    const header = ['Reference Number', 'Title', 'Category', 'Budget', 'Deadline', 'Status'];
    const csv = [
      header.join(','),
      ...itemsToExport.map(t => [
        `"${(t.referenceNumber || '').replace(/"/g, '""')}"`,
        `"${(t.title || '').replace(/"/g, '""')}"`,
        `"${(t.category || '').replace(/"/g, '""')}"`,
        `"${(t.budget || '').replace(/"/g, '""')}"`,
        `"${(t.deadline || '').replace(/"/g, '""')}"`,
        `"${(t.status || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `tenders-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected ${count === 1 ? 'tender' : 'tenders'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => tendersApi.deleteTender(id)));
      setTenders(prev => prev.filter(t => !selectedIds.has(t.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to delete selected tenders: ' + (err.message || 'Unknown error'));
      await loadTenders();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      'published': { className: 'badge-success', icon: CheckCircle2, label: 'Published' },
      'draft': { className: 'badge-secondary', icon: AlertCircle, label: 'Draft' },
      'closed': { className: 'badge-danger', icon: AlertCircle, label: 'Closed' },
    };
    const badge = badges[status] || { className: 'badge-secondary', label: status };
    return badge;
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
  };

  const hasActiveFilters = search || statusFilter !== 'all' || categoryFilter !== 'all';

  const handleBulkImport = async (file, preview) => {
    try {
      const result = await bulkImportService.importTenders(file, preview);
      loadTenders();
      return result;
    } catch (err) {
      throw err;
    }
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: t('admin.tenders.management', 'MANAGEMENT'), className: 'badge-orange' }}
          title={t('admin.tenders.title', 'Tenders Management')}
          subtitle={t('admin.tenders.subtitle', { count: tenders.length, defaultValue: `Manage ${tenders.length} tender opportunities` })}
        >
          <button 
            className="btn btn-primary btn-sm" 
            onClick={() => navigate('/tenders/create')}
          >
            + {t('admin.tenders.create', 'Create Tender')}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
            📤 {t('admin.tenders.bulkImport', 'Bulk Import')}
          </button>
          <button 
            className="btn btn-ghost btn-sm" 
            onClick={loadTenders}
            disabled={loading}
          >
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            {loading ? t('admin.tenders.loading', 'Loading…') : 'Refresh'}
          </button>
          <Link to="/dashboard" className="btn btn-ghost btn-sm">← {t('admin.tenders.dashboard', 'Dashboard')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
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
            placeholder={t('admin.tenders.searchPlaceholder', 'Search by title, reference number, or description…')} 
            style={{ maxWidth: 280 }} 
          />
          <div className="tab-bar">
            {[
              { key: 'all', label: t('admin.tenders.tabs.all', 'All') },
              { key: 'draft', label: 'Draft' },
              { key: 'published', label: t('admin.tenders.tabs.open', 'Published') },
              { key: 'closed', label: t('admin.tenders.tabs.closed', 'Closed') },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`tab-btn ${statusFilter === key ? 'active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                {label}
                <span style={{
                  marginLeft: 5, fontSize: '0.7rem', fontWeight: 700,
                  color: statusFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                }}>
                  {key === 'all' ? tenders.length : tenders.filter(t => t.status === key).length}
                </span>
              </button>
            ))}
          </div>
          <select
            className="select"
            style={{ width: 'auto', minWidth: 200, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s' }}
            value={categoryFilter}
            onChange={e => setCategoryFilter(e.target.value)}
          >
            {categories.map(c => (
              <option key={c} value={c}>
                {c === 'all' ? t('admin.tenders.filters.allCategories', 'All Categories') : c}
              </option>
            ))}
          </select>
          {hasActiveFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>{t('admin.tenders.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 12 }}>
          {t('admin.tenders.showing', { count: paginatedTenders.length, total: filtered.length, defaultValue: `Showing ${paginatedTenders.length} of ${filtered.length} tenders` })}
          {totalPages > 1 && <span style={{ marginLeft: 12 }}>• {t('admin.tenders.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>}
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
                <>All <strong>{filtered.length}</strong> matching tenders are selected.</>
              ) : (
                <>All <strong>{paginatedTenders.length}</strong> tenders on this page are selected.</>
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
                Select all {filtered.length} matching tenders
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

        {/* Table */}
        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>{t('admin.tenders.loading', 'Loading tenders…')}</p>
          </div>
        ) : filtered.length > 0 ? (
          <>
            <div className="table-wrap" style={{ overflowX: 'auto' }}>
              <table className="admin-course-table" style={{ width: '100%' }}>
                <thead className="admin-course-table-head">
                  <tr>
                    <th style={{ width: 42, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedTenders.length > 0 && paginatedTenders.every(t => selectedIds.has(t.id))}
                        onChange={handleSelectAllVisible}
                        aria-label="Select all on this page"
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                      />
                    </th>
                    <th>{t('admin.tenders.table.title', 'Title')}</th>
                    <th>{t('admin.tenders.table.reference', 'Reference #')}</th>
                    <th>{t('admin.tenders.table.category', 'Category')}</th>
                    <th>Budget</th>
                    <th>{t('admin.tenders.table.deadline', 'Deadline')}</th>
                    <th>{t('admin.tenders.table.status', 'Status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('admin.tenders.table.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedTenders.map(tender => {
                  const deadlineDate = tender.deadline ? new Date(tender.deadline) : null;
                  const isExpired = deadlineDate !== null && deadlineDate < new Date();
                  const effectiveStatus = (tender.status === 'published' && isExpired) ? 'closed' : tender.status;
                  const status = getStatusBadge(effectiveStatus);
                  const daysLeft = deadlineDate ? Math.ceil((deadlineDate - new Date()) / (1000 * 60 * 60 * 24)) : null;
                  const isUrgent = !isExpired && daysLeft !== null && daysLeft > 0 && daysLeft <= 7;
                  const isSelected = selectedIds.has(tender.id);
                  
                  return (
                    <tr
                      key={tender.id}
                      style={{
                        borderBottom: '1px solid #e2e8f0',
                        background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                        transition: 'background 0.15s ease',
                      }}
                    >
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(tender.id)}
                          aria-label={`Select ${tender.title}`}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                        />
                      </td>
                      <td style={{ fontWeight: 500, color: '#030359' }}>{tender.title}</td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>{tender.referenceNumber}</td>
                      <td>
                        <span style={{
                          fontSize: '0.82rem',
                          padding: '4px 8px',
                          borderRadius: 4,
                          backgroundColor: '#f1f5f9',
                          color: '#475569',
                        }}>
                          {tender.category}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {tender.budget ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <DollarSign size={14} />
                            {tender.budget}
                          </span>
                        ) : '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: isExpired ? '#dc2626' : isUrgent ? '#dc2626' : '#64748b' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={14} />
                          {tender.deadline ? formatDate(tender.deadline) : 'No deadline'}
                          {isExpired ? <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.75rem' }}>(Passed)</span> : isUrgent && <span style={{ color: '#dc2626', fontWeight: 600 }}>⚠</span>}
                        </span>
                      </td>
                      <td>
                        <span className={`badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/tenders/${tender.id}/edit`)}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/tenders/${tender.id}/bidders`)}
                            title="View Bidders"
                          >
                            <Eye size={14} />
                            <span style={{ marginLeft: 6 }}>View Bidders</span>
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDelete(tender.id)}
                            disabled={deleting === tender.id}
                            style={{ color: deleting === tender.id ? '#cbd5e1' : '#dc2626' }}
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

          {/* Tenders Floating Bulk Action Bar */}
          <BulkActionBar
            selectedCount={selectedIds.size}
            singularLabel="tender"
            pluralLabel="tenders"
            onClear={() => setSelectedIds(new Set())}
            loading={bulkActionLoading}
          >
            <button
              type="button"
              className="bulk-btn bulk-btn--success"
              onClick={handleBulkPublish}
              disabled={bulkActionLoading}
              title="Publish selected tenders"
            >
              <CheckCircle size={14} /> Publish
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--secondary"
              onClick={handleBulkDraft}
              disabled={bulkActionLoading}
              title="Move selected to Draft"
            >
              <Clock size={14} /> Draft
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--secondary"
              onClick={handleBulkClose}
              disabled={bulkActionLoading}
              title="Close selected tenders"
            >
              <XCircle size={14} /> Close
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--secondary"
              onClick={handleBulkExport}
              disabled={bulkActionLoading}
              title="Export selected tenders to CSV"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--danger"
              onClick={handleBulkDelete}
              disabled={bulkActionLoading}
              title="Delete selected tenders"
            >
              <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
            </button>
          </BulkActionBar>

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
                      background: currentPage === pageNum ? 'linear-gradient(135deg, #f27c22, #ff8a00)' : 'white',
                      color: currentPage === pageNum ? 'white' : '#030359',
                      borderRadius: 4,
                      cursor: 'pointer',
                      fontWeight: 500,
                      fontSize: '13px',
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
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <p>{t('admin.tenders.noItems', 'No tenders found')}</p>
            {hasActiveFilters && (
              <button 
                className="btn btn-ghost btn-sm" 
                onClick={clearFilters}
                style={{ marginTop: 12 }}
              >
                {t('admin.tenders.clearFilters', 'Clear filters')}
              </button>
            )}
          </div>
        )}

        <BulkImportModal
          isOpen={showBulkImport}
          onClose={() => setShowBulkImport(false)}
          title="Bulk Import Tenders"
          itemType="tender"
          onImport={handleBulkImport}
        />
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .admin-course-filters {
          display: flex;
          gap: 12px;
          align-items: center;
          flex-wrap: wrap;
          padding: 16px;
          backgroundColor: #f8fafc;
          borderRadius: 8px;
          border: 1px solid #e2e8f0;
        }
        .tab-bar {
          display: flex;
          gap: 8px;
        }
        .tab-btn {
          padding: 6px 12px;
          borderRadius: 4px;
          border: 1px solid #e2e8f0;
          background: white;
          color: #475569;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
          transition: all 0.2s;
          display: flex;
          align-items: center;
          gap: 4px;
          white-space: nowrap;
        }
        .tab-btn:hover {
          border-color: #cbd5e1;
          background: #f1f5f9;
        }
        .tab-btn.active {
          background: linear-gradient(135deg, #f27c22, #ff8a00);
          color: white;
          border-color: #f27c22;
        }
        .select {
          padding: 6px 12px;
          borderRadius: 4px;
          border: 1px solid #e2e8f0;
          background: white;
          color: #475569;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
        }
        .badge {
          display: inline-block;
          padding: 4px 8px;
          borderRadius: 4px;
          font-size: 0.75rem;
          font-weight: 600;
        }
        .badge-success {
          background: #d1fae5;
          color: #065f46;
        }
        .badge-secondary {
          background: #e5e7eb;
          color: #374151;
        }
        .badge-danger {
          background: #fee2e2;
          color: #991b1b;
        }
        .alert {
          padding: 12px 16px;
          borderRadius: 6px;
          display: flex;
          gap: 12px;
          align-items: center;
          font-size: 0.9rem;
        }
        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }
        .alert-info {
          background: #dbeafe;
          color: #1e40af;
          border: 1px solid #bfdbfe;
        }
        .mb-24 {
          margin-bottom: 24px;
        }
        .btn {
          padding: 6px 12px;
          border: none;
          borderRadius: 4px;
          cursor: pointer;
          font-size: 0.85rem;
          font-weight: 500;
          display: flex;
          align-items: center;
          gap: 6px;
          transition: all 0.2s;
        }
        .btn-primary {
          background: linear-gradient(135deg, #f27c22, #ff8a00);
          color: white;
        }
        .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #e56b11, #f27c22);
        }
        .btn-ghost {
          background: transparent;
          color: #030359;
          border: 1px solid #e2e8f0;
        }
        .btn-ghost:hover:not(:disabled) {
          background: #f1f5f9;
        }
        .btn-sm {
          padding: 6px 10px;
          font-size: 0.8rem;
        }
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
      `}</style>
    </div>
  );
}
