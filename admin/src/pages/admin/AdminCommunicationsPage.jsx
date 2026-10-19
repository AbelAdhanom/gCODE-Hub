import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MessageCircle, Search, Eye, Filter, RotateCcw,
  CheckCircle2, Clock, AlertCircle, Archive, User,
  Mail, Calendar, ArrowUpDown, ChevronDown, Trash2
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import BulkActionBar from '../../components/common/BulkActionBar';
import { communicationsApi } from '../../services/communicationsApi';
import { formatDate } from '../../utils';

/* ─── Stat Card Component ─────────────────────────────────────────────── */
function StatCard({ icon, label, value, sub, color = '#f27c22' }) {
  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '12px',
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      boxShadow: '0 2px 8px rgba(3, 3, 89, 0.04)',
      flex: 1,
      minWidth: '200px',
    }}>
      <div style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        background: `${color}15`,
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--brand-primary, #030359)', lineHeight: 1.1 }}>
          {value}
        </div>
        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500, marginTop: 3 }}>
          {label}
        </div>
        {sub && <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: 2 }}>{sub}</div>}
      </div>
    </div>
  );
}

export default function AdminCommunicationsPage() {
  const { t } = useTranslation();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [sortBy, setSortBy] = useState('newest');
  const [itemsPerPage, setItemsPerPage] = useState(3);
  const [currentPage, setCurrentPage] = useState(1);

  // Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);

  const loadTickets = async () => {
    try {
      setLoading(true);
      const data = await communicationsApi.getAll();
      setTickets(Array.isArray(data) ? data : data?.data ?? []);
    } catch (err) {
      console.error('Failed to load communications:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadTickets();
  }, []);

  // Compute unique categories
  const categories = useMemo(() => {
    const set = new Set();
    tickets.forEach(ticket => {
      if (ticket.category && ticket.category.trim()) {
        set.add(ticket.category.trim());
      }
    });
    return Array.from(set).sort();
  }, [tickets]);

  // Compute ticket counts per status
  const countsByStatus = useMemo(() => {
    const res = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
    tickets.forEach(t => {
      const s = t.status || 'open';
      if (res[s] !== undefined) res[s]++;
    });
    return res;
  }, [tickets]);

  // Filtered and Sorted Tickets
  const filtered = useMemo(() => {
    let result = tickets.filter(ticket => {
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        ticket.subject?.toLowerCase().includes(q) ||
        ticket.message?.toLowerCase().includes(q) ||
        ticket.user?.email?.toLowerCase().includes(q) ||
        ticket.user?.fullName?.toLowerCase().includes(q) ||
        ticket.category?.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'all' || ticket.status === statusFilter;
      const matchCategory = categoryFilter === 'all' || (ticket.category || '').toLowerCase() === categoryFilter.toLowerCase();

      return matchSearch && matchStatus && matchCategory;
    });

    result.sort((a, b) => {
      if (sortBy === 'newest') return new Date(b.createdAt || 0) - new Date(a.createdAt || 0);
      if (sortBy === 'oldest') return new Date(a.createdAt || 0) - new Date(b.createdAt || 0);
      if (sortBy === 'subject_asc') return (a.subject || '').localeCompare(b.subject || '');
      if (sortBy === 'subject_desc') return (b.subject || '').localeCompare(a.subject || '');
      if (sortBy === 'status') return (a.status || '').localeCompare(b.status || '');
      return 0;
    });

    return result;
  }, [tickets, search, statusFilter, categoryFilter, sortBy]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, categoryFilter, sortBy, itemsPerPage]);

  const effectiveItemsPerPage = itemsPerPage === 'all' ? (filtered.length || 1) : Number(itemsPerPage);
  const totalPages = Math.ceil(filtered.length / effectiveItemsPerPage) || 1;
  const paginatedTickets = filtered.slice(
    (currentPage - 1) * effectiveItemsPerPage,
    currentPage * effectiveItemsPerPage
  );

  // Status badges & quick update
  const handleQuickStatusChange = async (id, newStatus) => {
    setUpdatingId(id);
    try {
      await communicationsApi.updateStatus(id, newStatus);
      setTickets(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdatingId(null);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            background: 'rgba(242, 124, 34, 0.1)',
            color: '#c65b0d',
            borderRadius: 99,
            fontSize: '0.76rem',
            fontWeight: 700,
            border: '1px solid rgba(242, 124, 34, 0.25)'
          }}>
            <AlertCircle size={12} /> Open
          </span>
        );
      case 'in_progress':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            background: 'rgba(37, 99, 235, 0.1)',
            color: '#1d4ed8',
            borderRadius: 99,
            fontSize: '0.76rem',
            fontWeight: 700,
            border: '1px solid rgba(37, 99, 235, 0.25)'
          }}>
            <Clock size={12} /> In Progress
          </span>
        );
      case 'resolved':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            background: 'rgba(16, 185, 129, 0.1)',
            color: '#047857',
            borderRadius: 99,
            fontSize: '0.76rem',
            fontWeight: 700,
            border: '1px solid rgba(16, 185, 129, 0.25)'
          }}>
            <CheckCircle2 size={12} /> Resolved
          </span>
        );
      case 'closed':
        return (
          <span style={{
            display: 'inline-flex',
            alignItems: 'center',
            gap: 5,
            padding: '4px 10px',
            background: 'rgba(100, 116, 139, 0.1)',
            color: '#475569',
            borderRadius: 99,
            fontSize: '0.76rem',
            fontWeight: 700,
            border: '1px solid rgba(100, 116, 139, 0.25)'
          }}>
            <Archive size={12} /> Closed
          </span>
        );
      default:
        return <span className="badge badge-slate">{status}</span>;
    }
  };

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
      paginatedTickets.forEach(t => next.add(t.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedTickets.forEach(t => next.delete(t.id));
      setSelectedIds(next);
    }
  };

  const isAllVisibleSelected = paginatedTickets.length > 0 && paginatedTickets.every(t => selectedIds.has(t.id));
  const isSomeVisibleSelected = paginatedTickets.some(t => selectedIds.has(t.id)) && !isAllVisibleSelected;

  // Bulk status update
  const handleBulkStatusUpdate = async (status) => {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => communicationsApi.updateStatus(id, status)));
      setTickets(prev => prev.map(t => selectedIds.has(t.id) ? { ...t, status } : t));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to update status for selected communications: ' + err.message);
      await loadTickets();
    } finally {
      setBulkLoading(false);
    }
  };

  // Single delete
  const handleDeleteSingle = async (ticket) => {
    if (!window.confirm(`Are you sure you want to delete communication thread "${ticket.subject}"? This cannot be undone.`)) return;
    try {
      await communicationsApi.delete(ticket.id);
      setTickets(prev => prev.filter(t => t.id !== ticket.id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(ticket.id);
        return next;
      });
    } catch (err) {
      alert('Failed to delete communication: ' + err.message);
    }
  };

  // Bulk delete
  const handleBulkDelete = async () => {
    if (selectedIds.size === 0) return;
    const count = selectedIds.size;
    const confirmMsg = `Are you sure you want to permanently delete ${count} selected communication ${count === 1 ? 'thread' : 'threads'}? This cannot be undone.`;
    if (!window.confirm(confirmMsg)) return;

    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await communicationsApi.bulkDelete(ids);
      setTickets(prev => prev.filter(t => !selectedIds.has(t.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to delete selected communications: ' + err.message);
      await loadTickets();
    } finally {
      setBulkLoading(false);
    }
  };

  const hasActiveFilters = Boolean(search || statusFilter !== 'all' || categoryFilter !== 'all' || sortBy !== 'newest');

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setCategoryFilter('all');
    setSortBy('newest');
    setCurrentPage(1);
  };

  return (
    <div style={{ paddingTop: 32, paddingBottom: 60 }}>
      <div className="page-container">
        {/* Page Header */}
        <PageHeader
          badge={{ label: 'SUPPORT', className: 'badge-blue', icon: <MessageCircle size={14} /> }}
          title={t('admin.communication.title', 'Communications & Feedback')}
          subtitle={t('admin.communication.subtitle', 'Manage incoming inquiries, user feedback, customer support threads, and responses.')}
        />

        {/* Stats Row */}
        <div style={{
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 24
        }}>
          <StatCard
            icon={<MessageCircle size={22} />}
            label="Total Inquiries"
            value={tickets.length}
            color="#2563eb"
          />
          <StatCard
            icon={<AlertCircle size={22} />}
            label="Open / Pending"
            value={countsByStatus.open}
            sub="Awaiting first response"
            color="#f27c22"
          />
          <StatCard
            icon={<Clock size={22} />}
            label="In Progress"
            value={countsByStatus.in_progress}
            sub="Ongoing discussions"
            color="#0284c7"
          />
          <StatCard
            icon={<CheckCircle2 size={22} />}
            label="Resolved"
            value={countsByStatus.resolved + countsByStatus.closed}
            sub="Successfully handled"
            color="#10b981"
          />
        </div>

        {/* ── Filter Toolbar ────────────────────────────────────────── */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '16px 18px',
          marginBottom: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 12
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center'
          }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search subject, message, sender name or email..."
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  outline: 'none',
                  background: '#ffffff',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Status Filter Dropdown */}
            <div style={{ minWidth: 150 }}>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="all">All Statuses ({tickets.length})</option>
                <option value="open">Open ({countsByStatus.open})</option>
                <option value="in_progress">In Progress ({countsByStatus.in_progress})</option>
                <option value="resolved">Resolved ({countsByStatus.resolved})</option>
                <option value="closed">Closed ({countsByStatus.closed})</option>
              </select>
            </div>

            {/* Category Filter */}
            <div style={{ minWidth: 150 }}>
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="all">All Categories</option>
                {categories.map(cat => {
                  const count = tickets.filter(t => (t.category || '').toLowerCase() === cat.toLowerCase()).length;
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Sort Order */}
            <div style={{ minWidth: 140 }}>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="newest">Newest First</option>
                <option value="oldest">Oldest First</option>
                <option value="subject_asc">Subject (A–Z)</option>
                <option value="status">Status Order</option>
              </select>
            </div>

            {/* Per Page */}
            <div style={{ minWidth: 100 }}>
              <select
                value={itemsPerPage}
                onChange={e => setItemsPerPage(e.target.value === 'all' ? 'all' : Number(e.target.value))}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value={3}>3 / page</option>
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
                <option value="all">Show All</option>
              </select>
            </div>

            {/* Clear Filters */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-ghost btn-sm"
                style={{ color: '#f27c22', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                title="Reset all search & filter criteria"
              >
                <RotateCcw size={13} /> Clear filters
              </button>
            )}
          </div>

          {/* Filter summary status line */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: '#64748b', paddingTop: 4 }}>
            <span>
              Showing <strong>{filtered.length}</strong> of <strong>{tickets.length}</strong> communications
              {hasActiveFilters && ' (filtered)'}
            </span>
            {selectedIds.size > 0 && (
              <span style={{ color: '#f27c22', fontWeight: 600 }}>
                {selectedIds.size} selected
              </span>
            )}
          </div>
        </div>

        {/* ── Table & Communications List ──────────────────────────── */}
        {loading ? (
          <div style={{
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            padding: 60,
            textAlign: 'center',
            color: '#94a3b8'
          }}>
            <div style={{ animation: 'spin 1s linear infinite', display: 'inline-block', marginBottom: 10 }}>⏳</div>
            <div>Loading communications...</div>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap" style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#ffffff', boxShadow: '0 2px 8px rgba(3, 3, 89, 0.04)' }}>
            <table className="admin-course-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th style={{ width: 44, textAlign: 'center', padding: '14px 12px' }}>
                    <input
                      type="checkbox"
                      checked={isAllVisibleSelected}
                      ref={el => { if (el) el.indeterminate = isSomeVisibleSelected; }}
                      onChange={handleSelectAllVisible}
                      style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#f27c22' }}
                      title="Select all visible communications"
                    />
                  </th>
                  <th>{t('admin.communication.subject', 'Subject')}</th>
                  <th>{t('admin.auditLog.user', 'User / Sender')}</th>
                  <th>{t('admin.faq.category', 'Category')}</th>
                  <th>{t('admin.dashboard.status', 'Status')}</th>
                  <th>{t('admin.communication.date', 'Submitted')}</th>
                  <th style={{ textAlign: 'right' }}>{t('admin.dashboard.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedTickets.map(ticket => {
                  const isSelected = selectedIds.has(ticket.id);
                  const senderName = ticket.user?.fullName ||
                    (ticket.user?.profile?.firstName ? `${ticket.user.profile.firstName} ${ticket.user.profile.lastName || ''}`.trim() : null) ||
                    ticket.senderName ||
                    'Anonymous User';
                  const senderEmail = ticket.user?.email || ticket.senderEmail || 'N/A';
                  const initials = senderName.split(' ').map(n => n[0]).slice(0, 2).join('').toUpperCase() || 'U';

                  return (
                    <tr
                      key={ticket.id}
                      style={{
                        background: isSelected ? 'rgba(242, 124, 34, 0.04)' : undefined,
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <td style={{ textAlign: 'center', padding: '14px 12px' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(ticket.id)}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#f27c22' }}
                        />
                      </td>

                      {/* Subject with message preview */}
                      <td style={{ maxWidth: 380 }}>
                        <div style={{ fontWeight: 600, color: 'var(--brand-primary, #030359)', fontSize: '0.94rem' }}>
                          <Link to={`/communications/${ticket.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
                            {ticket.subject || 'Untitled Inquiry'}
                          </Link>
                        </div>
                        {ticket.message && (
                          <div style={{
                            fontSize: '0.82rem',
                            color: '#64748b',
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            whiteSpace: 'nowrap',
                            maxWidth: 360,
                            marginTop: 2
                          }}>
                            {ticket.message}
                          </div>
                        )}
                      </td>

                      {/* User Info */}
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                          <div style={{
                            width: 32,
                            height: 32,
                            borderRadius: '50%',
                            background: 'linear-gradient(135deg, #030359 0%, #7c3aed 100%)',
                            color: '#ffffff',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.72rem',
                            fontWeight: 700,
                            flexShrink: 0
                          }}>
                            {initials}
                          </div>
                          <div>
                            <div style={{ color: '#0f172a', fontWeight: 600, fontSize: '0.88rem' }}>
                              {senderName}
                            </div>
                            <div style={{ color: '#64748b', fontSize: '0.78rem' }}>
                              {senderEmail}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Category */}
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          background: '#eff6ff',
                          color: '#2563eb',
                          borderRadius: 99,
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          border: '1px solid #dbeafe'
                        }}>
                          {ticket.category || 'General'}
                        </span>
                      </td>

                      {/* Quick Status Selector */}
                      <td>
                        <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                          <select
                            value={ticket.status || 'open'}
                            onChange={e => handleQuickStatusChange(ticket.id, e.target.value)}
                            disabled={updatingId === ticket.id}
                            style={{
                              padding: '4px 8px',
                              borderRadius: 6,
                              border: '1px solid #cbd5e1',
                              fontSize: '0.78rem',
                              fontWeight: 600,
                              background: '#ffffff',
                              color: ticket.status === 'open' ? '#ea580c' : ticket.status === 'resolved' ? '#059669' : ticket.status === 'in_progress' ? '#2563eb' : '#64748b',
                              cursor: 'pointer',
                              outline: 'none'
                            }}
                            title="Quickly change communication status"
                          >
                            <option value="open">Open</option>
                            <option value="in_progress">In Progress</option>
                            <option value="resolved">Resolved</option>
                            <option value="closed">Closed</option>
                          </select>
                        </div>
                      </td>

                      {/* Date */}
                      <td style={{ color: '#64748b', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {formatDate(ticket.createdAt)}
                      </td>

                      {/* Actions */}
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end', alignItems: 'center' }}>
                          <Link
                            to={`/communications/${ticket.id}`}
                            className="btn btn-secondary btn-sm"
                            style={{ display: 'inline-flex', alignItems: 'center', gap: 5, padding: '5px 12px', fontSize: '0.8rem' }}
                            title="View thread and send reply"
                          >
                            <Eye size={13} /> View & Reply
                          </Link>
                          <button
                            type="button"
                            onClick={() => handleDeleteSingle(ticket)}
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#ef4444', padding: '5px 8px', borderRadius: 6 }}
                            title="Delete this communication thread"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ padding: 48, textAlign: 'center', background: '#ffffff', borderRadius: 12 }}>
            <MessageCircle size={36} color="#94a3b8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.1rem', color: '#1e293b', marginBottom: 6 }}>No communications found</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>
              No messages match your selected search or filter criteria.
            </p>
            {hasActiveFilters && (
              <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
                <RotateCcw size={13} /> Reset Filters
              </button>
            )}
          </div>
        )}

        {/* ── Pagination ─────────────────────────────────────────────── */}
        {!loading && filtered.length > 0 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 16,
            marginTop: 20,
            padding: '12px 18px',
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            boxShadow: '0 2px 6px rgba(3, 3, 89, 0.03)'
          }}>
            <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Showing <strong style={{ color: '#1e293b' }}>{filtered.length === 0 ? 0 : ((currentPage - 1) * effectiveItemsPerPage) + 1}</strong> to <strong style={{ color: '#1e293b' }}>{Math.min(currentPage * effectiveItemsPerPage, filtered.length)}</strong> of <strong style={{ color: '#1e293b' }}>{filtered.length}</strong> communications (Page <strong style={{ color: '#ff8a00' }}>{currentPage}</strong> of <strong>{totalPages}</strong>)
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                style={{ height: 32, padding: '0 12px', fontSize: '0.8rem' }}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                .map((page, idx, arr) => {
                  const prevPage = arr[idx - 1];
                  const hasGap = prevPage && page - prevPage > 1;
                  const isActive = currentPage === page;
                  return (
                    <span key={page} style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                      {hasGap && <span style={{ padding: '0 4px', color: '#94a3b8' }}>…</span>}
                      <button
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        style={{
                          minWidth: 32,
                          height: 32,
                          padding: '0 8px',
                          borderRadius: 6,
                          fontSize: '0.82rem',
                          fontWeight: isActive ? 700 : 500,
                          border: isActive ? '1px solid #ff8a00' : '1px solid #e2e8f0',
                          background: isActive ? '#ff8a00' : '#ffffff',
                          color: isActive ? '#ffffff' : '#334155',
                          cursor: 'pointer',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {page}
                      </button>
                    </span>
                  );
                })}
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                style={{ height: 32, padding: '0 12px', fontSize: '0.8rem' }}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* ── Bulk Actions Floating Bar ──────────────────────────────── */}
        <BulkActionBar
          selectedCount={selectedIds.size}
          singularLabel="thread"
          pluralLabel="threads"
          onClear={() => setSelectedIds(new Set())}
          loading={bulkLoading}
        >
          <button
            type="button"
            className="bulk-btn bulk-btn--in-progress"
            onClick={() => handleBulkStatusUpdate('in_progress')}
            disabled={bulkLoading}
            title="Mark all selected as In Progress"
          >
            <Clock size={14} /> Mark In Progress
          </button>
          <button
            type="button"
            className="bulk-btn bulk-btn--resolved"
            onClick={() => handleBulkStatusUpdate('resolved')}
            disabled={bulkLoading}
            title="Mark all selected as Resolved"
          >
            <CheckCircle2 size={14} /> Mark Resolved
          </button>
          <button
            type="button"
            className="bulk-btn bulk-btn--closed"
            onClick={() => handleBulkStatusUpdate('closed')}
            disabled={bulkLoading}
            title="Mark all selected as Closed"
          >
            <Archive size={14} /> Mark Closed
          </button>
          <button
            type="button"
            className="bulk-btn bulk-btn--danger"
            onClick={handleBulkDelete}
            disabled={bulkLoading}
            title="Permanently delete all selected communication threads"
          >
            <Trash2 size={14} /> {bulkLoading ? 'Deleting…' : 'Delete Selected'}
          </button>
        </BulkActionBar>
      </div>
    </div>
  );
}
