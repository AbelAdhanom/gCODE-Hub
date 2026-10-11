import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle2, Clock, Edit2, MessageSquare, Phone, ArrowLeft, AlertCircle, RefreshCw, User, FileText } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { formatDate } from '../utils';

export default function ConsultationDetailPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [consultation, setConsultation] = useState(null);

  const loadConsultation = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setError(t('consultationDetail.authRequired'));
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/v1/consultations/mine/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        throw new Error(t('consultationDetail.loadError'));
      }

      const data = await response.json();
      setConsultation(data);
    } catch (err) {
      setError(err.message || t('consultationDetail.loadError'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultation();
  }, [id, t]);

  const getStatusBadge = (status) => {
    const badges = {
      new: { className: 'badge-teal', label: t('consultationManagement.status.new') },
      contacted: { className: 'badge-blue', label: t('consultationManagement.status.contacted') },
      in_progress: { className: 'badge-amber', label: t('consultationManagement.status.inProgress') },
      closed_won: { className: 'badge-green', label: t('consultationManagement.status.completed') },
      closed_lost: { className: 'badge-red', label: t('consultationManagement.status.cancelled') },
    };
    return badges[status] || { className: 'badge-slate', label: status || t('consultationManagement.status.unknown') };
  };

  if (loading) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
          <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
          <p>{t('consultationManagement.loading')}</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <AlertCircle size={48} color="#ef4444" style={{ marginBottom: 16 }} />
          <h2 style={{ color: '#030359', marginBottom: 8 }}>{t('consultationDetail.errorTitle')}</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>{error}</p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/my-consultations')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={14} />
            {t('myConsultations.title')}
          </button>
        </div>
      </div>
    );
  }

  if (!consultation) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 40, textAlign: 'center' }}>
          <MessageSquare size={48} color="#64748b" style={{ marginBottom: 16 }} />
          <h2 style={{ color: '#030359', marginBottom: 8 }}>{t('consultationDetail.notFound')}</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>
            {t('consultationDetail.notFoundText')}
          </p>
          <button 
            className="btn btn-primary" 
            onClick={() => navigate('/my-consultations')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={14} />
            {t('myConsultations.title')}
          </button>
        </div>
      </div>
    );
  }

  const status = getStatusBadge(consultation.status);

  return (
    <div className="page-container">
      <div className="page-header">
        <Link to="/my-consultations" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ArrowLeft size={14} />
          {t('myConsultations.title')}
        </Link>
        <h1 className="page-title">{t('consultationDetail.detailsTitle')}</h1>
        <p style={{ color: '#64748b' }}>{t('consultationDetail.detailsSubtitle')}</p>
      </div>

      <div className="card" style={{ maxWidth: 900, margin: '0 auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 24 }}>
          <div>
            <span className={`badge ${status.className}`} style={{ marginBottom: 12 }}>
              {status.label}
            </span>
            <h2 style={{ color: '#030359', fontSize: '1.5rem', marginBottom: 8 }}>
              {consultation.subject}
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.95rem' }}>
              {t('consultationDetail.requestId')}: {consultation.id}
            </p>
          </div>
          <button 
            className="btn btn-secondary"
            onClick={() => navigate(`/consultations/${consultation.id}/edit`)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <Edit2 size={14} />
            {t('common.edit')}
          </button>
        </div>

        <div style={{ marginBottom: 24 }}>
          <h3 style={{ color: '#030359', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
            <FileText size={18} />
            {t('consultationManagement.description')}
          </h3>
          <div style={{ 
            padding: 16, 
            background: 'rgba(255,255,255,0.05)', 
            borderRadius: 8, 
            lineHeight: 1.6,
            color: '#334155',
            whiteSpace: 'pre-wrap'
          }}>
            {consultation.description}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: 20, marginBottom: 24 }}>
          <div style={{ padding: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#64748b', marginBottom: 8 }}>
              <Clock size={14} />
              <span>{t('consultationDetail.requestedOn')}</span>
            </div>
            <div style={{ fontSize: '1rem', color: '#030359', fontWeight: 500 }}>
              {formatDate(consultation.createdAt)}
            </div>
          </div>

          {consultation.preferredDate && (
            <div style={{ padding: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#64748b', marginBottom: 8 }}>
                <Calendar size={14} />
                <span>{t('consultationManagement.preferredDate')}</span>
              </div>
              <div style={{ fontSize: '1rem', color: '#030359', fontWeight: 500 }}>
                {formatDate(consultation.preferredDate)}
              </div>
            </div>
          )}

          {consultation.scheduledAt && (
            <div style={{ padding: 16, background: 'rgba(16,185,129,0.1)', borderRadius: 8, border: '1px solid rgba(16,185,129,0.2)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#64748b', marginBottom: 8 }}>
                <CheckCircle2 size={14} />
                <span>{t('consultationDetail.scheduledDate')}</span>
              </div>
              <div style={{ fontSize: '1rem', color: '#10b981', fontWeight: 500 }}>
                {formatDate(consultation.scheduledAt)}
              </div>
            </div>
          )}

          {consultation.contactPhone && (
            <div style={{ padding: 16, background: 'rgba(255,255,255,0.05)', borderRadius: 8 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: '0.85rem', color: '#64748b', marginBottom: 8 }}>
                <Phone size={14} />
                <span>{t('consultationManagement.phone')}</span>
              </div>
              <div style={{ fontSize: '1rem', color: '#030359', fontWeight: 500 }}>
                {consultation.contactPhone}
              </div>
            </div>
          )}
        </div>

        {consultation.meetingNotes && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ color: '#030359', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <MessageSquare size={18} />
              {t('consultationDetail.meetingNotes')}
            </h3>
            <div style={{ 
              padding: 16, 
              background: 'rgba(59,130,246,0.1)', 
              borderRadius: 8, 
              border: '1px solid rgba(59,130,246,0.2)',
              lineHeight: 1.6,
              color: '#334155',
              whiteSpace: 'pre-wrap'
            }}>
              {consultation.meetingNotes}
            </div>
          </div>
        )}

        {consultation.attachmentUrl && (
          <div style={{ marginBottom: 24 }}>
            <h3 style={{ color: '#030359', marginBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
              <FileText size={18} />
              {t('consultationDetail.attachment')}
            </h3>
            <a 
              href={consultation.attachmentUrl} 
              target="_blank" 
              rel="noopener noreferrer"
              className="btn btn-secondary"
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <MessageSquare size={14} />
              {t('myConsultations.viewAttachment')}
            </a>
          </div>
        )}

        <div style={{ borderTop: '1px solid rgba(255,255,255,0.1)', paddingTop: 20, display: 'flex', gap: 12 }}>
          <button 
            className="btn btn-primary"
            onClick={() => navigate(`/consultations/${consultation.id}/edit`)}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <Edit2 size={14} />
            {t('consultationManagement.editTitle')}
          </button>
          <button 
            className="btn btn-secondary"
            onClick={() => navigate('/my-consultations')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={14} />
            {t('consultationDetail.backToList')}
          </button>
        </div>
      </div>
    </div>
  );
}