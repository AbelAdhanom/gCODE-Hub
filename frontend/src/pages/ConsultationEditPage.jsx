import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle2, Clock, MessageSquare, Phone, Save, ArrowLeft, AlertCircle, RefreshCw } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';

export default function ConsultationEditPage() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    contactPhone: '',
    preferredDate: '',
    attachmentUrl: '',
  });

  const loadConsultation = async () => {
    const token = localStorage.getItem('auth_token');
    if (!token) {
      setError(t('consultationManagement.authRequired'));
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
        throw new Error(t('consultationManagement.errors.load'));
      }

      const data = await response.json();
      setFormData({
        subject: data.subject || '',
        description: data.description || '',
        contactPhone: data.contactPhone || '',
        preferredDate: data.preferredDate ? data.preferredDate.split('T')[0] : '',
        attachmentUrl: data.attachmentUrl || '',
      });
    } catch (err) {
      setError(err.message || t('consultationManagement.errors.load'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadConsultation();
  }, [id, t]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.subject.trim()) {
      setError(t('consultationManagement.errors.subject'));
      return false;
    }
    if (formData.subject.length > 255) {
      setError(t('consultationManagement.errors.subjectLength'));
      return false;
    }
    if (!formData.description.trim()) {
      setError(t('consultationManagement.errors.description'));
      return false;
    }
    if (formData.contactPhone && !/^\+?[0-9\s().-]{7,20}$/.test(formData.contactPhone.trim())) {
      setError(t('consultationManagement.errors.phone'));
      return false;
    }
    if (formData.preferredDate && new Date(formData.preferredDate) < new Date()) {
      setError(t('consultationManagement.errors.futureDate'));
      return false;
    }
    if (formData.attachmentUrl && !/^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+[/#?]?.*$/.test(formData.attachmentUrl.trim())) {
      setError(t('consultationManagement.errors.url'));
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${import.meta.env.VITE_API_URL}/v1/consultations/mine/${id}`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error(t('consultationManagement.errors.update'));
      }

      setSuccess(true);
    } catch (err) {
      setError(err.message || t('consultationManagement.errors.update'));
    } finally {
      setSubmitting(false);
    }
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

  if (success) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
          <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: 24 }} />
          <h2 style={{ color: '#030359', marginBottom: 8 }}>{t('consultationManagement.editSuccessTitle')}</h2>
          <p style={{ color: '#64748b', marginBottom: 24 }}>
            {t('consultationManagement.editSuccessMessage')}
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/my-consultations')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <MessageSquare size={14} />
              {t('myConsultations.title')}
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => navigate('/my-consultations')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ArrowLeft size={14} />
              {t('consultationManagement.backConsultations')}
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <Link to="/my-consultations" className="btn btn-ghost btn-sm" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 16 }}>
          <ArrowLeft size={14} />
          {t('consultationManagement.backMyConsultations')}
        </Link>
        <h1 className="page-title">{t('consultationManagement.editTitle')}</h1>
        <p style={{ color: '#64748b' }}>{t('consultationManagement.editSubtitle')}</p>
      </div>

      <div className="card" style={{ maxWidth: 800, margin: '0 auto' }}>
        {error && (
          <div className="alert alert-error" style={{ marginBottom: 24 }}>
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="form-group">
          <div className="form-group">
            <label htmlFor="subject">{t('consultationManagement.subject')} *</label>
            <input
              type="text"
              id="subject"
              name="subject"
              value={formData.subject}
              onChange={handleChange}
              placeholder={t('consultationManagement.subjectPlaceholder')}
              className="input"
              required
              maxLength={255}
            />
          </div>

          <div className="form-group">
            <label htmlFor="description">{t('consultationManagement.description')} *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder={t('consultationManagement.descriptionPlaceholder')}
              className="textarea"
              rows={6}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="contactPhone">{t('consultationManagement.phone')}</label>
            <input
              type="tel"
              id="contactPhone"
              name="contactPhone"
              value={formData.contactPhone}
              onChange={handleChange}
              placeholder="+251 911 234 567"
              className="input"
            />
          </div>

          <div className="form-group">
            <label htmlFor="preferredDate">{t('consultationManagement.preferredDate')}</label>
            <input
              type="date"
              id="preferredDate"
              name="preferredDate"
              value={formData.preferredDate}
              onChange={handleChange}
              className="input"
              min={new Date().toISOString().split('T')[0]}
            />
          </div>

          <div className="form-group">
            <label htmlFor="attachmentUrl">{t('consultationManagement.attachment')}</label>
            <input
              type="url"
              id="attachmentUrl"
              name="attachmentUrl"
              value={formData.attachmentUrl}
              onChange={handleChange}
              placeholder="https://drive.google.com/your-document-link"
              className="input"
            />
          </div>

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={submitting}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              {submitting ? (
                <>
                  <Clock size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                  {t('consultationManagement.updating')}
                </>
              ) : (
                <>
                  <Save size={14} />
                  {t('consultationManagement.update')}
                </>
              )}
            </button>
            <button 
              type="button" 
              className="btn btn-secondary"
              onClick={() => navigate('/my-consultations')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ArrowLeft size={14} />
              {t('common.cancel')}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}