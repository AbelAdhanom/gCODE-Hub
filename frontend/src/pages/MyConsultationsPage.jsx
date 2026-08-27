import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, Edit2, Eye, MessageSquare, Phone, Plus, RefreshCw, Trash2, User, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { isNetworkError, publicApi } from '../services/publicApi';
import { formatDate } from '../utils';

export default function MyConsultationsPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [deleting, setDeleting] = useState(null);

  const loadConsultations = async () => {
    try {
      setLoading(true);
      setError('');
      const data = await publicApi.getMyConsultations();
      setConsultations(Array.isArray(data) ? data : []);
    } catch (err) {
      if (!isNetworkError(err)) {
        setError(err.message || 'Failed to load consultations');
      }
      setConsultations([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultations();
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this consultation request?')) return;

    try {
      setDeleting(id);
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/v1/consultations/mine/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error('Failed to delete consultation');
      }

      setConsultations((prev) => prev.filter(c => c.id !== id));
    } catch (err) {
      alert('Failed to delete consultation: ' + err.message);
    } finally {
      setDeleting(null);
    }
  };

  const filtered = consultations.filter((consultation) => {
    const matchSearch = !search ||
      consultation.subject?.toLowerCase().includes(search.toLowerCase()) ||
      consultation.description?.toLowerCase().includes(search.toLowerCase());
    const matchStatus = statusFilter === 'all' || consultation.status === statusFilter;
    return matchSearch && matchStatus;
  });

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
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">My Consultations</h1>
        <p className="page-subtitle">Manage your consultation requests and track their progress</p>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: 24 }}>
          <AlertCircle size={15} />
          <span>{error}</span>
        </div>
      )}

      <div style={{ display: 'flex', gap: 16, marginBottom: 20, flexWrap: 'wrap', alignItems: 'center' }}>
        <button 
          className="btn btn-primary" 
          onClick={() => navigate('/consultations/create')}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <Plus size={14} />
          New Consultation
        </button>
        
        <button 
          className="btn btn-ghost" 
          onClick={loadConsultations} 
          disabled={loading}
          style={{ display: 'flex', alignItems: 'center', gap: 8 }}
        >
          <RefreshCw size={14} style={{ animation: loading ? 'spin 0.8s linear infinite' : 'none' }} />
          {loading ? 'Loading...' : 'Refresh'}
        </button>

        <input
          type="text"
          placeholder="Search consultations..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="input"
          style={{ maxWidth: 300, minWidth: 200 }}
        />

        <select
          className="select"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          style={{ width: 'auto', minWidth: 150 }}
        >
          <option value="all">All Status</option>
          <option value="new">New</option>
          <option value="contacted">Contacted</option>
          <option value="in_progress">In Progress</option>
          <option value="closed_won">Completed</option>
          <option value="closed_lost">Cancelled</option>
        </select>

        {hasActiveFilters && (
          <button className="btn btn-ghost" onClick={clearFilters}>Clear filters</button>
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
        <div className="grid-2">
          {filtered.map((consultation) => {
            const status = getStatusBadge(consultation.status);
            return (
              <div key={consultation.id} className="card">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
                  <div>
                    <span className={`badge ${status.className}`} style={{ marginBottom: 8 }}>
                      {status.label}
                    </span>
                    <h3 style={{ color: '#030359', fontSize: '1.1rem', marginBottom: 4 }}>
                      {consultation.subject}
                    </h3>
                    <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: 12 }}>
                      {consultation.description}
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: 8 }}>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => navigate(`/consultations/${consultation.id}/view`)}
                      title="View Details"
                    >
                      <Eye size={14} />
                    </button>
                    <button
                      className="btn btn-ghost btn-sm"
                      onClick={() => navigate(`/consultations/${consultation.id}/edit`)}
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
                </div>

                <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 16, display: 'grid', gap: 12 }}>
                  {consultation.preferredDate && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: '#64748b' }}>
                      <Calendar size={14} />
                      <span>Preferred: {formatDate(consultation.preferredDate)}</span>
                    </div>
                  )}
                  
                  {consultation.contactPhone && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: '#64748b' }}>
                      <Phone size={14} />
                      <span>{consultation.contactPhone}</span>
                    </div>
                  )}

                  {consultation.scheduledAt && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.9rem', color: '#10b981' }}>
                      <CheckCircle2 size={14} />
                      <span>Scheduled: {formatDate(consultation.scheduledAt)}</span>
                    </div>
                  )}

                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#94a3b8' }}>
                    <Clock size={14} />
                    <span>Requested: {formatDate(consultation.createdAt)}</span>
                  </div>

                  {consultation.meetingNotes && (
                    <div style={{ marginTop: 8, padding: 12, background: 'rgba(255,255,255,0.05)', borderRadius: 8, fontSize: '0.85rem', color: '#64748b' }}>
                      <MessageSquare size={14} style={{ marginBottom: 4 }} />
                      <strong>Notes:</strong> {consultation.meetingNotes}
                    </div>
                  )}

                  {consultation.attachmentUrl && (
                    <a 
                      href={consultation.attachmentUrl} 
                      target="_blank" 
                      rel="noopener noreferrer"
                      className="btn btn-secondary btn-sm"
                      style={{ display: 'inline-flex', alignItems: 'center', gap: 6, marginTop: 8 }}
                    >
                      <MessageSquare size={14} />
                      View Attachment
                    </a>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <MessageSquare size={48} color="#64748b" style={{ marginBottom: 16 }} />
          <h3 style={{ color: '#030359', marginBottom: 8 }}>No consultations found</h3>
          <p style={{ color: '#64748b', marginBottom: 16 }}>
            {hasActiveFilters ? 'Try adjusting your filters or' : 'Start by requesting a consultation'}
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/consultations/create')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <Plus size={14} />
            Request Consultation
          </button>
        </div>
      )}
    </div>
  );
}