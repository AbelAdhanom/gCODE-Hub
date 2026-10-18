import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { 
  ArrowLeft, Download, CheckCircle, Clock, X, Eye, 
  Mail, Phone, Calendar, User, FileText, Briefcase, Trash2
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkActionBar from '../../components/common/BulkActionBar';
import { API_BASE_URL } from '../../services/api';
import { vacanciesApi } from '../../services/vacanciesApi';
import { formatDateTime } from '../../utils';

const normalizeStatus = (status) => {
  switch (status) {
    case 'submitted':
      return 'new';
    case 'under_review':
      return 'reviewed';
    case 'reviewed':
      return 'reviewed';
    case 'shortlisted':
      return 'shortlisted';
    case 'rejected':
      return 'rejected';
    default:
      return 'new';
  }
};

const apiStatusFor = (status) => ({
  new: 'submitted',
  reviewed: 'under_review',
  shortlisted: 'shortlisted',
  rejected: 'rejected',
  hired: 'hired',
}[status] || 'submitted');

export default function VacancyApplicantsPage() {
  const { t } = useTranslation();
  const { vacancyId } = useParams();
  const location = useLocation();
  const isInternshipApplicants = location.pathname.startsWith('/internships/');
  const managementPath = isInternshipApplicants ? '/internships' : '/vacancies';
  const managementLabel = isInternshipApplicants ? t('admin.internships.management', 'Internship Management') : t('admin.vacancies.management', 'Vacancies');
  const [vacancy, setVacancy] = useState(null);
  const [vacancyApplicants, setVacancyApplicants] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedApplicantIds, setSelectedApplicantIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem('admin_auth_token');
      if (!token) {
        setVacancy(null);
        setVacancyApplicants([]);
        setLoading(false);
        return;
      }

      try {
        const [vacancyRes, applicantsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!vacancyRes.ok) throw new Error('Failed to load vacancy');
        if (!applicantsRes.ok) throw new Error('Failed to load applicants');

        const vacancyPayload = await vacancyRes.json();
        const applicantsPayload = await applicantsRes.json();

        const vacancyData = vacancyPayload?.data ?? vacancyPayload;
        const applicantsData = applicantsPayload?.data?.data ?? applicantsPayload?.data ?? [];

        const mappedApplicants = applicantsData.map((applicant) => ({
          id: applicant.id,
          name: applicant.user?.fullName || applicant.user?.email || 'Applicant',
          email: applicant.user?.email || '',
          phone: applicant.user?.profile?.phone || 'N/A',
          experience: applicant.user?.profile?.bio || 'N/A',
          appliedDate: applicant.appliedAt || applicant.createdAt || new Date().toISOString(),
          status: normalizeStatus(applicant.status),
          resume: applicant.cvUrl || 'CV',
          rawStatus: applicant.status,
          coverLetter: applicant.coverLetter || '',
          user: applicant.user,
          vacancyId: applicant.vacancyId,
        }));

        setVacancy(vacancyData);
        setVacancyApplicants(mappedApplicants);
        setSelectedApplicant((prev) => prev && mappedApplicants.find(item => item.id === prev.id) ? prev : null);

        // Mark applicants as seen for notification badge
        if (vacancyId) {
          try {
            const SEEN_KEY = 'gcode_seen_internship_applicants';
            const seen = JSON.parse(localStorage.getItem(SEEN_KEY) || '{}');
            seen[vacancyId] = mappedApplicants.length;
            localStorage.setItem(SEEN_KEY, JSON.stringify(seen));
            window.dispatchEvent(new CustomEvent('gcode:seen_applicants_updated', { detail: { id: vacancyId, count: mappedApplicants.length } }));
          } catch (err) {
            console.error('Failed to update seen count:', err);
          }
        }
      } catch (error) {
        console.error('Error loading vacancy applicants:', error);
        setVacancy(null);
        setVacancyApplicants([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [vacancyId]);

  // Close modal on Escape key
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') {
        setSelectedApplicant(null);
      }
    };
    if (selectedApplicant) {
      window.addEventListener('keydown', handleKeyDown);
    }
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [selectedApplicant]);

  if (!loading && !vacancy) return <Navigate to={managementPath} replace />;

  const filtered = useMemo(() => {
    return vacancyApplicants.filter((a) => {
      const matchSearch = !search || 
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [vacancyApplicants, search, statusFilter]);

  const exportApplicantsCsv = () => {
    const rows = filtered.length ? filtered : vacancyApplicants;
    const header = ['Name', 'Email', 'Phone', 'Experience', 'Applied Date', 'Status', 'Resume'];
    const csv = [
      header.join(','),
      ...rows.map((item) => [
        `"${(item.name || '').replace(/"/g, '""')}"`,
        `"${(item.email || '').replace(/"/g, '""')}"`,
        `"${(item.phone || '').replace(/"/g, '""')}"`,
        `"${(item.experience || '').replace(/"/g, '""')}"`,
        `"${(item.appliedDate || '').replace(/"/g, '""')}"`,
        `"${(item.status || '').replace(/"/g, '""')}"`,
        `"${(item.resume || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(vacancy?.title || 'vacancy-applicants').replace(/\s+/g, '-').toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const handleToggleSelect = (id) => {
    setSelectedApplicantIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllVisible = (e) => {
    if (e.target.checked) {
      const next = new Set(selectedApplicantIds);
      filtered.forEach(item => next.add(item.id));
      setSelectedApplicantIds(next);
    } else {
      setSelectedApplicantIds(new Set());
    }
  };

  const handleBulkStatus = async (statusKey) => {
    const count = selectedApplicantIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const apiStatus = apiStatusFor(statusKey);
      const ids = Array.from(selectedApplicantIds);
      await Promise.all(ids.map(id => vacanciesApi.updateApplicantStatus(id, apiStatus)));
      setVacancyApplicants(prev =>
        prev.map(app => selectedApplicantIds.has(app.id) ? { ...app, status: statusKey, rawStatus: apiStatus } : app)
      );
      setSelectedApplicantIds(new Set());
    } catch (err) {
      alert('Error updating applicant statuses: ' + (err.message || 'Unknown error'));
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExportSelectedCSV = () => {
    const list = vacancyApplicants.filter(a => selectedApplicantIds.has(a.id));
    if (list.length === 0) return;
    const header = ['Name', 'Email', 'Phone', 'Experience', 'Applied Date', 'Status', 'Resume URL'];
    const csv = [
      header.join(','),
      ...list.map(a => [
        `"${(a.name || '').replace(/"/g, '""')}"`,
        `"${(a.email || '').replace(/"/g, '""')}"`,
        `"${(a.phone || '').replace(/"/g, '""')}"`,
        `"${(a.experience || '').replace(/"/g, '""')}"`,
        `"${(a.appliedDate || '').replace(/"/g, '""')}"`,
        `"${(a.status || '').replace(/"/g, '""')}"`,
        `"${(a.resume || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `applicants-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    const count = selectedApplicantIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected applicant${count === 1 ? '' : 's'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedApplicantIds);
      await Promise.all(ids.map(id => vacanciesApi.deleteApplicant(id)));
      setVacancyApplicants(prev => prev.filter(app => !selectedApplicantIds.has(app.id)));
      setSelectedApplicantIds(new Set());
    } catch (err) {
      alert('Error deleting applicants: ' + (err.message || 'Unknown error'));
    } finally {
      setBulkActionLoading(false);
    }
  };

  const updateApplicantStatus = async (status) => {
    if (!selectedApplicant || status === selectedApplicant.status) return;

    setUpdatingStatus(true);
    setStatusError('');
    try {
      const response = await vacanciesApi.updateApplicantStatus(selectedApplicant.id, apiStatusFor(status));
      const updated = response?.data;
      const nextStatus = normalizeStatus(updated?.status || apiStatusFor(status));
      const applyUpdate = (applicant) => applicant.id === selectedApplicant.id
        ? { ...applicant, status: nextStatus, rawStatus: updated?.status || apiStatusFor(status) }
        : applicant;

      setVacancyApplicants((current) => current.map(applyUpdate));
      setSelectedApplicant((current) => current ? applyUpdate(current) : current);
    } catch (error) {
      setStatusError(error.message || 'Unable to update this application status.');
    } finally {
      setUpdatingStatus(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'shortlisted': return <CheckCircle size={14} color="#10b981" />;
      case 'reviewed': return <Clock size={14} color="#f59e0b" />;
      case 'rejected': return <X size={14} color="#ef4444" />;
      default: return <Clock size={14} color="#64748b" />;
    }
  };

  const handleDownloadResume = (resume) => {
    if (!resume || resume === 'CV') return;

    const trimmed = String(resume).trim();
    const looksLikeDocument = trimmed.startsWith('data:') || /\.(pdf|doc|docx|odt|rtf)$/i.test(trimmed) || trimmed.includes('application/pdf') || trimmed.includes('application/msword') || trimmed.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document');

    if (!looksLikeDocument) {
      window.open(trimmed, '_blank', 'noopener,noreferrer');
      return;
    }

    const link = document.createElement('a');
    link.href = trimmed;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = 'resume';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasDownloadableResume = (resume) => {
    if (!resume || resume === 'CV') return false;
    const trimmed = String(resume).trim();
    return trimmed.startsWith('data:') || /\.(pdf|doc|docx|odt|rtf)$/i.test(trimmed) || trimmed.includes('application/pdf') || trimmed.includes('application/msword') || trimmed.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  };

  const statusStats = {
    new: vacancyApplicants.filter(a => a.status === 'new').length,
    reviewed: vacancyApplicants.filter(a => a.status === 'reviewed').length,
    shortlisted: vacancyApplicants.filter(a => a.status === 'shortlisted').length,
    rejected: vacancyApplicants.filter(a => a.status === 'rejected').length,
  };

  return (
    <div style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: isInternshipApplicants ? t('admin.internships.applicantsBadge', 'INTERNSHIP APPLICANTS') : t('admin.vacancies.applicantsBadge', 'APPLICANTS'), className: 'badge-orange' }}
          title={vacancy?.title || t('admin.vacancies.applicantsTitle', 'Applicants')}
          subtitle={vacancy ? t('admin.vacancies.applicantsSubtitle', { count: vacancy.applicantCount ?? vacancyApplicants.length, department: vacancy.department || t('common.department', 'department'), defaultValue: `${vacancy.applicantCount ?? vacancyApplicants.length} applicants for ${vacancy.department || 'department'}` }) : t('admin.vacancies.loadingApplicants', 'Loading applicants...')}
        >
          <button className="btn btn-primary btn-sm" onClick={exportApplicantsCsv} disabled={!vacancyApplicants.length}>
            {t('admin.vacancies.exportCsv', 'Export CSV')}
          </button>
          <Link to={managementPath} className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> {t('common.backTo', 'Back to')} {managementLabel}</Link>
          <Link to="/" className="btn btn-ghost btn-sm">&larr; {t('admin.dashboard.title', 'Dashboard')}</Link>
        </PageHeader>

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#64748b' }}>{t('admin.vacancies.loadingApplicants', 'Loading applicants...')}</p>
          </div>
        ) : (
          <>
            {/* ── Status Metrics Cards ── */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: t('admin.vacancies.statusLabels.new', 'New'), count: statusStats.new, color: '#64748b' },
                { label: t('admin.vacancies.statusLabels.reviewed', 'Reviewed'), count: statusStats.reviewed, color: '#f59e0b' },
                { label: t('admin.vacancies.statusLabels.shortlisted', 'Shortlisted'), count: statusStats.shortlisted, color: '#10b981' },
                { label: t('admin.vacancies.statusLabels.rejected', 'Rejected'), count: statusStats.rejected, color: '#ef4444' },
              ].map(({ label, count, color }) => (
                <div key={label} className="card" style={{ padding: 20, textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 8 }}>
                    {label}
                  </p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color, lineHeight: 1 }}>
                    {count}
                  </p>
                </div>
              ))}
            </div>

            {/* ── Search & Filter Controls ── */}
            <div className="admin-course-filters" style={{ marginBottom: 24 }}>
              <SearchBar 
                value={search} 
                onChange={setSearch} 
                placeholder={t('admin.vacancies.searchApplicants', 'Search applicants by name or email…')} 
                style={{ flex: 1, minWidth: 300 }}
              />
              <div className="tab-bar">
                {[
                  { key: 'all', label: t('admin.vacancies.tabs.all', 'All') },
                  { key: 'new', label: t('admin.vacancies.statusLabels.new', 'New') },
                  { key: 'reviewed', label: t('admin.vacancies.statusLabels.reviewed', 'Reviewed') },
                  { key: 'shortlisted', label: t('admin.vacancies.statusLabels.shortlisted', 'Shortlisted') },
                  { key: 'rejected', label: t('admin.vacancies.statusLabels.rejected', 'Rejected') },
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
                      {key === 'all' ? vacancyApplicants.length : statusStats[key]}
                    </span>
                  </button>
                ))}
              </div>
              {(search || statusFilter !== 'all') && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters}>{t('admin.vacancies.clearFilters', 'Clear filters')}</button>
              )}
            </div>

            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
              {t('admin.vacancies.showingApplicants', { shown: filtered.length, total: vacancyApplicants.length, defaultValue: `Showing ${filtered.length} of ${vacancyApplicants.length} applicants` })}
            </p>

            {/* ── Full Width Applicants Table ── */}
            {filtered.length > 0 ? (
              <>
                <div className="table-wrap admin-applicants-table-wrap">
                  <table className="admin-applicants-table">
                    <thead className="admin-applicants-table-head">
                      <tr>
                        <th style={{ width: 42, textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={filtered.length > 0 && filtered.every(a => selectedApplicantIds.has(a.id))}
                            onChange={handleSelectAllVisible}
                            aria-label="Select all applicants"
                            style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                          />
                        </th>
                        <th>{t('admin.vacancies.applicantTable.name', 'Applicant Name')}</th>
                        <th>{t('admin.vacancies.applicantTable.email', 'Email')}</th>
                        <th>{t('admin.vacancies.applicantTable.phone', 'Phone')}</th>
                        <th>{t('admin.vacancies.applicantTable.experience', 'Experience')}</th>
                        <th>{t('admin.vacancies.applicantTable.appliedDate', 'Applied Date')}</th>
                        <th>{t('admin.vacancies.applicantTable.status', 'Status')}</th>
                        <th>{t('admin.vacancies.applicantTable.resume', 'Resume')}</th>
                        <th style={{ textAlign: 'right' }}>{t('admin.vacancies.applicantTable.actions', 'Actions')}</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filtered.map(applicant => {
                        const isSelected = selectedApplicantIds.has(applicant.id);
                        return (
                          <tr
                            key={applicant.id}
                            style={{
                              background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                              transition: 'background 0.15s ease',
                            }}
                          >
                            <td style={{ textAlign: 'center' }}>
                              <input
                                type="checkbox"
                                checked={isSelected}
                                onChange={() => handleToggleSelect(applicant.id)}
                                aria-label={`Select ${applicant.name}`}
                                style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                              />
                            </td>
                            <td>
                              <div style={{ fontWeight: 600, color: '#030359' }}>{applicant.name}</div>
                            </td>
                            <td style={{ fontSize: '0.9rem', color: '#64748b' }}>{applicant.email}</td>
                            <td style={{ fontSize: '0.9rem', color: '#64748b' }}>{applicant.phone}</td>
                            <td style={{ fontSize: '0.9rem', color: '#030359', fontWeight: 600 }}>{applicant.experience}</td>
                            <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                              {formatDateTime(applicant.appliedDate).split(',')[0]}
                            </td>
                            <td>
                              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                                {getStatusIcon(applicant.status)}
                                <span className={`badge badge-${applicant.status === 'shortlisted' ? 'green' : applicant.status === 'reviewed' ? 'amber' : applicant.status === 'rejected' ? 'red' : 'slate'}`}>
                                  {applicant.status}
                                </span>
                              </div>
                            </td>
                            <td>
                              <button
                                className="btn btn-ghost btn-sm"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleDownloadResume(applicant.resume);
                                }}
                                disabled={!hasDownloadableResume(applicant.resume)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}
                              >
                                <Download size={12} /> {hasDownloadableResume(applicant.resume) ? t('admin.vacancies.applicantTable.resume', 'Resume') : 'CV'}
                              </button>
                            </td>
                            <td style={{ textAlign: 'right' }}>
                              <button
                                className="btn btn-primary btn-sm"
                                onClick={() => setSelectedApplicant(applicant)}
                                style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                              >
                                <Eye size={13} /> {t('admin.vacancies.applicantTable.viewDetail', 'View Detail')}
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                {/* Applicants Floating Bulk Action Bar */}
                <BulkActionBar
                  selectedCount={selectedApplicantIds.size}
                  singularLabel="applicant"
                  pluralLabel="applicants"
                  onClear={() => setSelectedApplicantIds(new Set())}
                  loading={bulkActionLoading}
                >
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--secondary"
                    onClick={() => handleBulkStatus('reviewed')}
                    disabled={bulkActionLoading}
                    title="Mark selected as Reviewed"
                  >
                    Reviewed
                  </button>
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--success"
                    onClick={() => handleBulkStatus('shortlisted')}
                    disabled={bulkActionLoading}
                    title="Shortlist selected applicants"
                  >
                    Shortlist
                  </button>
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--warning"
                    onClick={() => handleBulkStatus('rejected')}
                    disabled={bulkActionLoading}
                    title="Reject selected applicants"
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--success"
                    onClick={() => handleBulkStatus('hired')}
                    disabled={bulkActionLoading}
                    title="Mark selected applicants as Hired"
                  >
                    Mark Hired
                  </button>
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--secondary"
                    onClick={handleBulkExportSelectedCSV}
                    disabled={bulkActionLoading}
                    title="Export selected applicants to CSV"
                  >
                    <Download size={14} /> Export CSV
                  </button>
                  <button
                    type="button"
                    className="bulk-btn bulk-btn--danger"
                    onClick={handleBulkDelete}
                    disabled={bulkActionLoading}
                    title="Delete selected applicants"
                  >
                    <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
                  </button>
                </BulkActionBar>
              </>
            ) : (
              <div className="card" style={{ padding: 40, textAlign: 'center' }}>
                <p style={{ color: '#64748b' }}>{t('admin.vacancies.noApplicantsMatch', 'No applicants match your filters.')}</p>
                <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ marginTop: 16 }}>
                  {t('admin.vacancies.clearFilters', 'Clear filters')}
                </button>
              </div>
            )}
          </>
        )}

        {/* ── View Detail Modal Dialog ── */}
        {selectedApplicant && (
          <div 
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: 'rgba(15, 23, 42, 0.65)',
              backdropFilter: 'blur(4px)',
              zIndex: 1000,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: 20
            }}
            onClick={() => setSelectedApplicant(null)}
          >
            <div 
              style={{
                backgroundColor: '#ffffff',
                borderRadius: 16,
                boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)',
                width: '100%',
                maxWidth: 620,
                maxHeight: '90vh',
                display: 'flex',
                flexDirection: 'column',
                overflow: 'hidden',
                border: '1px solid #e2e8f0',
                animation: 'modalFadeIn 0.2s ease-out'
              }}
              onClick={(e) => e.stopPropagation()}
            >
              {/* Modal Header */}
              <div style={{
                padding: '20px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                background: '#f8fafc'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 44,
                    height: 44,
                    borderRadius: 10,
                    background: '#fff7ed',
                    border: '1px solid #fed7aa',
                    color: '#ea580c',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}>
                    <User size={22} />
                  </div>
                  <div>
                    <h3 style={{ margin: 0, fontSize: '1.2rem', color: '#0f172a', fontWeight: 700 }}>
                      {selectedApplicant.name}
                    </h3>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 4 }}>
                      <span className={`badge badge-${selectedApplicant.status === 'shortlisted' ? 'green' : selectedApplicant.status === 'reviewed' ? 'amber' : selectedApplicant.status === 'rejected' ? 'red' : 'slate'}`}>
                        {selectedApplicant.status}
                      </span>
                      <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                        Applied {formatDateTime(selectedApplicant.appliedDate)}
                      </span>
                    </div>
                  </div>
                </div>

                <button
                  onClick={() => setSelectedApplicant(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: 6,
                    borderRadius: 6,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center'
                  }}
                  title="Close (Esc)"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '24px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Contact & Meta Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: '1fr 1fr',
                  gap: 14,
                  background: '#f8fafc',
                  border: '1px solid #e2e8f0',
                  borderRadius: 12,
                  padding: 16
                }}>
                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 4 }}>
                      {t('admin.vacancies.applicantDetail.email', 'Email')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', color: '#0f172a', fontWeight: 600 }}>
                      <Mail size={14} color="#ea580c" />
                      <a href={`mailto:${selectedApplicant.email}`} style={{ color: 'inherit', textDecoration: 'none' }}>
                        {selectedApplicant.email}
                      </a>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 4 }}>
                      {t('admin.vacancies.applicantDetail.phone', 'Phone')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', color: '#0f172a', fontWeight: 600 }}>
                      <Phone size={14} color="#ea580c" />
                      <span>{selectedApplicant.phone}</span>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 4 }}>
                      {t('admin.vacancies.applicantDetail.experience', 'Experience')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', color: '#0f172a', fontWeight: 600 }}>
                      <Briefcase size={14} color="#ea580c" />
                      <span>{selectedApplicant.experience}</span>
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 4 }}>
                      {t('admin.vacancies.applicantDetail.submissionTime', 'Submission Time')}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.88rem', color: '#0f172a', fontWeight: 600 }}>
                      <Calendar size={14} color="#ea580c" />
                      <span>{formatDateTime(selectedApplicant.appliedDate).split(',')[0]}</span>
                    </div>
                  </div>
                </div>

                {/* Status Update Control */}
                <div>
                  <label style={{ display: 'block', fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 6 }}>
                    {t('admin.vacancies.applicantDetail.applicationStatus', 'Application Status')}
                  </label>
                  <select
                    className="select"
                    value={selectedApplicant.status}
                    disabled={updatingStatus}
                    onChange={(event) => updateApplicantStatus(event.target.value)}
                    style={{ width: '100%', padding: '10px 14px', borderRadius: 8, borderColor: '#cbd5e1' }}
                  >
                    <option value="new">{t('admin.vacancies.statusLabels.new', 'New')}</option>
                    <option value="reviewed">{t('admin.vacancies.statusLabels.underReview', 'Under review')}</option>
                    <option value="shortlisted">{t('admin.vacancies.statusLabels.shortlisted', 'Shortlisted')}</option>
                    <option value="rejected">{t('admin.vacancies.statusLabels.rejected', 'Rejected')}</option>
                    <option value="hired">{t('admin.vacancies.statusLabels.hired', 'Hired')}</option>
                  </select>
                  {statusError && <p className="error-msg mt-4">{statusError}</p>}
                </div>

                {/* Cover Letter */}
                {selectedApplicant.coverLetter && (
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: '0.78rem', textTransform: 'uppercase', letterSpacing: '0.06em', color: '#64748b', fontWeight: 700, marginBottom: 6 }}>
                      <FileText size={14} /> {t('admin.vacancies.applicantDetail.coverLetter', 'Cover Letter')}
                    </div>
                    <div style={{
                      padding: 16,
                      background: '#f8fafc',
                      border: '1px solid #e2e8f0',
                      borderRadius: 10,
                      color: '#334155',
                      fontSize: '0.9rem',
                      lineHeight: 1.65,
                      whiteSpace: 'pre-wrap',
                      maxHeight: 220,
                      overflowY: 'auto'
                    }}>
                      {selectedApplicant.coverLetter}
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div style={{
                padding: '16px 24px',
                borderTop: '1px solid #e2e8f0',
                background: '#f8fafc',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}>
                <button
                  className="btn btn-ghost btn-sm"
                  onClick={() => setSelectedApplicant(null)}
                >
                  {t('common.close', 'Close')}
                </button>

                <button
                  className="btn btn-primary btn-sm"
                  onClick={() => handleDownloadResume(selectedApplicant.resume)}
                  disabled={!hasDownloadableResume(selectedApplicant.resume)}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <Download size={14} /> {t('admin.vacancies.applicantDetail.downloadResume', 'Download Resume')}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
