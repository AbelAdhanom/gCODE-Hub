import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, Edit2, Eye, RefreshCw, User, Phone, MessageSquare, Plus, Trash2, ArrowLeft } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { consultationsApi } from '../../services/consultationsApi';
import { formatDate } from '../../utils';

export default function ConsultationManagementPage() {
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;


  const loadConsultations = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await consultationsApi.getAll();
      const list = Array.isArray(data) ? data : data?.data ?? [];
      setConsultations(list);
    } catch (err) {
      console.error('Error loading consultations:', err);
      setError(err.message || 'Failed to load consultations');
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

  const filtered = useMemo(() => {
    return consultations.filter((consultation) => {
      const matchSearch = !search ||
        consultation.subject?.toLowerCase().includes(search.toLowerCase()) ||
        consultation.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        consultation.user?.email?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || consultation.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [consultations, search, statusFilter]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedConsultations = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);


  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setUpdating(id);
      await consultationsApi.updateStatus({ id, status: newStatus });
      setConsultations((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this consultation?')) return;

    try {
      setDeleting(id);
      await consultationsApi.delete(id);
      setConsultations((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert('Failed to delete consultation: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      new: { className: 'badge-teal', label: 'New' },
      contacted: { className: 'badge-blue', label: 'Contacted' },
      in_progress: { className: 'badge-amber', label: 'In Progress' },
      closed_won: { className: 'badge-green', label: 'Completed' },
      closed_lost: { className: 'badge-red', label: 'Cancelled' },
    };
    return badges[status] || { className: 'badge-slate', label: status || 'Unknown' };
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const hasActiveFilters = search || statusFilter !== 'all';

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'REQUESTS', className: 'badge-orange' }}
          title="Consultation Requests"
          subtitle={`Manage ${consultations.length} consultation requests`}
        >
          <Link to="/services/consultancy" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to Consultancy
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={loadConsultations} disabled={loading}>
            <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
            {loading ? 'Loading…' : 'Refresh'}
          </button>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder="Search by subject, client name, or email…"
            style={{ maxWidth: 380 }}
          />

          <div className="tab-bar">
            {[
              { key: 'all', label: 'All' },
              { key: 'new', label: 'New' },
              { key: 'contacted', label: 'Contacted' },
              { key: 'in_progress', label: 'In Progress' },
              { key: 'closed_won', label: 'Completed' },
              { key: 'closed_lost', label: 'Cancelled' },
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
                  {key === 'all' ? consultations.length : consultations.filter(c => c.status === key).length}
                </span>
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          Showing <strong style={{ color: '#030359' }}>{filtered.length}</strong> of {consultations.length} consultations
        </p>

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>Loading consultations…</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap" style={{ overflowX: 'auto' }}>
            <table className="admin-course-table" style={{ width: '100%' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th>Subject</th>
                  <th>Client</th>
                  <th>Contact</th>
                  <th>Preferred Date</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedConsultations.map((consultation) => {
                  const status = getStatusBadge(consultation.status);
                  return (
                    <tr key={consultation.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td>
                        <div style={{ fontWeight: 600, color: '#030359' }}>{consultation.subject}</div>
                        <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: 4, maxWidth: 300, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {consultation.description}
                        </div>
                      </td>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <User size={14} color="#64748b" />
                          <div>
                            <div style={{ fontWeight: 500, color: '#030359' }}>{consultation.user?.fullName || 'Unknown'}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{consultation.user?.email || ''}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        {consultation.contactPhone ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', color: '#64748b' }}>
                            <Phone size={14} />
                            {consultation.contactPhone}
                          </div>
                        ) : '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {consultation.preferredDate ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                            <Calendar size={14} />
                            {formatDate(consultation.preferredDate)}
                          </div>
                        ) : 'Not specified'}
                      </td>
                      <td>
                        <span className={`badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {formatDate(consultation.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                          <select
                            className="select"
                            style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 120 }}
                            value={consultation.status}
                            onChange={(e) => handleStatusUpdate(consultation.id, e.target.value)}
                            disabled={updating === consultation.id}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="closed_won">Completed</option>
                            <option value="closed_lost">Cancelled</option>
                          </select>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/services/consultancy/requests/${consultation.id}`)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/services/consultancy/requests/${consultation.id}/edit`)}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDelete(consultation.id)}
                            disabled={deleting === consultation.id}
                            style={{ color: deleting === consultation.id ? '#cbd5e1' : '#dc2626' }}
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
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#94a3b8' }}>No consultation requests match the current filters.</p>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>Page {currentPage} of {totalPages}</span>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}