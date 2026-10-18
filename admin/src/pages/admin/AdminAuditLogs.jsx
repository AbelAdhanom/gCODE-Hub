import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  ShieldAlert,
  RefreshCw,
  Activity,
  Search,
  Eye,
  Download,
  X,
  Copy,
  Check,
  Filter,
  User,
  Clock,
  Database,
  Trash2,
  PlusCircle,
  Edit3,
  LogIn,
  LogOut,
  FileSpreadsheet,
} from 'lucide-react';
import { apiService } from '../../services/api';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkActionBar from '../../components/common/BulkActionBar';

export default function AdminAuditLogs() {
  const { t } = useTranslation();
  const [logs, setLogs] = useState([]);
  const [stats, setStats] = useState({ total: 0, logins: 0, creates: 0, updates: 0, deletes: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Filters
  const [search, setSearch] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');

  // Multi-selection
  const [selectedIds, setSelectedIds] = useState(new Set());

  // Modal
  const [activeLog, setActiveLog] = useState(null);
  const [copied, setCopied] = useState(false);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    loadLogs();
  }, []);

  const loadLogs = async () => {
    setLoading(true);
    try {
      const [logsRes, statsRes] = await Promise.allSettled([
        apiService.get('/v1/admin/audit-logs?limit=250'),
        apiService.get('/v1/admin/audit-logs/stats'),
      ]);

      if (logsRes.status === 'fulfilled') {
        const raw = logsRes.value.data?.data || logsRes.value.data || [];
        setLogs(Array.isArray(raw) ? raw : []);
        setError('');
      } else {
        throw logsRes.reason;
      }

      if (statsRes.status === 'fulfilled' && statsRes.value?.data) {
        setStats(statsRes.value.data);
      }
    } catch (err) {
      console.error('Failed to load audit logs', err);
      setError(t('admin.auditLog.loadError', 'Failed to load audit logs. Please try again.'));
    } finally {
      setLoading(false);
    }
  };

  // Distinct entities in current dataset
  const availableEntities = useMemo(() => {
    const set = new Set();
    logs.forEach(l => {
      if (l.entity) set.add(l.entity);
    });
    return Array.from(set).sort();
  }, [logs]);

  // Filtered logs
  const filteredLogs = useMemo(() => {
    return logs.filter(log => {
      const matchAction = actionFilter === 'all' || log.action === actionFilter;
      const matchEntity = entityFilter === 'all' || log.entity === entityFilter;

      let matchSearch = true;
      if (search.trim()) {
        const q = search.toLowerCase();
        const userName = log.user?.fullName?.toLowerCase() || '';
        const userEmail = log.user?.email?.toLowerCase() || '';
        const entity = log.entity?.toLowerCase() || '';
        const entityId = log.entityId?.toLowerCase() || '';
        const ip = log.ipAddress?.toLowerCase() || '';
        matchSearch =
          userName.includes(q) ||
          userEmail.includes(q) ||
          entity.includes(q) ||
          entityId.includes(q) ||
          ip.includes(q);
      }

      return matchAction && matchEntity && matchSearch;
    });
  }, [logs, actionFilter, entityFilter, search]);

  // Reset pagination on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, actionFilter, entityFilter]);

  // Paginated records
  const totalPages = Math.ceil(filteredLogs.length / itemsPerPage) || 1;
  const paginatedLogs = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredLogs.slice(start, start + itemsPerPage);
  }, [filteredLogs, currentPage, itemsPerPage]);

  // Selection handlers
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
      paginatedLogs.forEach(l => next.add(l.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedLogs.forEach(l => next.delete(l.id));
      setSelectedIds(next);
    }
  };

  const handleSelectAllMatching = () => {
    const next = new Set(selectedIds);
    filteredLogs.forEach(l => next.add(l.id));
    setSelectedIds(next);
  };

  // CSV Export
  const handleExportCsv = (exportOnlySelected = false) => {
    const listToExport = exportOnlySelected
      ? logs.filter(l => selectedIds.has(l.id))
      : filteredLogs;

    if (listToExport.length === 0) return;

    const headers = ['Timestamp', 'User Name', 'User Email', 'Action', 'Entity', 'Entity ID', 'IP Address', 'Changes'];
    const rows = listToExport.map(l => [
      `"${new Date(l.createdAt).toISOString()}"`,
      `"${(l.user?.fullName || 'System').replace(/"/g, '""')}"`,
      `"${(l.user?.email || '').replace(/"/g, '""')}"`,
      `"${(l.action || '').toUpperCase()}"`,
      `"${(l.entity || '').replace(/"/g, '""')}"`,
      `"${(l.entityId || '').replace(/"/g, '""')}"`,
      `"${(l.ipAddress || '').replace(/"/g, '""')}"`,
      `"${l.changes ? JSON.stringify(l.changes).replace(/"/g, '""') : ''}"`,
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `audit-logs-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearAllFilters = () => {
    setSearch('');
    setActionFilter('all');
    setEntityFilter('all');
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return new Intl.DateTimeFormat('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }).format(date);
    } catch {
      return dateString;
    }
  };

  const getRelativeTime = (dateString) => {
    if (!dateString) return '';
    try {
      const now = Date.now();
      const past = new Date(dateString).getTime();
      const diffSecs = Math.floor((now - past) / 1000);

      if (diffSecs < 60) return 'just now';
      if (diffSecs < 3600) return `${Math.floor(diffSecs / 60)}m ago`;
      if (diffSecs < 86400) return `${Math.floor(diffSecs / 3600)}h ago`;
      return `${Math.floor(diffSecs / 86400)}d ago`;
    } catch {
      return '';
    }
  };

  const getActionBadge = (action) => {
    const act = (action || '').toLowerCase();
    switch (act) {
      case 'create':
        return (
          <span className="badge badge-blue" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <PlusCircle size={12} /> CREATE
          </span>
        );
      case 'update':
        return (
          <span className="badge badge-amber" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Edit3 size={12} /> UPDATE
          </span>
        );
      case 'delete':
        return (
          <span className="badge badge-red" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Trash2 size={12} /> DELETE
          </span>
        );
      case 'login':
        return (
          <span className="badge badge-green" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <LogIn size={12} /> LOGIN
          </span>
        );
      case 'logout':
        return (
          <span className="badge badge-slate" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <LogOut size={12} /> LOGOUT
          </span>
        );
      case 'export':
        return (
          <span className="badge badge-purple" style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
            <Download size={12} /> EXPORT
          </span>
        );
      default:
        return <span className="badge badge-slate">{act.toUpperCase()}</span>;
    }
  };

  const copyPayload = (payload) => {
    if (!payload) return;
    navigator.clipboard.writeText(JSON.stringify(payload, null, 2));
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Metric counts
  const totalCount = stats.total || logs.length;
  const loginCount = stats.logins || logs.filter(l => l.action === 'login').length;
  const modCount = (stats.creates + stats.updates) || logs.filter(l => l.action === 'create' || l.action === 'update').length;
  const deleteCount = stats.deletes || logs.filter(l => l.action === 'delete').length;

  return (
    <div style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'SECURITY & AUDIT', className: 'badge-red' }}
          title={t('admin.auditLog.title', 'Audit Logs')}
          subtitle={t('admin.auditLog.subtitle', 'Traceable chronological ledger of administrative operations, logins, mutations, and security events.')}
        >
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => handleExportCsv(false)}
            title="Export filtered audit logs to CSV"
            disabled={filteredLogs.length === 0}
          >
            <Download size={14} /> Export CSV
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={loadLogs}
            disabled={loading}
          >
            <RefreshCw size={14} className={loading ? 'spin-icon' : ''} />
            {loading ? t('admin.auditLog.refreshing', 'Refreshing...') : t('admin.auditLog.refresh', 'Refresh')}
          </button>
          <Link to="/dashboard" className="btn btn-ghost btn-sm">
            ← {t('admin.sidebar.dashboard', 'Dashboard')}
          </Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
            <ShieldAlert size={18} style={{ flexShrink: 0 }} />
            <span>{error}</span>
          </div>
        )}

        {/* Audit Metrics Overview */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
          gap: 16,
          marginBottom: 24,
        }}>
          <div style={{
            background: 'white',
            padding: '16px 20px',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              background: '#eff6ff',
              color: '#3b82f6',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Activity size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Total Audited Events
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#0f172a' }}>
                {totalCount}
              </div>
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '16px 20px',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              background: '#f0fdf4',
              color: '#16a34a',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <LogIn size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Auth & Logins
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#16a34a' }}>
                {loginCount}
              </div>
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '16px 20px',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              background: '#fff7ed',
              color: '#ea580c',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Edit3 size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Data Modifications
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#ea580c' }}>
                {modCount}
              </div>
            </div>
          </div>

          <div style={{
            background: 'white',
            padding: '16px 20px',
            borderRadius: 10,
            border: '1px solid #e2e8f0',
            boxShadow: '0 1px 3px rgba(0,0,0,0.05)',
            display: 'flex',
            alignItems: 'center',
            gap: 14,
          }}>
            <div style={{
              width: 44,
              height: 44,
              borderRadius: 8,
              background: '#fef2f2',
              color: '#dc2626',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}>
              <Trash2 size={22} />
            </div>
            <div>
              <div style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                Critical Deletions
              </div>
              <div style={{ fontSize: '1.45rem', fontWeight: 700, color: '#dc2626' }}>
                {deleteCount}
              </div>
            </div>
          </div>
        </div>

        {/* Search & Filters Toolbar */}
        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('admin.auditLog.searchPlaceholder', 'Search user, entity, IP, ID…')}
            style={{ maxWidth: 300 }}
          />

          {/* Action Filter */}
          <select
            className="select"
            style={{ width: 'auto', minWidth: 150 }}
            value={actionFilter}
            onChange={e => setActionFilter(e.target.value)}
          >
            <option value="all">{t('admin.auditLog.allActions', 'All Actions')}</option>
            <option value="create">Create</option>
            <option value="update">Update</option>
            <option value="delete">Delete</option>
            <option value="login">Login</option>
            <option value="logout">Logout</option>
            <option value="export">Export</option>
          </select>

          {/* Entity Filter */}
          <select
            className="select"
            style={{ width: 'auto', minWidth: 160 }}
            value={entityFilter}
            onChange={e => setEntityFilter(e.target.value)}
          >
            <option value="all">{t('admin.auditLog.allEntities', 'All Entities')}</option>
            {availableEntities.map(ent => (
              <option key={ent} value={ent}>{ent}</option>
            ))}
          </select>

          {(search || actionFilter !== 'all' || entityFilter !== 'all') && (
            <button className="btn btn-ghost btn-sm" onClick={clearAllFilters}>
              {t('admin.courses.clearFilters', 'Clear filters')}
            </button>
          )}
        </div>

        {/* Counter */}
        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          {loading
            ? t('common.loading', 'Loading...')
            : `Showing ${filteredLogs.length} of ${logs.length} audit logs`}
        </p>

        {/* Selection notification banner */}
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
              {selectedIds.size >= filteredLogs.length ? (
                <>All <strong>{filteredLogs.length}</strong> matching logs are selected.</>
              ) : (
                <>All <strong>{paginatedLogs.length}</strong> logs on this page are selected.</>
              )}
            </span>
            {selectedIds.size < filteredLogs.length ? (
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
                Select all {filteredLogs.length} matching logs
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

        {/* Table / Empty State */}
        {loading && logs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 16 }} />
            <p>Loading audit logs…</p>
          </div>
        ) : filteredLogs.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '60px 20px', color: '#64748b', background: 'white', borderRadius: 10, border: '1px solid #e2e8f0' }}>
            <Activity size={36} style={{ margin: '0 auto 12px', color: '#94a3b8' }} />
            <h4 style={{ margin: '0 0 6px', color: '#334155' }}>No audit logs found</h4>
            <p style={{ margin: 0, fontSize: '0.9rem' }}>
              {search || actionFilter !== 'all' || entityFilter !== 'all'
                ? 'Try adjusting your filters to view more audit records.'
                : 'System audit logs will appear here as administrative actions occur.'}
            </p>
          </div>
        ) : (
          <>
            <div className="table-wrap admin-course-table-wrap">
              <table className="admin-course-table">
                <thead className="admin-course-table-head">
                  <tr>
                    <th style={{ width: 42, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedLogs.length > 0 && paginatedLogs.every(l => selectedIds.has(l.id))}
                        onChange={handleSelectAllVisible}
                        aria-label="Select all on this page"
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                      />
                    </th>
                    <th>{t('admin.auditLog.date', 'Timestamp')}</th>
                    <th>{t('admin.auditLog.user', 'Actor / User')}</th>
                    <th>{t('admin.auditLog.action', 'Action')}</th>
                    <th>{t('admin.auditLog.entity', 'Target Entity')}</th>
                    <th>{t('admin.auditLog.ipAddress', 'IP Address')}</th>
                    <th style={{ textAlign: 'right' }}>Details</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedLogs.map(log => {
                    const isSelected = selectedIds.has(log.id);
                    return (
                      <tr
                        key={log.id}
                        style={{
                          background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                        }}
                      >
                        <td style={{ textAlign: 'center' }}>
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => handleToggleSelect(log.id)}
                            aria-label={`Select audit log ${log.id}`}
                            style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                          />
                        </td>
                        <td style={{ whiteSpace: 'nowrap' }}>
                          <div style={{ fontWeight: 500, fontSize: '0.88rem', color: '#0f172a' }}>
                            {formatDate(log.createdAt)}
                          </div>
                          <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Clock size={11} /> {getRelativeTime(log.createdAt)}
                          </div>
                        </td>
                        <td>
                          {log.user ? (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                              <div style={{
                                width: 32,
                                height: 32,
                                borderRadius: '50%',
                                background: '#f1f5f9',
                                color: '#475569',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 700,
                                fontSize: '0.78rem',
                              }}>
                                {log.user.fullName?.charAt(0)?.toUpperCase() || 'U'}
                              </div>
                              <div>
                                <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '0.88rem' }}>
                                  {log.user.fullName}
                                </div>
                                <div style={{ fontSize: '0.75rem', color: '#64748b' }}>
                                  {log.user.email}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <span style={{
                              display: 'inline-flex',
                              alignItems: 'center',
                              gap: 6,
                              color: '#64748b',
                              fontStyle: 'italic',
                              fontSize: '0.85rem',
                            }}>
                              <Database size={14} /> System Process
                            </span>
                          )}
                        </td>
                        <td>{getActionBadge(log.action)}</td>
                        <td>
                          <div style={{ fontWeight: 600, color: '#334155', fontSize: '0.88rem' }}>
                            {log.entity}
                          </div>
                          {log.entityId && (
                            <div style={{
                              fontSize: '0.74rem',
                              color: '#64748b',
                              fontFamily: 'monospace',
                              letterSpacing: '0.02em',
                            }}>
                              ID: {log.entityId.length > 16 ? `${log.entityId.substring(0, 14)}…` : log.entityId}
                            </div>
                          )}
                        </td>
                        <td>
                          <span style={{
                            fontFamily: 'monospace',
                            fontSize: '0.8rem',
                            color: '#475569',
                            background: '#f8fafc',
                            padding: '3px 7px',
                            borderRadius: 4,
                            border: '1px solid #e2e8f0',
                          }}>
                            {log.ipAddress || '127.0.0.1'}
                          </span>
                        </td>
                        <td style={{ textAlign: 'right' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => setActiveLog(log)}
                            title="Inspect event details & changes"
                            style={{ padding: '6px 10px' }}
                          >
                            <Eye size={14} /> Inspect
                          </button>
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
              singularLabel="audit record"
              pluralLabel="audit records"
              onClear={() => setSelectedIds(new Set())}
            >
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={() => handleExportCsv(true)}
                title="Export selected audit logs to CSV"
              >
                <Download size={14} /> Export Selected ({selectedIds.size})
              </button>
            </BulkActionBar>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 16,
                marginTop: 28,
              }}>
                <button
                  type="button"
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
                  type="button"
                  className="btn btn-secondary btn-sm"
                  disabled={currentPage === totalPages}
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                >
                  Next
                </button>
              </div>
            )}
          </>
        )}

        {/* Audit Log Inspect Modal */}
        {activeLog && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            backgroundColor: 'rgba(15, 23, 42, 0.65)',
            backdropFilter: 'blur(3px)',
            zIndex: 9999,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: 20,
          }}>
            <div style={{
              background: 'white',
              borderRadius: 12,
              width: '100%',
              maxWidth: 680,
              maxHeight: '88vh',
              overflowY: 'auto',
              boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.2), 0 10px 10px -5px rgba(0, 0, 0, 0.1)',
              border: '1px solid #e2e8f0',
              display: 'flex',
              flexDirection: 'column',
            }}>
              {/* Modal Header */}
              <div style={{
                padding: '18px 24px',
                borderBottom: '1px solid #e2e8f0',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {getActionBadge(activeLog.action)}
                  <h3 style={{ margin: 0, fontSize: '1.15rem', color: '#0f172a', fontWeight: 700 }}>
                    Audit Event Details
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setActiveLog(null)}
                  style={{
                    background: 'none',
                    border: 'none',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: 4,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <X size={20} />
                </button>
              </div>

              {/* Modal Body */}
              <div style={{ padding: '24px', display: 'flex', flexDirection: 'column', gap: 20 }}>
                {/* Meta Grid */}
                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(2, 1fr)',
                  gap: 16,
                  background: '#f8fafc',
                  padding: 16,
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                }}>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      Event ID
                    </span>
                    <div style={{ fontSize: '0.85rem', fontFamily: 'monospace', color: '#1e293b', wordBreak: 'break-all' }}>
                      {activeLog.id}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      Timestamp
                    </span>
                    <div style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 500 }}>
                      {formatDate(activeLog.createdAt)}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      Actor User
                    </span>
                    <div style={{ fontSize: '0.85rem', color: '#1e293b', fontWeight: 600 }}>
                      {activeLog.user ? `${activeLog.user.fullName} (${activeLog.user.email})` : 'System Process'}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      IP Address
                    </span>
                    <div style={{ fontSize: '0.85rem', fontFamily: 'monospace', color: '#1e293b' }}>
                      {activeLog.ipAddress || '127.0.0.1'}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      Target Entity
                    </span>
                    <div style={{ fontSize: '0.85rem', color: '#0284c7', fontWeight: 600 }}>
                      {activeLog.entity}
                    </div>
                  </div>
                  <div>
                    <span style={{ fontSize: '0.75rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600 }}>
                      Target Entity ID
                    </span>
                    <div style={{ fontSize: '0.85rem', fontFamily: 'monospace', color: '#1e293b' }}>
                      {activeLog.entityId || 'N/A'}
                    </div>
                  </div>
                </div>

                {/* Changes / Payload Details */}
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 }}>
                    <h4 style={{ margin: 0, fontSize: '0.95rem', color: '#0f172a', fontWeight: 600 }}>
                      Recorded Payload & Changes
                    </h4>
                    {activeLog.changes && (
                      <button
                        type="button"
                        onClick={() => copyPayload(activeLog.changes)}
                        className="btn btn-ghost btn-sm"
                        style={{ padding: '4px 8px', fontSize: '0.75rem', display: 'flex', alignItems: 'center', gap: 4 }}
                      >
                        {copied ? <Check size={12} color="#16a34a" /> : <Copy size={12} />}
                        {copied ? 'Copied JSON' : 'Copy JSON'}
                      </button>
                    )}
                  </div>

                  {activeLog.changes ? (
                    <pre style={{
                      margin: 0,
                      padding: 16,
                      background: '#0f172a',
                      color: '#38bdf8',
                      borderRadius: 8,
                      fontSize: '0.82rem',
                      fontFamily: 'Consolas, Monaco, "Courier New", monospace',
                      overflowX: 'auto',
                      maxHeight: 280,
                    }}>
                      {JSON.stringify(activeLog.changes, null, 2)}
                    </pre>
                  ) : (
                    <div style={{
                      padding: '24px',
                      background: '#f8fafc',
                      borderRadius: 8,
                      border: '1px dashed #cbd5e1',
                      textAlign: 'center',
                      color: '#64748b',
                      fontSize: '0.85rem',
                    }}>
                      No additional changes payload recorded for this operation.
                    </div>
                  )}
                </div>
              </div>

              {/* Modal Footer */}
              <div style={{
                padding: '14px 24px',
                borderTop: '1px solid #e2e8f0',
                display: 'flex',
                justifyContent: 'flex-end',
              }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setActiveLog(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
