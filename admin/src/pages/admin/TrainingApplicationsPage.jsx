import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle, Calendar, CheckCircle2, Clock, Edit2, Eye, RefreshCw, User, Phone, MessageSquare, Plus, Trash2, ArrowLeft, GraduationCap } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { servicesApi } from '../../services/servicesApi';
import { formatDate } from '../../utils';

export default function TrainingApplicationsPage() {
  const navigate = useNavigate();
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [updating, setUpdating] = useState(null);
  const [deleting, setDeleting] = useState(null);

  const loadApplications = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await servicesApi.getTrainingApplications();
      const list = Array.isArray(data) ? data : data?.data ?? [];
      setApplications(list);
    } catch (err) {
      console.error('Error loading training applications:', err);
      setError(err.message || 'Failed to load training applications');
      setApplications([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadApplications();
  }, []);

  const filtered = useMemo(() => {
    return applications.filter((application) => {
      const matchSearch = !search ||
        application.trainingName?.toLowerCase().includes(search.toLowerCase()) ||
        application.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
        application.user?.email?.toLowerCase().includes(search.toLowerCase()) ||
        application.organization?.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || application.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [applications, search, statusFilter]);

  const handleStatusUpdate = async (id, newStatus) => {
    try {
      setUpdating(id);
      await servicesApi.updateTrainingApplicationStatus({ id, status: newStatus });
      setApplications((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: newStatus } : c))
      );
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdating(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this application?')) return;

    try {
      setDeleting(id);
      await servicesApi.deleteTrainingApplication(id);
      setApplications((prev) => prev.filter((c) => c.id !== id));
    } catch (err) {
      alert('Failed to delete application: ' + err.message);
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
          badge={{ label: 'APPLICATIONS', className: 'badge-orange' }}
          title="Training Applications"
          subtitle={`Manage ${applications.length} training applications`}
        >
          <Link to="/services/training" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> Back to Training
          </Link>
          <button className="btn btn-ghost btn-sm" onClick={loadApplications} disabled={loading}>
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
            placeholder="Search by training name, client, or organization…"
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
                  {key === 'all' ? applications.length : applications.filter(c => c.status === key).length}
                </span>
              </button>
            ))}
          </div>

          {hasActiveFilters && (
            <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>
          )}
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
          Showing <strong style={{ color: '#030359' }}>{filtered.length}</strong> of {applications.length} applications
        </p>

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>Loading applications…</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap" style={{ overflowX: 'auto' }}>
            <table className="admin-course-table" style={{ width: '100%' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th>Training</th>
                  <th>Organization</th>
                  <th>Contact</th>
                  <th>Participants</th>
                  <th>Preferred Dates</th>
                  <th>Status</th>
                  <th>Created</th>
                  <th style={{ textAlign: 'right' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((application) => {
                  const status = getStatusBadge(application.status);
                  return (
                    <tr key={application.id} style={{ borderBottom: '1px solid #e2e8f0' }}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                          <GraduationCap size={14} color="#64748b" />
                          <div>
                            <div style={{ fontWeight: 600, color: '#030359' }}>{application.trainingName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{application.user?.fullName || 'Unknown'}</div>
                          </div>
                        </div>
                      </td>
                      <td>
                        <div style={{ fontWeight: 500, color: '#030359' }}>{application.organization || 'Individual'}</div>
                        <div style={{ fontSize: '0.75rem', color: '#64748b' }}>{application.user?.email || ''}</div>
                      </td>
                      <td>
                        {application.phone ? (
                          <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.85rem', color: '#64748b' }}>
                            <Phone size={14} />
                            {application.phone}
                          </div>
                        ) : '-'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {application.participantCount ? `${application.participantCount} participants` : 'Not specified'}
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {application.preferredDates || 'Not specified'}
                      </td>
                      <td>
                        <span className={`badge ${status.className}`}>
                          {status.label}
                        </span>
                      </td>
                      <td style={{ fontSize: '0.85rem', color: '#64748b' }}>
                        {formatDate(application.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right' }}>
                        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', alignItems: 'center' }}>
                          <select
                            className="select"
                            style={{ padding: '6px 10px', fontSize: '0.8rem', minWidth: 120 }}
                            value={application.status}
                            onChange={(e) => handleStatusUpdate(application.id, e.target.value)}
                            disabled={updating === application.id}
                          >
                            <option value="new">New</option>
                            <option value="contacted">Contacted</option>
                            <option value="in_progress">In Progress</option>
                            <option value="closed_won">Completed</option>
                            <option value="closed_lost">Cancelled</option>
                          </select>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/services/training/applications/${application.id}`)}
                            title="View Details"
                          >
                            <Eye size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => navigate(`/services/training/applications/${application.id}/edit`)}
                            title="Edit"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDelete(application.id)}
                            disabled={deleting === application.id}
                            style={{ color: deleting === application.id ? '#cbd5e1' : '#dc2626' }}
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
            <p style={{ color: '#94a3b8' }}>No training applications match the current filters.</p>
          </div>
        )}
      </div>
    </div>
  );
}