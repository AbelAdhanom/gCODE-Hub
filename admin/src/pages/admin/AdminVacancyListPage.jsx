import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  AlertCircle, CheckCircle, CheckCircle2, Clock, DollarSign,
  Edit2, Eye, RefreshCw, Trash2, Users, ChevronLeft, ChevronRight,
  Download, XCircle
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkImportModal from '../../components/admin/BulkImportModal';
import BulkActionBar from '../../components/common/BulkActionBar';
import { API_BASE_URL } from '../../services/api';
import { vacanciesApi } from '../../services/vacanciesApi';
import { bulkImportService } from '../../services/bulkImportService';
import { formatDate } from '../../utils';
import { useTranslation } from 'react-i18next';

const ITEMS_PER_PAGE = 3;

export default function AdminVacancyListPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [vacancies, setVacancies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  const loadVacancies = async () => {
    const token = localStorage.getItem('admin_auth_token');
    if (!token) {
      setVacancies([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError(null);
      const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to load vacancies');
      }

      const payload = await response.json();
      const list = payload?.data?.data ?? payload?.data ?? [];
      setVacancies(list
        .filter((vacancy) => String(vacancy.type || '').toLowerCase() !== 'internship')
        .map((vacancy) => ({
        id: vacancy.id,
        title: vacancy.title,
        department: vacancy.department || 'General',
        salary: vacancy.salaryRange || vacancy.salary || 'Competitive',
        postedDate: vacancy.createdAt || vacancy.publishedAt || new Date().toISOString(),
        deadline: vacancy.deadline || null,
        location: vacancy.location || 'Remote',
        applicantsCount: vacancy.applicantCount ?? 0,
        status: vacancy.status || 'draft',
      })));
    } catch (err) {
      console.error('Error loading vacancies:', err);
      setError(err.message || 'Failed to load vacancies');
      setVacancies([]);
    } finally {
      setLoading(false);
    }
  };

  const handleBulkImport = async (file, preview) => {
    try {
      const result = await bulkImportService.importVacancies(file, preview);
      loadVacancies();
      return result;
    } catch (err) {
      throw err;
    }
  };

  useEffect(() => {
    loadVacancies();
  }, []);

  const departments = useMemo(() => {
    const items = new Set(vacancies.map(v => v.department || 'General'));
    return ['all', ...Array.from(items).sort()];
  }, [vacancies]);

  const filtered = useMemo(() => {
    return vacancies.filter((vacancy) => {
      const matchSearch = !search ||
        vacancy.title?.toLowerCase().includes(search.toLowerCase()) ||
        vacancy.department?.toLowerCase().includes(search.toLowerCase()) ||
        vacancy.location?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || vacancy.status === statusFilter;
      const matchDepartment = departmentFilter === 'all' || vacancy.department === departmentFilter;
      return matchSearch && matchStatus && matchDepartment;
    });
  }, [vacancies, search, statusFilter, departmentFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedVacancies = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, departmentFilter]);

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
      paginatedVacancies.forEach(item => next.add(item.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedVacancies.forEach(item => next.delete(item.id));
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
      await Promise.all(ids.map(id => vacanciesApi.publishVacancy(id)));
      setVacancies(prev =>
        prev.map(v => selectedIds.has(v.id) ? { ...v, status: 'published' } : v)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error publishing selected vacancies: ' + (err.message || 'Unknown error'));
      await loadVacancies();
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
      await Promise.all(ids.map(id => vacanciesApi.setDraftVacancy(id)));
      setVacancies(prev =>
        prev.map(v => selectedIds.has(v.id) ? { ...v, status: 'draft' } : v)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error setting selected vacancies to draft: ' + (err.message || 'Unknown error'));
      await loadVacancies();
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
      await Promise.all(ids.map(id => vacanciesApi.closeVacancy(id)));
      setVacancies(prev =>
        prev.map(v => selectedIds.has(v.id) ? { ...v, status: 'closed' } : v)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error closing selected vacancies: ' + (err.message || 'Unknown error'));
      await loadVacancies();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const itemsToExport = vacancies.filter(v => selectedIds.has(v.id));
    if (itemsToExport.length === 0) return;
    const header = ['Title', 'Department', 'Location', 'Salary', 'Deadline', 'Applicants', 'Status', 'Posted Date'];
    const csv = [
      header.join(','),
      ...itemsToExport.map(v => [
        `"${(v.title || '').replace(/"/g, '""')}"`,
        `"${(v.department || '').replace(/"/g, '""')}"`,
        `"${(v.location || '').replace(/"/g, '""')}"`,
        `"${(v.salary || '').replace(/"/g, '""')}"`,
        `"${(v.deadline || '').replace(/"/g, '""')}"`,
        v.applicantsCount || 0,
        `"${(v.status || '').replace(/"/g, '""')}"`,
        `"${(v.postedDate || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `vacancies-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected ${count === 1 ? 'vacancy' : 'vacancies'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => vacanciesApi.deleteVacancy(id)));
      setVacancies(prev => prev.filter(v => !selectedIds.has(v.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error deleting selected vacancies: ' + (err.message || 'Unknown error'));
      await loadVacancies();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this vacancy?')) return;

    try {
      setDeleting(id);
      const token = localStorage.getItem('admin_auth_token');
      const response = await fetch(`${API_BASE_URL}/v1/admin/vacancies/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to delete vacancy');
      }

      setVacancies((prev) => prev.filter(v => v.id !== id));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      alert('Failed to delete vacancy: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      published: { className: 'badge-success', label: t('admin.form.statuses.published', 'Published') },
      draft: { className: 'badge-secondary', label: t('admin.form.statuses.draft', 'Draft') },
      closed: { className: 'badge-danger', label: t('admin.form.statuses.closed', 'Closed') },
    };
    return badges[status] || { className: 'badge-secondary', label: status || t('common.unknown', 'Unknown') };
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setDepartmentFilter('all');
  };

  const hasActiveFilters = search || statusFilter !== 'all' || departmentFilter !== 'all';

  const isDeadlineApproaching = (deadline) => {
    if (!deadline) return false;
    const now = new Date();
    const deadlineDate = new Date(deadline);
    const daysRemaining = Math.ceil((deadlineDate - now) / (1000 * 60 * 60 * 24));
    return daysRemaining <= 7 && daysRemaining > 0;
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.vacancies.management', 'VACANCIES'), className: 'badge-orange' }}
          title={t('admin.vacancies.title', 'Vacancy Management')}
          subtitle={t('admin.vacancies.subtitle', `Create and manage job openings`)}
        >
          <button className="btn btn-primary btn-sm" onClick={() => navigate('/vacancies/create')}>
            + {t('admin.vacancies.addNew', 'Post Vacancy')}
          </button>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
            📤 {t('admin.vacancies.bulkImport', 'Bulk Import')}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={loadVacancies} disabled={loading}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            {loading ? t('admin.vacancies.loading', 'Loading…') : 'Refresh'}
          </button>
          <Link to="/dashboard" className="btn btn-ghost btn-sm">← {t('admin.vacancies.backToDashboard', 'Dashboard')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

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
            placeholder={t('admin.vacancies.searchPlaceholder', 'Search by title, department, or location…')}
            style={{ maxWidth: 280 }}
          />

          <div className="tab-bar">
            {[
              { key: 'all', label: t('admin.vacancies.tabs.all', 'All') },
              { key: 'draft', label: t('admin.form.statuses.draft', 'Draft') },
              { key: 'published', label: t('admin.vacancies.tabs.open', 'Published') },
              { key: 'closed', label: t('admin.vacancies.tabs.closed', 'Closed') },
            ].map(({ key, label }) => (
              <button
                key={key}
                className={`tab-btn ${statusFilter === key ? 'active' : ''}`}
                onClick={() => setStatusFilter(key)}
              >
                {label}
                <span style={{
                  marginLeft: 5,
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  color: statusFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                }}>
                  {key === 'all' ? vacancies.length : vacancies.filter(v => v.status === key).length}
                </span>
              </button>
            ))}
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 200, padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: 'white', fontSize: '0.9rem', cursor: 'pointer', transition: 'all 0.2s' }}
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
          >
            {departments.map(item => (
              <option key={item} value={item}>
                {item === 'all' ? t('admin.vacancies.filters.allCategories', 'All Departments') : item}
              </option>
            ))}
          </select>

          {hasActiveFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>{t('admin.vacancies.clearFilters', 'Clear filters')}</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 12 }}>
          {t('admin.vacancies.showing', { count: paginatedVacancies.length, total: filtered.length, defaultValue: `Showing ${paginatedVacancies.length} of ${filtered.length} vacancies` })}
          {totalPages > 1 && <span style={{ marginLeft: 12 }}>• {t('admin.vacancies.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>}
        </p>

        {/* Selection notification banner for paginated lists */}
        {paginatedVacancies.length > 0 && paginatedVacancies.every(v => selectedIds.has(v.id)) && filtered.length > paginatedVacancies.length && (
          <div style={{
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            color: '#9a3412',
            padding: '8px 16px',
            borderRadius: 8,
            fontSize: '0.84rem',
            marginBottom: 14,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}>
            <span>
              {selectedIds.size >= filtered.length ? (
                <>All <strong>{filtered.length}</strong> matching vacancies are selected.</>
              ) : (
                <>All <strong>{paginatedVacancies.length}</strong> vacancies on this page are selected.</>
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
                Select all {filtered.length} matching vacancies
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

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>{t('admin.vacancies.loading', 'Loading vacancies…')}</p>
          </div>
        ) : paginatedVacancies.length > 0 ? (
          <>
            <div className="table-wrap" style={{ overflowX: 'auto' }}>
              <table className="admin-course-table" style={{ width: '100%' }}>
                <thead className="admin-course-table-head">
                  <tr>
                    <th style={{ width: 42, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedVacancies.length > 0 && paginatedVacancies.every(v => selectedIds.has(v.id))}
                        onChange={handleSelectAllVisible}
                        aria-label="Select all vacancies on this page"
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                      />
                    </th>
                    <th>{t('admin.vacancies.table.title', 'Title')}</th>
                    <th>{t('admin.vacancies.table.type', 'Department')}</th>
                    <th>{t('admin.vacancies.table.location', 'Location / Salary')}</th>
                    <th>{t('admin.vacancies.table.deadline', 'Deadline')}</th>
                    <th>{t('admin.vacancies.table.applicants', 'Applicants')}</th>
                    <th>{t('admin.vacancies.table.status', 'Status')}</th>
                    <th style={{ textAlign: 'right' }}>{t('admin.vacancies.table.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedVacancies.map((vacancy) => {
                  const isSelected = selectedIds.has(vacancy.id);
                  const deadlineDate = vacancy.deadline ? new Date(vacancy.deadline) : null;
                  const isExpired = deadlineDate !== null && deadlineDate < new Date();
                  const effectiveStatus = (vacancy.status === 'published' && isExpired) ? 'closed' : vacancy.status;
                  const status = getStatusBadge(effectiveStatus);
                  const daysLeft = deadlineDate ? Math.ceil((deadlineDate - new Date()) / (1000 * 60 * 60 * 24)) : null;
                  const isUrgent = !isExpired && daysLeft !== null && daysLeft > 0 && daysLeft <= 7;

                  return (
                    <tr
                      key={vacancy.id}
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
                          onChange={() => handleToggleSelect(vacancy.id)}
                          aria-label={`Select ${vacancy.title}`}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                        />
                      </td>
                      <td>
                        <div style={{ fontWeight: 600, color: '#030359' }}>{vacancy.title}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4 }}>{vacancy.location}</div>
                      </td>
                      <td>
                        <span style={{
                          fontSize: '0.82rem',
                          padding: '4px 8px',
                          borderRadius: 4,
                          backgroundColor: '#f1f5f9',
                          color: '#475569',
                        }}>
                          {vacancy.department}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {vacancy.salary ? (
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <DollarSign size={14} />
                            {vacancy.salary}
                          </span>
                        ) : '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: isExpired ? '#dc2626' : isUrgent ? '#dc2626' : '#64748b' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                          <Clock size={14} />
                          {vacancy.deadline ? formatDate(vacancy.deadline) : 'No deadline'}
                          {isExpired ? <span style={{ color: '#dc2626', fontWeight: 600, fontSize: '0.75rem' }}>(Passed)</span> : isUrgent && <span style={{ color: '#dc2626', fontWeight: 600 }}>⚠</span>}
                        </span>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontWeight: 600, color: '#030359' }}>
                          <Users size={14} color="#ff8a00" />
                          {vacancy.applicantsCount}
                        </div>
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
                            onClick={() => {
                              const isIntern = vacancy.type?.toLowerCase() === 'internship' || vacancy.department?.toLowerCase() === 'internship';
                              navigate(isIntern ? `/internships/${vacancy.id}/edit` : `/vacancies/${vacancy.id}/edit`, {
                                state: { isInternship: isIntern, from: isIntern ? '/internships' : '/vacancies' }
                              });
                            }}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => {
                              const isIntern = vacancy.type?.toLowerCase() === 'internship' || vacancy.department?.toLowerCase() === 'internship';
                              navigate(isIntern ? `/internships/${vacancy.id}/applicants` : `/vacancies/${vacancy.id}/applicants`);
                            }}
                            title={t('admin.vacancies.actions.viewApplicants', 'View Applicants')}
                          >
                            <Eye size={14} />
                            <span style={{ marginLeft: 6 }}>{t('admin.vacancies.actions.viewApplicants', 'View Applicants')}</span>
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDelete(vacancy.id)}
                            disabled={deleting === vacancy.id}
                            style={{ color: deleting === vacancy.id ? '#cbd5e1' : '#dc2626' }}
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

          {/* Vacancies Floating Bulk Action Bar */}
          <BulkActionBar
            selectedCount={selectedIds.size}
            singularLabel="vacancy"
            pluralLabel="vacancies"
            onClear={() => setSelectedIds(new Set())}
            loading={bulkActionLoading}
          >
            <button
              type="button"
              className="bulk-btn bulk-btn--success"
              onClick={handleBulkPublish}
              disabled={bulkActionLoading}
              title="Publish selected vacancies"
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
              title="Close selected vacancies"
            >
              <XCircle size={14} /> Close
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--secondary"
              onClick={handleBulkExport}
              disabled={bulkActionLoading}
              title="Export selected vacancies to CSV"
            >
              <Download size={14} /> Export CSV
            </button>
            <button
              type="button"
              className="bulk-btn bulk-btn--danger"
              onClick={handleBulkDelete}
              disabled={bulkActionLoading}
              title="Delete selected vacancies"
            >
              <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
            </button>
          </BulkActionBar>

          {/* Pagination Controls */}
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

              {/* Page Numbers */}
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
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#94a3b8' }}>{t('admin.vacancies.noItems', 'No vacancies match the current filters.')}</p>
          </div>
        )}

        <BulkImportModal
          isOpen={showBulkImport}
          onClose={() => setShowBulkImport(false)}
          title="Bulk Import Vacancies"
          itemType="vacancy"
          onImport={handleBulkImport}
        />
      </div>
    </div>
  );
}
