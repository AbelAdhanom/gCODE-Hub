import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Calendar, CheckCircle2, Clock, MessageSquare, Phone, Save, ArrowLeft, AlertCircle } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { API_BASE_URL } from '../services/api';

export default function ConsultationFormPage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);
  const [referenceNumber, setReferenceNumber] = useState('');
  
  const [formData, setFormData] = useState({
    subject: '',
    description: '',
    contactPhone: '',
    preferredDate: '',
    attachmentUrl: '',
  });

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

    setLoading(true);
    try {
      const token = localStorage.getItem('auth_token');
      const response = await fetch(`${API_BASE_URL}/v1/consultations`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      if (!response.ok) {
        throw new Error('Failed to submit consultation request');
      }

      const data = await response.json();
      setReferenceNumber(`CON-${Date.now().toString(36).toUpperCase()}`);
      setSuccess(true);
    } catch (err) {
      setError(err.message || 'Failed to submit consultation request');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page-container">
        <div className="card" style={{ padding: 48, textAlign: 'center', maxWidth: 600, margin: '0 auto' }}>
          <CheckCircle2 size={64} color="#10b981" style={{ marginBottom: 24 }} />
          <h2 style={{ color: '#030359', marginBottom: 8 }}>Consultation Request Submitted!</h2>
          <p style={{ color: '#64748b', marginBottom: 16 }}>
            Your consultation request has been submitted successfully. Our team will review your request and get back to you soon.
          </p>
          {referenceNumber && (
            <div style={{ 
              padding: 16, 
              background: 'rgba(16,185,129,0.1)', 
              borderRadius: 8, 
              marginBottom: 24,
              border: '1px solid rgba(16,185,129,0.2)'
            }}>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: 4 }}>Reference Number</div>
              <div style={{ fontSize: '1.2rem', fontWeight: 700, color: '#10b981' }}>{referenceNumber}</div>
            </div>
          )}
          <div style={{ display: 'flex', gap: 12, justifyContent: 'center' }}>
            <button 
              className="btn btn-primary" 
              onClick={() => navigate('/my-consultations')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <MessageSquare size={14} />
              View My Consultations
            </button>
            <button 
              className="btn btn-secondary" 
              onClick={() => navigate('/')}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              <ArrowLeft size={14} />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container">
      <div className="page-header">
        <h1 className="page-title">Request Consultation</h1>
        <p className="page-subtitle">Fill out the form below to request a consultation with our expert team</p>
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

          <div className="form-group">
            <label htmlFor="description">Description *</label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe your consultation needs, goals, or questions..."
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

          <div style={{ display: 'flex', gap: 12, marginTop: 24 }}>
            <button 
              type="submit" 
              className="btn btn-primary"
              disabled={loading}
              style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}
            >
              {loading ? (
                <>
                  <Clock size={14} style={{ animation: 'spin 0.8s linear infinite' }} />
                  Submitting...
                </>
              ) : (
                <>
                  <Save size={14} />
                  Submit Request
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
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}