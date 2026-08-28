import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Calendar, CheckCircle2, Clock, MessageSquare, Phone, Save, User, AlertCircle, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { consultationsApi } from '../../services/consultationsApi';
import { formatDate } from '../../utils';

export default function ConsultationFormPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [users, setUsers] = useState([]);
  const [loadingUsers, setLoadingUsers] = useState(true);
  
  const [formData, setFormData] = useState({
    userId: '',
    subject: '',
    description: '',
    contactPhone: '',
    preferredDate: '',
    attachmentUrl: '',
  });

  const isEdit = !!id;

  const loadUsers = async () => {
    try {
      setLoadingUsers(true);
      const data = await consultationsApi.getAll();
      // Extract unique users from consultations
      const uniqueUsers = data.reduce((acc, consultation) => {
        if (consultation.user && !acc.find(u => u.id === consultation.user.id)) {
          acc.push(consultation.user);
        }
        return acc;
      }, []);
      setUsers(uniqueUsers);
    } catch (err) {
      console.error('Error loading users:', err);
      // Continue without users - admin can create without user assignment
    } finally {
      setLoadingUsers(false);
    }
  };

  const loadConsultation = async () => {
    if (!isEdit) return;

    try {
      setLoading(true);
      setError('');
      const data = await consultationsApi.getById(id);
      setFormData({
        userId: data.userId || '',
        subject: data.subject || '',
        description: data.description || '',
        contactPhone: data.contactPhone || '',
        preferredDate: data.preferredDate ? data.preferredDate.split('T')[0] : '',
        attachmentUrl: data.attachmentUrl || '',
      });
    } catch (err) {
      setError(err.message || 'Failed to load consultation');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadUsers();
    if (isEdit) {
      loadConsultation();
    }
  }, [id]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateForm = () => {
    if (!formData.subject.trim()) {
      setError('Subject is required');
      return false;
    }
    if (formData.subject.length > 255) {
      setError('Subject must be less than 255 characters');
      return false;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return false;
    }
    if (formData.contactPhone && !/^\+?[0-9\s().-]{7,20}$/.test(formData.contactPhone.trim())) {
      setError('Please enter a valid phone number');
      return false;
    }
    if (formData.preferredDate && new Date(formData.preferredDate) < new Date()) {
      setError('Preferred date must be in the future');
      return false;
    }
    if (formData.attachmentUrl && !/^(https?:\/\/)?[\w\-]+(\.[\w\-]+)+[/#?]?.*$/.test(formData.attachmentUrl.trim())) {
      setError('Please enter a valid URL for attachment');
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
      if (isEdit) {
        await consultationsApi.update(id, formData);
      } else {
        await consultationsApi.create(formData);
      }
      setSuccess(true);
    } catch (err) {
      setError(err.message || (isEdit ? 'Failed to update consultation' : 'Failed to create consultation'));
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: 32 }}>
        <div className="page-container">
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>Loading consultation details…</p>
          </div>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div style={{ paddingTop: 32 }}>
        <div className="page-container">
          <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
            <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: 24 }} />
            <h2 style={{ color: '#030359', marginBottom: 8 }}>
              {isEdit ? 'Consultation Updated!' : 'Consultation Created!'}
            </h2>
            <p style={{ color: '#64748b', marginBottom: 24 }}>
              {isEdit 
                ? 'The consultation request has been updated successfully.'
                : 'The consultation request has been created successfully.'}
            </p>
            <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
              <button 
                className="btn btn-primary" 
                onClick={() => navigate('/services/consultancy/requests')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <MessageSquare size={14} />
                View Consultations
              </button>
              <button 
                className="btn btn-secondary" 
                onClick={() => navigate('/services/consultancy')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <MessageSquare size={14} />
                Back to Consultancy
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: isEdit ? 'EDIT REQUEST' : 'NEW REQUEST', className: 'badge-orange' }}
          title={isEdit ? 'Edit Consultation Request' : 'Create Consultation Request'}
          subtitle={isEdit ? 'Update consultation request details' : 'Create a new consultation request'}
        >
          <button 
            className="btn btn-ghost btn-sm" 
            onClick={() => navigate('/services/consultancy/requests')}
            style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
          >
            <ArrowLeft size={14} />
            Back to Consultation Requests
          </button>
        </PageHeader>

        <form className="editor-card consultation-editor-card" onSubmit={handleSubmit}>
          <div className="editor-heading">
            <div className="content-icon"><MessageSquare size={19} /></div>
            <div><h2>Consultation details</h2><p>Capture the client request clearly so it can be reviewed and managed efficiently.</p></div>
          </div>
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 24 }}>
              <AlertCircle size={15} />
              <span>{error}</span>
            </div>
          )}

          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="userId">Client (Optional)</label>
              <select
                id="userId"
                name="userId"
                value={formData.userId}
                onChange={handleChange}
                className="select"
                disabled={loadingUsers}
              >
                <option value="">-- Select Client --</option>
                {users.map(user => (
                  <option key={user.id} value={user.id}>
                    {user.fullName} ({user.email})
                  </option>
                ))}
              </select>
              {loadingUsers && <small style={{ color: '#64748b' }}>Loading users...</small>}
            </div>

            <div className="form-group">
              <label htmlFor="subject">Subject *</label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                placeholder="Enter consultation subject"
                className="input"
                required
                maxLength={255}
              />
            </div>

            <div className="form-group full">
              <label htmlFor="description">Description *</label>
              <textarea
                id="description"
                name="description"
                value={formData.description}
                onChange={handleChange}
                placeholder="Describe the consultation needs, goals, or questions..."
                className="textarea"
                rows={6}
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="contactPhone">Phone Number</label>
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
              <label htmlFor="preferredDate">Preferred Date</label>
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
              <label htmlFor="attachmentUrl">Attachment URL (Optional)</label>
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

          </div>

          <div className="editor-actions">
              <button 
                type="submit" 
                className="btn btn-primary"
                disabled={submitting}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                {submitting ? (
                  <>
                    <Clock size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                    {isEdit ? 'Updating...' : 'Creating...'}
                  </>
                ) : (
                  <>
                    <Save size={14} />
                    {isEdit ? 'Update Consultation' : 'Create Consultation'}
                  </>
                )}
              </button>
              <button 
                type="button" 
                className="btn btn-secondary"
                onClick={() => navigate('/services/consultancy/requests')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
              >
                <ArrowLeft size={14} />
                Cancel
              </button>
          </div>
        </form>
      </div>
    </div>
  );
}