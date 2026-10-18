import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Eye, Pencil, Plus, RefreshCw, Users, ChevronLeft, ChevronRight,
  Building2, Calendar, MapPin, TrendingUp, Clock, CheckCircle,
  XCircle, Briefcase, Download, Search, Filter, BarChart2,
  Star, AlertCircle, ExternalLink, Trash2
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import BulkImportModal from '../../components/admin/BulkImportModal';
import BulkActionBar from '../../components/common/BulkActionBar';
import { vacanciesApi } from '../../services/vacanciesApi';
import { bulkImportService } from '../../services/bulkImportService';
import { API_BASE_URL } from '../../services/api';
import { formatDate } from '../../utils';
import { useTranslation } from 'react-i18next';

const ITEMS_PER_PAGE = 3;

/* ─── Status badge helper ─────────────────────────────────────────────── */
function StatusBadge({ status }) {
  const map = {
    published: { cls: 'badge-green',  label: 'Published' },
    draft:     { cls: 'badge-slate',  label: 'Draft'     },
    closed:    { cls: 'badge-red',    label: 'Closed'    },
  };
  const { cls, label } = map[status] || { cls: 'badge-slate', label: status };
  return <span className={`badge ${cls}`}>{label}</span>;
}

/* ─── Stat Card ───────────────────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, color = '#f27c22' }) {
  return (
    <div className="im-stat-card">
      <div className="im-stat-icon" style={{ background: `${color}18`, color }}>{icon}</div>
      <div>
        <div className="im-stat-value">{value}</div>
        <div className="im-stat-label">{label}</div>
        {sub && <div className="im-stat-sub">{sub}</div>}
      </div>
    </div>
  );
}

const SEEN_INTERNSHIP_APPLICANTS_KEY = 'gcode_seen_internship_applicants';

function getSeenApplicantCounts() {
  try {
    return JSON.parse(localStorage.getItem(SEEN_INTERNSHIP_APPLICANTS_KEY) || '{}');
  } catch {
    return {};
  }
}

function saveSeenApplicantCount(id, count) {
  try {
    const current = getSeenApplicantCounts();
    current[id] = count;
    localStorage.setItem(SEEN_INTERNSHIP_APPLICANTS_KEY, JSON.stringify(current));
    window.dispatchEvent(new CustomEvent('gcode:seen_applicants_updated', { detail: { id, count } }));
  } catch (err) {
    console.error('Failed to save seen applicant count:', err);
  }
}

/* ─── Internship Row Card ─────────────────────────────────────────────── */
function InternshipCard({
  internship,
  newApplicantCount = 0,
  onViewApplicants,
  onEdit,
  onDelete,
  deletingId,
  isSelected,
  onToggleSelect,
}) {
  const isExpired = internship.deadline && new Date(internship.deadline) < new Date();
  const daysLeft = internship.deadline
    ? Math.max(0, Math.ceil((new Date(internship.deadline) - new Date()) / 86400000))
    : null;

  return (
    <div className={`im-card ${isSelected ? 'is-selected' : ''}`}>
      <div className="im-card__top">
        <div style={{ display: 'flex', alignItems: 'center', paddingTop: 2 }}>
          <input
            type="checkbox"
            checked={Boolean(isSelected)}
            onChange={() => onToggleSelect(internship.id)}
            aria-label={`Select ${internship.title}`}
            style={{ cursor: 'pointer', width: 17, height: 17, accentColor: '#ff8a00' }}
          />
        </div>
        {internship.imageUrl && (
          <img
            src={internship.imageUrl}
            alt={internship.title}
            className="im-card__thumb"
            onError={e => { e.target.style.display = 'none'; }}
          />
        )}
        {!internship.imageUrl && (
          <div className="im-card__thumb im-card__thumb--placeholder">
            <Briefcase size={22} />
          </div>
        )}
        <div className="im-card__info">
          <div className="im-card__header-row">
            <strong className="im-card__title">{internship.title}</strong>
            <StatusBadge status={internship.status} />
          </div>
          <div className="im-card__meta">
            {internship.department && (
              <span><Building2 size={13} /> {internship.department}</span>
            )}
            {internship.location && (
              <span><MapPin size={13} /> {internship.location}</span>
            )}
            {internship.deadline && (
              <span className={isExpired ? 'im-meta--expired' : daysLeft <= 7 ? 'im-meta--urgent' : ''}>
                <Calendar size={13} />
                {isExpired
                  ? 'Expired'
                  : daysLeft === 0
                    ? 'Closes today!'
                    : `${daysLeft}d left`}
              </span>
            )}
          </div>
        </div>
      </div>

      <div className="im-card__stats">
        <div className="im-card__stat">
          <Users size={15} color="#f27c22" />
          <span><strong>{internship.applicantCount || 0}</strong> applicants</span>
        </div>
        {internship.deadline && (
          <div className="im-card__stat">
            <Clock size={15} color="#64748b" />
            <span>Deadline: {formatDate(internship.deadline)}</span>
          </div>
        )}
      </div>

      <div className="im-card__actions">
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => onEdit(internship.id)}
        >
          <Pencil size={14} /> Edit
        </button>
        <button
          className="btn btn-secondary btn-sm"
          onClick={() => onViewApplicants(internship.id, internship.applicantCount)}
          disabled={internship.status === 'draft'}
          title={internship.status === 'draft' ? 'Publish internship to view applicants' : ''}
          style={{ position: 'relative' }}
        >
          <Eye size={14} /> View Applicants
          {newApplicantCount > 0 && (
            <span
              className="im-applicant-count"
              title={`${newApplicantCount} new applicant${newApplicantCount > 1 ? 's' : ''}`}
            >
              {newApplicantCount}
            </span>
          )}
        </button>
        <button
          className="btn btn-ghost btn-sm"
          style={{ color: '#dc2626' }}
          onClick={() => onDelete(internship.id, internship.title)}
          disabled={deletingId === internship.id}
          title="Delete internship"
        >
          <Trash2 size={14} /> {deletingId === internship.id ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </div>
  );
}

