import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MessageSquare, Phone, User, AlertCircle, Edit2 } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { consultationsApi } from '../../services/consultationsApi';
import { formatDate } from '../../utils';

export default function ConsultationDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [consultation, setConsultation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);
  const [notes, setNotes] = useState('');

  const loadConsultation = async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await consultationsApi.getById(id);
      setConsultation(data);
      setNotes(data.meetingNotes || '');
    } catch (err) {
      console.error('Error loading consultation:', err);
      setError(err.message || 'Failed to load consultation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultation();
  }, [id]);

  const handleStatusUpdate = async (newStatus) => {
    try {
      setUpdating(true);
      await consultationsApi.updateStatus({ id, status: newStatus, meetingNotes: notes });
      setConsultation((prev) => ({ ...prev, status: newStatus, meetingNotes: notes }));
    } catch (err) {
      alert('Failed to update status: ' + err.message);
    } finally {
      setUpdating(false);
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

  if (loading) {
    return (
      <div style={{ paddingTop: 32 }}>
        <div className="page-container">
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <Clock size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>Loading consultation details…</p>
          </div>
        </div>
      </div>
    );
  }

  if (error || !consultation) {
    return (
      <div style={{ paddingTop: 32 }}>
        <div className="page-container">
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <AlertCircle size={48} color="#dc2626" style={{ marginBottom: 16 }} />
            <h3 style={{ color: '#030359', marginBottom: 8 }}>Error</h3>
            <p style={{ color: '#64748b', marginBottom: 16 }}>{error || 'Consultation not found'}</p>
            <Link to="/services/consultancy/requests" className="btn btn-primary">← Back to Consultation Requests</Link>
          </div>
        </div>
      </div>
    );
  }

  const status = getStatusBadge(consultation.status);

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'REQUEST', className: 'badge-orange' }}
          title={consultation.subject}
          subtitle={`Requested by ${consultation.user?.fullName || 'Unknown'}`}
        >
          <Link to="/services/consultancy/requests" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} style={{ marginRight: 4 }} />
            Back to Consultation Requests
          </Link>
        </PageHeader>

        <div className="grid-2" style={{ gap: 24 }}>
          <div className="card">
            <h3 style={{ color: '#030359', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={18} />
              Consultation Details
            </h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Subject
              </label>
              <div style={{ fontSize: '1rem', color: '#030359', fontWeight: 500 }}>
                {consultation.subject}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Description
              </label>
              <div style={{ fontSize: '0.95rem', color: '#475569', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
                {consultation.description}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Status
              </label>
              <span className={`badge ${status.className}`}>
                {status.label}
              </span>
            </div>

            {consultation.attachmentUrl && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                  Attachment
                </label>
                <a 
                  href={consultation.attachmentUrl} 
                  target="_blank" 
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm"
                  style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}
                >
                  <MessageSquare size={14} />
                  View Attachment
                </a>
              </div>
            )}
          </div>

          <div className="card">
            <h3 style={{ color: '#030359', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
              <User size={18} />
              Client Information
            </h3>
            
            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Name
              </label>
              <div style={{ fontSize: '1rem', color: '#030359', fontWeight: 500 }}>
                {consultation.user?.fullName || 'Unknown'}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Email
              </label>
              <div style={{ fontSize: '0.95rem', color: '#475569' }}>
                {consultation.user?.email || 'Not provided'}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Phone
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.95rem', color: '#475569' }}>
                <Phone size={14} />
                {consultation.contactPhone || 'Not provided'}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Preferred Date
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.95rem', color: '#475569' }}>
                <Calendar size={14} />
                {consultation.preferredDate ? formatDate(consultation.preferredDate) : 'Not specified'}
              </div>
            </div>

            <div style={{ marginBottom: 16 }}>
              <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                Requested
              </label>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.95rem', color: '#475569' }}>
                <Clock size={14} />
                {formatDate(consultation.createdAt)}
              </div>
            </div>

            {consultation.scheduledAt && (
              <div style={{ marginBottom: 16 }}>
                <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
                  Scheduled
                </label>
                <div style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: '0.95rem', color: '#475569' }}>
                  <CheckCircle2 size={14} color="#10b981" />
                  {formatDate(consultation.scheduledAt)}
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card" style={{ marginTop: 24 }}>
          <h3 style={{ color: '#030359', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 8 }}>
            <Edit2 size={18} />
            Update Status & Notes
          </h3>
          
          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
              Meeting Notes
            </label>
            <textarea
              className="textarea"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Add meeting notes, next steps, or any other relevant information..."
              rows={4}
              style={{ width: '100%' }}
            />
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ fontSize: '0.85rem', fontWeight: 600, color: '#64748b', display: 'block', marginBottom: 4 }}>
              Status
            </label>
            <select
              className="select"
              value={consultation.status}
              onChange={(e) => handleStatusUpdate(e.target.value)}
              disabled={updating}
              style={{ width: 'auto', minWidth: 200 }}
            >
              <option value="new">New</option>
              <option value="contacted">Contacted</option>
              <option value="in_progress">In Progress</option>
              <option value="closed_won">Completed</option>
              <option value="closed_lost">Cancelled</option>
            </select>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button
              className="btn btn-primary"
              onClick={() => handleStatusUpdate(consultation.status)}
              disabled={updating}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              {updating ? (
                <>
                  <Clock size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                  Updating...
                </>
              ) : (
                <>
                  <CheckCircle2 size={14} />
                  Update Status
                </>
              )}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => navigate(`/services/consultancy/requests/${consultation.id}/edit`)}
              style={{ display: 'flex', alignItems: 'center', gap: 8 }}
            >
              <Edit2 size={14} />
              Edit Request
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}