/* ─── Main Component ──────────────────────────────────────────────────── */
export default function InternshipManagementPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [viewMode, setViewMode] = useState('cards'); // 'cards' | 'table'
  const [activeTab, setActiveTab] = useState('internships'); // 'internships' | 'applications'
  const [deletingId, setDeletingId] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);
  const [seenApplicantCounts, setSeenApplicantCounts] = useState(getSeenApplicantCounts);

  useEffect(() => {
    const handler = () => {
      setSeenApplicantCounts(getSeenApplicantCounts());
    };
    window.addEventListener('gcode:seen_applicants_updated', handler);
    window.addEventListener('storage', handler);
    window.addEventListener('focus', handler);
    return () => {
      window.removeEventListener('gcode:seen_applicants_updated', handler);
      window.removeEventListener('storage', handler);
      window.removeEventListener('focus', handler);
    };
  }, []);

  const handleViewApplicants = (internshipId, totalCount) => {
    saveSeenApplicantCount(internshipId, totalCount ?? 0);
    setSeenApplicantCounts(prev => ({ ...prev, [internshipId]: totalCount ?? 0 }));
    navigate(`/internships/${internshipId}/applicants`);
  };

  const getNewApplicantCount = (internship) => {
    const total = internship.applicantCount || 0;
    const seen = seenApplicantCounts[internship.id];
    if (seen !== undefined) {
      return Math.max(0, total - seen);
    }
    return total;
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) {
        next.delete(id);
      } else {
        next.add(id);
      }
      return next;
    });
  };

  const handleSelectAllVisible = (e) => {
    if (e.target.checked) {
      const next = new Set(selectedIds);
      paginated.forEach(item => next.add(item.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginated.forEach(item => next.delete(item.id));
      setSelectedIds(next);
    }
  };

  const handleSelectAllMatching = () => {
    const next = new Set(selectedIds);
    filtered.forEach(item => next.add(item.id));
    setSelectedIds(next);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected internship ${count === 1 ? 'programme' : 'programmes'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => vacanciesApi.deleteVacancy(id)));
      setInternships(prev => prev.filter(item => !selectedIds.has(item.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error deleting selected items: ' + (err.message || 'Unknown error'));
      await loadInternships();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkPublish = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => vacanciesApi.publishVacancy(id)));
      setInternships(prev =>
        prev.map(item => selectedIds.has(item.id) ? { ...item, status: 'published' } : item)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error publishing selected items: ' + (err.message || 'Unknown error'));
      await loadInternships();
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
      setInternships(prev =>
        prev.map(item => selectedIds.has(item.id) ? { ...item, status: 'draft' } : item)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error updating selected items to draft: ' + (err.message || 'Unknown error'));
      await loadInternships();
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
      setInternships(prev =>
        prev.map(item => selectedIds.has(item.id) ? { ...item, status: 'closed' } : item)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error closing selected items: ' + (err.message || 'Unknown error'));
      await loadInternships();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const itemsToExport = internships.filter(item => selectedIds.has(item.id));
    if (itemsToExport.length === 0) return;
    const header = ['Title', 'Department', 'Location', 'Status', 'Deadline', 'Applicants', 'Created At'];
    const csv = [
      header.join(','),
      ...itemsToExport.map(i => [
        `"${(i.title || '').replace(/"/g, '""')}"`,
        `"${(i.department || '').replace(/"/g, '""')}"`,
        `"${(i.location || '').replace(/"/g, '""')}"`,
        `"${(i.status || '').replace(/"/g, '""')}"`,
        `"${(i.deadline || '').replace(/"/g, '""')}"`,
        i.applicantCount || 0,
        `"${(i.createdAt || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `internships-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleDelete = async (id, title) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${title || 'this internship'}"? This action cannot be undone.`
    );
    if (!confirmed) return;

    setDeletingId(id);
    try {
      await vacanciesApi.deleteVacancy(id);
      setInternships(prev => prev.filter(item => item.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      alert('Failed to delete internship: ' + (err.message || 'Unknown error'));
    } finally {
      setDeletingId(null);
    }
  };

  /* applications tab state */
  const [applications, setApplications] = useState([]);
  const [appsLoading, setAppsLoading] = useState(false);
  const [appsError, setAppsError] = useState('');
  const [appSearch, setAppSearch] = useState('');
  const [appStatusFilter, setAppStatusFilter] = useState('all');
  const [appsPage, setAppsPage] = useState(1);
  const APPS_PER_PAGE = 8;
  const [selectedAppIds, setSelectedAppIds] = useState(new Set());
  const [bulkAppLoading, setBulkAppLoading] = useState(false);

  const handleToggleAppSelect = (id) => {
    setSelectedAppIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllAppsVisible = (e) => {
    if (e.target.checked) {
      const next = new Set(selectedAppIds);
      paginatedApps.forEach(item => next.add(item.id));
      setSelectedAppIds(next);
    } else {
      const next = new Set(selectedAppIds);
      paginatedApps.forEach(item => next.delete(item.id));
      setSelectedAppIds(next);
    }
  };

  const handleSelectAllAppsMatching = () => {
    const next = new Set(selectedAppIds);
    filteredApps.forEach(item => next.add(item.id));
    setSelectedAppIds(next);
  };

  const handleBulkAppStatus = async (newStatus) => {
    const count = selectedAppIds.size;
    if (count === 0) return;

    setBulkAppLoading(true);
    try {
      const ids = Array.from(selectedAppIds);
      await Promise.all(ids.map(id => vacanciesApi.updateApplicantStatus(id, newStatus)));
      setApplications(prev =>
        prev.map(app => selectedAppIds.has(app.id) ? { ...app, status: newStatus } : app)
      );
      setSelectedAppIds(new Set());
    } catch (err) {
      alert('Error updating application status: ' + (err.message || 'Unknown error'));
      await loadApplications();
    } finally {
      setBulkAppLoading(false);
    }
  };

  const handleBulkAppExportCSV = () => {
    const rows = applications.filter(a => selectedAppIds.has(a.id));
    if (rows.length === 0) return;
    const header = ['Name', 'Email', 'Phone', 'Internship', 'Status', 'Applied Date', 'CV URL'];
    const csv = [
      header.join(','),
      ...rows.map(a => [
        `"${(a.user?.fullName || '').replace(/"/g, '""')}"`,
        `"${(a.user?.email || '').replace(/"/g, '""')}"`,
        `"${(a.user?.profile?.phone || '').replace(/"/g, '""')}"`,
        `"${(a.vacancy?.title || '').replace(/"/g, '""')}"`,
        `"${(a.status || '').replace(/"/g, '""')}"`,
        `"${(a.appliedAt || a.createdAt || '').replace(/"/g, '""')}"`,
        `"${(a.cvUrl || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `applications-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkAppDelete = async () => {
    const count = selectedAppIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected application${count === 1 ? '' : 's'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkAppLoading(true);
    try {
      const ids = Array.from(selectedAppIds);
      await Promise.all(ids.map(id => vacanciesApi.deleteApplicant(id)));
      setApplications(prev => prev.filter(app => !selectedAppIds.has(app.id)));
      setSelectedAppIds(new Set());
    } catch (err) {
      alert('Error deleting applications: ' + (err.message || 'Unknown error'));
      await loadApplications();
    } finally {
      setBulkAppLoading(false);
    }
  };

  const loadInternships = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await vacanciesApi.getInternships({ limit: 100 });
      const data = response?.data?.data ?? response?.data ?? [];
      setInternships(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message || 'Failed to load internship programmes.');
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  const loadApplications = async () => {
    try {
      setAppsLoading(true);
      setAppsError('');
      const token = localStorage.getItem('admin_auth_token') || '';
      const res = await fetch(`${API_BASE_URL}/v1/admin/vacancies/all/applicants?limit=200`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const payload = await res.json();
      const data = payload?.data?.data ?? payload?.data ?? [];
      // filter to internship applicants only
      const internshipIds = new Set(internships.map(i => i.id));
      const filtered = Array.isArray(data)
        ? data.filter(a => internshipIds.has(a.vacancyId))
        : [];
      setApplications(filtered);
    } catch (err) {
      // Try per-internship if bulk fails
      try {
        const token = localStorage.getItem('admin_auth_token') || '';
        const results = await Promise.allSettled(
          internships.slice(0, 20).map(i =>
            fetch(`${API_BASE_URL}/v1/admin/vacancies/${i.id}/applicants`, {
              headers: { Authorization: `Bearer ${token}` },
            }).then(r => r.json())
          )
        );
        const all = [];
        results.forEach(r => {
          if (r.status === 'fulfilled') {
            const d = r.value?.data?.data ?? r.value?.data ?? [];
            if (Array.isArray(d)) all.push(...d);
          }
        });
        setApplications(all);
      } catch {
        setAppsError('Could not load applications.');
      }
    } finally {
      setAppsLoading(false);
    }
  };

  useEffect(() => { loadInternships(); }, []);

  useEffect(() => {
    if (activeTab === 'applications' && internships.length > 0) {
      loadApplications();
    }
  }, [activeTab, internships.length]);

  const departments = useMemo(() => {
    const depts = new Set(internships.map(i => i.department || 'General'));
    return ['all', ...Array.from(depts).sort()];
  }, [internships]);

  const filtered = useMemo(() => internships.filter(internship => {
    const term = search.toLowerCase();
    const matchSearch = !term || internship.title?.toLowerCase().includes(term) || internship.department?.toLowerCase().includes(term) || internship.location?.toLowerCase().includes(term);
    const matchStatus = statusFilter === 'all' || internship.status === statusFilter;
    const matchDept = departmentFilter === 'all' || internship.department === departmentFilter;
    return matchSearch && matchStatus && matchDept;
  }), [internships, search, statusFilter, departmentFilter]);

  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginated = filtered.slice((currentPage - 1) * ITEMS_PER_PAGE, currentPage * ITEMS_PER_PAGE);

  useEffect(() => { setCurrentPage(1); }, [search, statusFilter, departmentFilter]);

  /* ── Stats ── */
  const stats = useMemo(() => ({
    total:       internships.length,
    published:   internships.filter(i => i.status === 'published').length,
    draft:       internships.filter(i => i.status === 'draft').length,
    closed:      internships.filter(i => i.status === 'closed').length,
    applicants:  internships.reduce((s, i) => s + (i.applicantCount || 0), 0),
  }), [internships]);

  /* ── Applications filtering ── */
  const filteredApps = useMemo(() => {
    const term = appSearch.toLowerCase();
    return applications.filter(a => {
      const name  = a.user?.fullName?.toLowerCase() || '';
      const email = a.user?.email?.toLowerCase() || '';
      const matchSearch = !term || name.includes(term) || email.includes(term);
      const matchStatus = appStatusFilter === 'all' || a.status === appStatusFilter;
      return matchSearch && matchStatus;
    });
  }, [applications, appSearch, appStatusFilter]);

  const totalAppsPages = Math.ceil(filteredApps.length / APPS_PER_PAGE);
  const paginatedApps = filteredApps.slice((appsPage - 1) * APPS_PER_PAGE, appsPage * APPS_PER_PAGE);

  const statusColorClass = (status) => ({
    submitted:    'badge-slate',
    under_review: 'badge-amber',
    shortlisted:  'badge-green',
    rejected:     'badge-red',
    hired:        'badge-green',
  }[status] || 'badge-slate');

  const handleBulkImport = async (file, preview) => {
    const result = await bulkImportService.importInternships(file, preview);
    loadInternships();
    return result;
  };

  /* ─── Export Applications CSV ─── */
  const exportApplicationsCSV = () => {
    const rows = filteredApps.length ? filteredApps : applications;
    const header = ['Name', 'Email', 'Phone', 'Internship', 'Status', 'Applied Date', 'CV URL'];
    const csv = [
      header.join(','),
      ...rows.map(a => [
        `"${(a.user?.fullName || '').replace(/"/g, '""')}"`,
        `"${(a.user?.email || '').replace(/"/g, '""')}"`,
        `"${(a.user?.profile?.phone || '').replace(/"/g, '""')}"`,
        `"${(a.vacancy?.title || '').replace(/"/g, '""')}"`,
        `"${(a.status || '').replace(/"/g, '""')}"`,
        `"${(a.appliedAt || a.createdAt || '').replace(/"/g, '""')}"`,
        `"${(a.cvUrl || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `internship-applications-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.internships.management', 'INTERNSHIPS'), className: 'badge-orange' }}
          title={t('admin.internships.title', 'Internship Management')}
          subtitle={t('admin.internships.subtitle', { total: stats.total, applicants: stats.applicants, defaultValue: `${stats.total} programmes · ${stats.applicants} total applicants` })}
        >
          <Link to="/internships/create" className="btn btn-primary btn-sm"><Plus size={14} /> {t('admin.internships.create', 'Create Internship')}</Link>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>📤 {t('admin.internships.bulkImport', 'Bulk Import')}</button>
          <button className="btn btn-ghost btn-sm" onClick={loadInternships} disabled={loading}><RefreshCw size={14} /> {t('admin.internships.refresh', 'Refresh')}</button>
        </PageHeader>

        {error && <div className="alert alert-error mb-24">{error}</div>}

        {/* ─── Stats Row ─── */}
        {!loading && (
          <div className="im-stats-row">
            <StatCard icon={<Briefcase size={20} />} label={t('admin.internships.stats.total', 'Total Programmes')}  value={stats.total}     color="#f27c22" />
            <StatCard icon={<CheckCircle size={20} />} label={t('admin.internships.stats.published', 'Published')}       value={stats.published} color="#16a34a" />
            <StatCard icon={<Clock size={20} />}       label={t('admin.internships.stats.draft', 'Draft')}           value={stats.draft}     color="#94a3b8" />
            <StatCard icon={<XCircle size={20} />}     label={t('admin.internships.stats.closed', 'Closed')}          value={stats.closed}    color="#dc2626" />
            <StatCard icon={<Users size={20} />}       label={t('admin.internships.stats.applicants', 'Total Applicants')} value={stats.applicants} color="#7c3aed" />
          </div>
        )}

        {/* ─── Tabs ─── */}
        <div className="im-tabs">
          <button
            className={`im-tab ${activeTab === 'internships' ? 'active' : ''}`}
            onClick={() => setActiveTab('internships')}
          >
            <Briefcase size={15} /> {t('admin.internships.tabs.programmes', 'Internship Programmes')}
            <span className="im-tab-count">{stats.total}</span>
          </button>
          <button
            className={`im-tab ${activeTab === 'applications' ? 'active' : ''}`}
            onClick={() => setActiveTab('applications')}
          >
            <Users size={15} /> {t('admin.internships.tabs.applications', 'All Applications')}
            <span className="im-tab-count">{stats.applicants}</span>
          </button>
        </div>

        {/* ════ INTERNSHIPS TAB ════ */}
        {activeTab === 'internships' && (
          <>
            {/* Filters */}
            <div className="im-filters">
              <div className="im-search-wrap">
                <Search size={15} className="im-search-icon" />
                <input
                  className="im-search-input"
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder={t('admin.internships.searchProgrammes', 'Search programmes, departments, locations…')}
                />
              </div>

              <select className="im-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="all">{t('admin.internships.filters.allStatus', 'All Status')}</option>
                <option value="published">{t('admin.internships.filters.published', 'Published')}</option>
                <option value="draft">{t('admin.internships.filters.draft', 'Draft')}</option>
                <option value="closed">{t('admin.internships.filters.closed', 'Closed')}</option>
              </select>

              <select className="im-select" value={departmentFilter} onChange={e => setDepartmentFilter(e.target.value)}>
                {departments.map(d => (
                  <option key={d} value={d}>{d === 'all' ? t('admin.internships.filters.allDepartments', 'All Departments') : d}</option>
                ))}
              </select>

              <div className="im-view-toggle">
                <button className={viewMode === 'cards' ? 'active' : ''} onClick={() => setViewMode('cards')} title="Card view">⊞</button>
                <button className={viewMode === 'table' ? 'active' : ''} onClick={() => setViewMode('table')} title="Table view">☰</button>
              </div>
            </div>

            <p className="im-count-label">
              {t('admin.internships.showing', { count: paginated.length, total: filtered.length, defaultValue: `Showing ${paginated.length} of ${filtered.length} programmes` })}
              {totalPages > 1 && <span> · {t('admin.internships.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>}
            </p>

            {/* Selection notification banner for paginated lists */}
            {paginated.length > 0 && paginated.every(item => selectedIds.has(item.id)) && filtered.length > paginated.length && (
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
                    <>All <strong>{filtered.length}</strong> matching programmes are selected.</>
                  ) : (
                    <>All <strong>{paginated.length}</strong> programmes on this page are selected.</>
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
                    Select all {filtered.length} matching programmes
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
              <div className="im-loading"><div className="spinner" /> {t('admin.internships.loading', 'Loading internships…')}</div>
            ) : paginated.length === 0 ? (
              <div className="im-empty">
                <Briefcase size={42} color="#cbd5e1" />
                <p>{t('admin.internships.noInternships', 'No internship programmes found.')}</p>
                <Link to="/internships/create" className="btn btn-primary mt-16"><Plus size={14} /> {t('admin.internships.create', 'Create Internship')}</Link>
              </div>
            ) : viewMode === 'cards' ? (
              <div className="im-cards-grid">
                {paginated.map(internship => (
                  <InternshipCard
                    key={internship.id}
                    internship={internship}
                    newApplicantCount={getNewApplicantCount(internship)}
                    onEdit={id => navigate(`/internships/${id}/edit`, { state: { isInternship: true, from: '/internships' } })}
                    onViewApplicants={(id, total) => handleViewApplicants(id, total)}
                    onDelete={handleDelete}
                    deletingId={deletingId}
                    isSelected={selectedIds.has(internship.id)}
                    onToggleSelect={handleToggleSelect}
                  />
                ))}
              </div>
            ) : (
              /* Table view */
              <div className="table-wrap">
                <table className="admin-course-table">
                  <thead className="admin-course-table-head">
                    <tr>
                      <th style={{ width: 42, textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={paginated.length > 0 && paginated.every(item => selectedIds.has(item.id))}
                          onChange={handleSelectAllVisible}
                          aria-label="Select all on this page"
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                        />
                      </th>
                      <th>{t('admin.internships.table.programme', 'Programme')}</th>
                      <th>{t('admin.internships.table.department', 'Department')}</th>
                      <th>{t('admin.internships.table.location', 'Location')}</th>
                      <th>{t('admin.internships.table.deadline', 'Deadline')}</th>
                      <th>{t('admin.internships.table.applicants', 'Applicants')}</th>
                      <th>{t('admin.internships.table.status', 'Status')}</th>
                      <th>{t('admin.internships.table.actions', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginated.map(internship => {
                      const isSelected = selectedIds.has(internship.id);
                      return (
                        <tr
                          key={internship.id}
                          style={{
                            background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                            transition: 'background 0.15s ease',
                          }}
                        >
                          <td style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={isSelected}
                              onChange={() => handleToggleSelect(internship.id)}
                              aria-label={`Select ${internship.title}`}
                              style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                            />
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              {internship.imageUrl && (
                                <img src={internship.imageUrl} alt={internship.title}
                                  style={{ width: 40, height: 40, objectFit: 'cover', borderRadius: 8, border: '1px solid #e2e8f0' }}
                                  onError={e => { e.target.style.display = 'none'; }}
                                />
                              )}
                              <div>
                                <strong style={{ color: '#030359' }}>{internship.title}</strong>
                              </div>
                            </div>
                          </td>
                          <td>{internship.department || '—'}</td>
                          <td>{internship.location || '—'}</td>
                          <td>
                            {internship.deadline ? (
                              <span style={{ color: new Date(internship.deadline) < new Date() ? '#dc2626' : 'inherit' }}>
                                {formatDate(internship.deadline)}
                              </span>
                            ) : '—'}
                          </td>
                          <td>
                            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                              <Users size={14} color="#f27c22" /> {internship.applicantCount || 0}
                            </span>
                          </td>
                          <td><StatusBadge status={internship.status} /></td>
                          <td>
                            <div style={{ display: 'flex', gap: 8 }}>
                              <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/internships/${internship.id}/edit`, { state: { isInternship: true, from: '/internships' } })}>
                                <Pencil size={14} /> {t('admin.internships.actions.edit', 'Edit')}
                              </button>
                              {(() => {
                                const newCount = getNewApplicantCount(internship);
                                return (
                                  <button
                                    className="btn btn-secondary btn-sm"
                                    onClick={() => handleViewApplicants(internship.id, internship.applicantCount)}
                                    style={{ position: 'relative' }}
                                  >
                                    <Eye size={14} /> {t('admin.internships.table.applicants', 'Applicants')}
                                    {newCount > 0 && (
                                      <span
                                        className="im-applicant-count"
                                        title={`${newCount} new applicant${newCount > 1 ? 's' : ''}`}
                                      >
                                        {newCount}
                                      </span>
                                    )}
                                  </button>
                                );
                              })()}
                              <button
                                className="btn btn-ghost btn-sm"
                                style={{ color: '#dc2626' }}
                                onClick={() => handleDelete(internship.id, internship.title)}
                                disabled={deletingId === internship.id}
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
            )}

            {/* Floating Bulk Action Bar */}
            <BulkActionBar
              selectedCount={selectedIds.size}
              singularLabel="programme"
              pluralLabel="programmes"
              onClear={() => setSelectedIds(new Set())}
              loading={bulkActionLoading}
            >
              <button
                type="button"
                className="bulk-btn bulk-btn--success"
                onClick={handleBulkPublish}
                disabled={bulkActionLoading}
                title="Publish selected programmes"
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
                title="Close selected programmes"
              >
                <XCircle size={14} /> Close
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkExport}
                disabled={bulkActionLoading}
                title="Export selected programmes to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--danger"
                onClick={handleBulkDelete}
                disabled={bulkActionLoading}
                title="Delete selected programmes"
              >
                <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
              </button>
            </BulkActionBar>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="im-pagination">
                <button onClick={() => setCurrentPage(p => Math.max(1, p - 1))} disabled={currentPage === 1} className="im-page-btn">
                  <ChevronLeft size={16} /> Previous
                </button>
                <div className="im-page-numbers">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(n => (
                    <button
                      key={n}
                      onClick={() => setCurrentPage(n)}
                      className={`im-page-num ${currentPage === n ? 'active' : ''}`}
                    >{n}</button>
                  ))}
                </div>
                <button onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))} disabled={currentPage === totalPages} className="im-page-btn">
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        {/* ════ APPLICATIONS TAB ════ */}
        {activeTab === 'applications' && (
          <>
            <div className="im-filters">
              <div className="im-search-wrap">
                <Search size={15} className="im-search-icon" />
                <input
                  className="im-search-input"
                  value={appSearch}
                  onChange={e => { setAppSearch(e.target.value); setAppsPage(1); }}
                  placeholder={t('admin.internships.searchApplications', 'Search by name or email…')}
                />
              </div>
              <select className="im-select" value={appStatusFilter} onChange={e => { setAppStatusFilter(e.target.value); setAppsPage(1); }}>
                <option value="all">{t('admin.internships.appFilters.allStatus', 'All Status')}</option>
                <option value="submitted">{t('admin.internships.appFilters.submitted', 'Submitted')}</option>
                <option value="under_review">{t('admin.internships.appFilters.underReview', 'Under Review')}</option>
                <option value="shortlisted">{t('admin.internships.appFilters.shortlisted', 'Shortlisted')}</option>
                <option value="rejected">{t('admin.internships.appFilters.rejected', 'Rejected')}</option>
                <option value="hired">{t('admin.internships.appFilters.hired', 'Hired')}</option>
              </select>
              <button className="btn btn-ghost btn-sm" onClick={exportApplicationsCSV} title="Export CSV">
                <Download size={14} /> {t('admin.internships.exportCsv', 'Export CSV')}
              </button>
              <button className="btn btn-ghost btn-sm" onClick={loadApplications} disabled={appsLoading}>
                <RefreshCw size={14} /> {t('admin.internships.refresh', 'Refresh')}
              </button>
            </div>

            {appsError && <div className="alert alert-error mb-24">{appsError}</div>}

            <p className="im-count-label">
              <strong>{t('admin.internships.appsShowing', { count: filteredApps.length, defaultValue: `${filteredApps.length} applications found` })}</strong>
            </p>

            {/* Selection notification banner for paginated applications */}
            {paginatedApps.length > 0 && paginatedApps.every(a => selectedAppIds.has(a.id)) && filteredApps.length > paginatedApps.length && (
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
                  {selectedAppIds.size >= filteredApps.length ? (
                    <>All <strong>{filteredApps.length}</strong> matching applications are selected.</>
                  ) : (
                    <>All <strong>{paginatedApps.length}</strong> applications on this page are selected.</>
                  )}
                </span>
                {selectedAppIds.size < filteredApps.length ? (
                  <button
                    type="button"
                    onClick={handleSelectAllAppsMatching}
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
                    Select all {filteredApps.length} matching applications
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => setSelectedAppIds(new Set())}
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

            {appsLoading ? (
              <div className="im-loading"><div className="spinner" /> {t('admin.internships.appsLoading', 'Loading applications…')}</div>
            ) : paginatedApps.length === 0 ? (
              <div className="im-empty">
                <Users size={42} color="#cbd5e1" />
                <p>{t('admin.internships.noApps', 'No applications found.')}</p>
                {internships.filter(i => i.status === 'published').length === 0 && (
                  <p style={{ fontSize: '0.84rem', color: '#94a3b8', marginTop: 8 }}>
                    {t('admin.internships.publishPrompt', 'Publish an internship to start receiving applications.')}
                  </p>
                )}
              </div>
            ) : (
              <div className="table-wrap">
                <table className="admin-course-table">
                  <thead className="admin-course-table-head">
                    <tr>
                      <th style={{ width: 42, textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={paginatedApps.length > 0 && paginatedApps.every(a => selectedAppIds.has(a.id))}
                          onChange={handleSelectAllAppsVisible}
                          aria-label="Select all applications on this page"
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                        />
                      </th>
                      <th>{t('admin.internships.appTable.applicant', 'Applicant')}</th>
                      <th>{t('admin.internships.appTable.internship', 'Internship')}</th>
                      <th>{t('admin.internships.appTable.applied', 'Applied')}</th>
                      <th>{t('admin.internships.appTable.status', 'Status')}</th>
                      <th>{t('admin.internships.appTable.actions', 'Actions')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {paginatedApps.map(app => {
                      const isAppSelected = selectedAppIds.has(app.id);
                      const name  = app.user?.fullName || app.user?.email || 'Applicant';
                      const email = app.user?.email || '';
                      const phone = app.user?.profile?.phone || '';
                      const internshipTitle = app.vacancy?.title || internships.find(i => i.id === app.vacancyId)?.title || '—';
                      const appliedAt = app.appliedAt || app.createdAt;
                      const hasCv = app.cvUrl && app.cvUrl !== '';
                      return (
                        <tr
                          key={app.id}
                          style={{
                            background: isAppSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                            transition: 'background 0.15s ease',
                          }}
                        >
                          <td style={{ textAlign: 'center' }}>
                            <input
                              type="checkbox"
                              checked={isAppSelected}
                              onChange={() => handleToggleAppSelect(app.id)}
                              aria-label={`Select ${name}`}
                              style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                            />
                          </td>
                          <td>
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div className="im-avatar">
                                {name.charAt(0).toUpperCase()}
                              </div>
                              <div>
                                <div style={{ fontWeight: 700, fontSize: '0.9rem', color: '#030359' }}>{name}</div>
                                <div style={{ fontSize: '0.78rem', color: '#64748b' }}>{email}</div>
                                {phone && <div style={{ fontSize: '0.76rem', color: '#94a3b8' }}>{phone}</div>}
                              </div>
                            </div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.88rem', fontWeight: 600, color: '#1e293b' }}>{internshipTitle}</div>
                            {app.vacancyId && (
                              <button
                                className="im-link-btn"
                                onClick={() => navigate(`/internships/${app.vacancyId}/applicants`)}
                              >
                                <ExternalLink size={11} /> {t('admin.internships.appTable.viewAllRole', 'View all for this role')}
                              </button>
                            )}
                          </td>
                          <td style={{ fontSize: '0.84rem', color: '#64748b' }}>
                            {appliedAt ? new Date(appliedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}
                          </td>
                          <td>
                            <span className={`badge ${statusColorClass(app.status)}`}>
                              {app.status?.replace('_', ' ') || 'submitted'}
                            </span>
                          </td>
                          <td>
                            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                              <button
                                className="btn btn-secondary btn-sm"
                                onClick={() => navigate(`/internships/${app.vacancyId}/applicants`)}
                              >
                                <Eye size={14} /> View
                              </button>
                              {hasCv && (
                                <a
                                  className="btn btn-ghost btn-sm"
                                  href={app.cvUrl}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  download
                                >
                                  <Download size={14} /> {t('admin.internships.actions.cv', 'CV')}
                                </a>
                              )}
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}

            {/* Applications Floating Bulk Action Bar */}
            <BulkActionBar
              selectedCount={selectedAppIds.size}
              singularLabel="application"
              pluralLabel="applications"
              onClear={() => setSelectedAppIds(new Set())}
              loading={bulkAppLoading}
            >
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={() => handleBulkAppStatus('under_review')}
                disabled={bulkAppLoading}
                title="Mark selected as Under Review"
              >
                Under Review
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--success"
                onClick={() => handleBulkAppStatus('shortlisted')}
                disabled={bulkAppLoading}
                title="Shortlist selected applicants"
              >
                Shortlist
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--warning"
                onClick={() => handleBulkAppStatus('rejected')}
                disabled={bulkAppLoading}
                title="Reject selected applicants"
              >
                Reject
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--success"
                onClick={() => handleBulkAppStatus('hired')}
                disabled={bulkAppLoading}
                title="Mark selected applicants as Hired"
              >
                Mark Hired
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkAppExportCSV}
                disabled={bulkAppLoading}
                title="Export selected applications to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--danger"
                onClick={handleBulkAppDelete}
                disabled={bulkAppLoading}
                title="Delete selected applications"
              >
                <Trash2 size={14} /> {bulkAppLoading ? 'Deleting…' : 'Delete Selected'}
              </button>
            </BulkActionBar>

            {/* App Pagination */}
            {totalAppsPages > 1 && (
              <div className="im-pagination">
                <button onClick={() => setAppsPage(p => Math.max(1, p - 1))} disabled={appsPage === 1} className="im-page-btn">
                  <ChevronLeft size={16} /> Previous
                </button>
                <div className="im-page-numbers">
                  {Array.from({ length: totalAppsPages }, (_, i) => i + 1).map(n => (
                    <button key={n} onClick={() => setAppsPage(n)} className={`im-page-num ${appsPage === n ? 'active' : ''}`}>{n}</button>
                  ))}
                </div>
                <button onClick={() => setAppsPage(p => Math.min(totalAppsPages, p + 1))} disabled={appsPage === totalAppsPages} className="im-page-btn">
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
          </>
        )}

        <BulkImportModal
          isOpen={showBulkImport}
          onClose={() => setShowBulkImport(false)}
          title="Bulk Import Internships"
          itemType="internship"
          onImport={handleBulkImport}
        />
      </div>

      {/* ─── Styles ─── */}
      <style>{`
        /* Stats Row */
        .im-stats-row {
          display: grid;
          grid-template-columns: repeat(5, 1fr);
          gap: 14px;
          margin-bottom: 28px;
        }
        @media (max-width: 900px) { .im-stats-row { grid-template-columns: repeat(3, 1fr); } }
        @media (max-width: 600px) { .im-stats-row { grid-template-columns: repeat(2, 1fr); } }

        .im-stat-card {
          background: #fff;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
          padding: 16px 18px;
          display: flex;
          align-items: center;
          gap: 14px;
          box-shadow: 0 2px 8px rgba(0,0,0,0.04);
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .im-stat-card:hover { transform: translateY(-2px); box-shadow: 0 6px 20px rgba(0,0,0,0.08); }
        .im-stat-icon { width: 40px; height: 40px; border-radius: 10px; display: grid; place-items: center; flex-shrink: 0; }
        .im-stat-value { font-size: 1.4rem; font-weight: 800; color: #030359; line-height: 1; }
        .im-stat-label { font-size: 0.76rem; color: #64748b; font-weight: 600; margin-top: 3px; }
        .im-stat-sub { font-size: 0.72rem; color: #94a3b8; margin-top: 2px; }

        /* Tabs */
        .im-tabs {
          display: flex;
          gap: 4px;
          border-bottom: 2px solid #e2e8f0;
          margin-bottom: 24px;
        }
        .im-tab {
          display: inline-flex;
          align-items: center;
          gap: 8px;
          padding: 10px 18px;
          border: none;
          background: transparent;
          color: #64748b;
          font-size: 0.88rem;
          font-weight: 600;
          cursor: pointer;
          border-bottom: 2px solid transparent;
          margin-bottom: -2px;
          transition: all 0.15s ease;
          border-radius: 8px 8px 0 0;
        }
        .im-tab:hover { background: #f8fafc; color: #030359; }
        .im-tab.active { color: #f27c22; border-bottom-color: #f27c22; background: #fff8f2; }
        .im-tab-count {
          display: inline-flex;
          min-width: 22px;
          height: 22px;
          padding: 0 6px;
          border-radius: 999px;
          background: #f1f5f9;
          color: #64748b;
          font-size: 0.72rem;
          font-weight: 700;
          align-items: center;
          justify-content: center;
        }
        .im-tab.active .im-tab-count { background: #fff0e4; color: #c65b0d; }

        /* Filters */
        .im-filters {
          display: flex;
          flex-wrap: wrap;
          gap: 10px;
          align-items: center;
          margin-bottom: 16px;
          padding: 14px 16px;
          background: #f8fafc;
          border: 1px solid #e2e8f0;
          border-radius: 10px;
        }
        .im-search-wrap {
          position: relative;
          flex: 1;
          min-width: 220px;
        }
        .im-search-icon {
          position: absolute;
          left: 11px;
          top: 50%;
          transform: translateY(-50%);
          color: #94a3b8;
          pointer-events: none;
        }
        .im-search-input {
          width: 100%;
          padding: 9px 12px 9px 34px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 0.9rem;
          background: white;
          box-sizing: border-box;
          outline: none;
          font-family: inherit;
          transition: border-color 0.15s ease;
        }
        .im-search-input:focus { border-color: #f27c22; box-shadow: 0 0 0 3px rgba(242,124,34,0.12); }
        .im-select {
          padding: 9px 30px 9px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          font-size: 0.88rem;
          background: white url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M1 1l4 4 4-4' stroke='%2394a3b8' stroke-width='1.5' fill='none' stroke-linecap='round'/%3E%3C/svg%3E") no-repeat right 10px center;
          cursor: pointer;
          appearance: none;
          outline: none;
          font-family: inherit;
          transition: border-color 0.15s;
        }
        .im-select:focus { border-color: #f27c22; }
        .im-view-toggle {
          display: flex;
          border: 1px solid #e2e8f0;
          border-radius: 8px;
          overflow: hidden;
          background: white;
        }
        .im-view-toggle button {
          width: 36px;
          height: 36px;
          border: none;
          background: transparent;
          cursor: pointer;
          font-size: 1rem;
          color: #94a3b8;
          transition: all 0.15s ease;
        }
        .im-view-toggle button.active { background: #fff0e4; color: #f27c22; }
        .im-view-toggle button:hover:not(.active) { background: #f8fafc; }

        .im-count-label { font-size: 0.82rem; color: #64748b; margin-bottom: 14px; }

        /* Cards Grid */
        .im-cards-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(320px, 1fr));
          gap: 16px;
          margin-bottom: 28px;
        }

        /* Internship Card */
        .im-card {
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 14px;
          padding: 18px;
          box-shadow: 0 2px 12px rgba(0,0,0,0.04);
          display: flex;
          flex-direction: column;
          gap: 14px;
          transition: transform 0.15s ease, box-shadow 0.15s ease;
        }
        .im-card:hover { transform: translateY(-2px); box-shadow: 0 8px 28px rgba(0,0,0,0.08); }
        .im-card__top { display: flex; align-items: flex-start; gap: 12px; }
        .im-card__thumb {
          width: 52px;
          height: 52px;
          border-radius: 10px;
          object-fit: cover;
          border: 1px solid #e2e8f0;
          flex-shrink: 0;
        }
        .im-card__thumb--placeholder {
          background: #f8fafc;
          display: grid;
          place-items: center;
          color: #94a3b8;
        }
        .im-card__info { flex: 1; min-width: 0; }
        .im-card__header-row {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 8px;
          margin-bottom: 6px;
        }
        .im-card__title {
          font-size: 0.95rem;
          color: #030359;
          font-weight: 700;
          line-height: 1.3;
          overflow-wrap: break-word;
        }
        .im-card__meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          font-size: 0.78rem;
          color: #64748b;
        }
        .im-card__meta span { display: inline-flex; align-items: center; gap: 4px; }
        .im-meta--expired { color: #dc2626 !important; font-weight: 600; }
        .im-meta--urgent  { color: #d97706 !important; font-weight: 600; }

        .im-card__stats {
          display: flex;
          flex-wrap: wrap;
          gap: 12px;
          padding: 12px;
          background: #f8fafc;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
        }
        .im-card__stat { display: flex; align-items: center; gap: 7px; font-size: 0.82rem; color: #64748b; }
        .im-card__stat strong { color: #030359; font-weight: 700; }

        .im-card__actions { display: flex; gap: 8px; flex-wrap: wrap; margin-top: 4px; }
        .im-applicant-count {
          position: absolute;
          top: -8px;
          right: -8px;
          display: inline-flex;
          min-width: 20px;
          height: 20px;
          padding: 0 5px;
          border-radius: 999px;
          background: #ef4444;
          color: white;
          font-size: 0.68rem;
          font-weight: 800;
          align-items: center;
          justify-content: center;
          border: 2px solid #ffffff;
          box-shadow: 0 2px 6px rgba(239, 68, 68, 0.45);
          line-height: 1;
          z-index: 2;
          animation: im-badge-pulse 2s cubic-bezier(0.4, 0, 0.6, 1) infinite;
        }

        @keyframes im-badge-pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.15);
          }
        }

        /* Avatar */
        .im-avatar {
          width: 36px;
          height: 36px;
          border-radius: 50%;
          background: linear-gradient(135deg, #030359 0%, #7c3aed 100%);
          color: white;
          display: grid;
          place-items: center;
          font-size: 0.84rem;
          font-weight: 800;
          flex-shrink: 0;
        }

        /* Link button */
        .im-link-btn {
          display: inline-flex;
          align-items: center;
          gap: 4px;
          background: none;
          border: none;
          padding: 0;
          font-size: 0.74rem;
          color: #f27c22;
          cursor: pointer;
          font-weight: 600;
          text-decoration: none;
        }
        .im-link-btn:hover { text-decoration: underline; }

        /* Loading / Empty */
        .im-loading {
          display: flex;
          align-items: center;
          gap: 12px;
          padding: 48px;
          justify-content: center;
          color: #64748b;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }
        .im-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 12px;
          padding: 60px 32px;
          text-align: center;
          color: #94a3b8;
          background: white;
          border: 1px solid #e2e8f0;
          border-radius: 12px;
        }
        .im-empty p { margin: 0; font-size: 0.9rem; }

        /* Pagination */
        .im-pagination {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 8px;
          margin-top: 28px;
          padding-top: 24px;
          border-top: 1px solid #e2e8f0;
        }
        .im-page-btn {
          display: flex;
          align-items: center;
          gap: 4px;
          padding: 8px 14px;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.84rem;
          font-weight: 600;
          color: #030359;
          transition: all 0.15s ease;
        }
        .im-page-btn:disabled { color: #cbd5e1; cursor: not-allowed; background: #f8fafc; }
        .im-page-btn:not(:disabled):hover { background: #f8fafc; border-color: #f27c22; }
        .im-page-numbers { display: flex; gap: 4px; }
        .im-page-num {
          width: 34px;
          height: 34px;
          border: 1px solid #e2e8f0;
          background: white;
          border-radius: 8px;
          cursor: pointer;
          font-size: 0.84rem;
          font-weight: 600;
          color: #030359;
          display: grid;
          place-items: center;
          transition: all 0.15s ease;
        }
        .im-page-num.active { background: #030359; color: white; border-color: #030359; }
        .im-page-num:not(.active):hover { background: #f8fafc; border-color: #f27c22; }

        /* Selected Card State */
        .im-card.is-selected {
          border-color: #ff8a00 !important;
          box-shadow: 0 0 0 2px rgba(255, 138, 0, 0.25) !important;
          background: #fffdfa;
        }

        /* Floating Bulk Action Bar */
        .im-bulk-bar {
          position: sticky;
          bottom: 24px;
          margin: 20px auto 0;
          max-width: 820px;
          background: #030359;
          color: #ffffff;
          border-radius: 14px;
          padding: 12px 20px;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 16px;
          box-shadow: 0 12px 36px rgba(3, 3, 89, 0.35);
          z-index: 50;
          animation: imSlideUp 0.22s ease-out;
        }
        @keyframes imSlideUp {
          from { opacity: 0; transform: translateY(16px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .im-bulk-count {
          display: flex;
          align-items: center;
          gap: 8px;
          font-size: 0.88rem;
          font-weight: 700;
        }
        .im-bulk-badge {
          background: #ff8a00;
          color: #ffffff;
          padding: 3px 9px;
          border-radius: 999px;
          font-size: 0.76rem;
          font-weight: 800;
        }
        .im-bulk-actions {
          display: flex;
          align-items: center;
          gap: 8px;
          flex-wrap: wrap;
        }
        .im-bulk-btn {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 14px;
          border-radius: 8px;
          font-size: 0.82rem;
          font-weight: 700;
          cursor: pointer;
          border: none;
          transition: all 0.15s ease;
        }
        .im-bulk-btn:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }
        .im-bulk-btn--publish {
          background: #16a34a;
          color: #ffffff;
        }
        .im-bulk-btn--publish:hover:not(:disabled) {
          background: #15803d;
        }
        .im-bulk-btn--close {
          background: rgba(255, 255, 255, 0.15);
          color: #ffffff;
          border: 1px solid rgba(255, 255, 255, 0.25);
        }
        .im-bulk-btn--close:hover:not(:disabled) {
          background: rgba(255, 255, 255, 0.25);
        }
        .im-bulk-btn--delete {
          background: #dc2626;
          color: #ffffff;
        }
        .im-bulk-btn--delete:hover:not(:disabled) {
          background: #b91c1c;
        }
        .im-bulk-btn--clear {
          background: transparent;
          color: #94a3b8;
          text-decoration: underline;
          padding: 6px 10px;
        }
        .im-bulk-btn--clear:hover:not(:disabled) {
          color: #ffffff;
        }
      `}</style>
    </div>
  );
}
