import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { partnershipsApi } from '../../services/partnershipsApi';

export default function PartnershipRequestPage() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    organizationName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    websiteUrl: '',
    partnershipType: 'Academic',
    description: '',
  });
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    
    try {
      await partnershipsApi.submitRequest(formData);
      setSuccess(true);
      window.scrollTo(0, 0);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="page-container" style={{ paddingTop: '100px', paddingBottom: '100px', textAlign: 'center', minHeight: '60vh' }}>
        <div style={{ maxWidth: 600, margin: '0 auto', background: 'white', padding: '40px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          <div style={{ width: 64, height: 64, background: '#10b981', color: 'white', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 24px', fontSize: '32px' }}>
            ✓
          </div>
          <h2 style={{ color: '#0f172a', marginBottom: 16 }}>Request Submitted!</h2>
          <p style={{ color: '#64748b', fontSize: '1.1rem', marginBottom: 32 }}>
            Thank you for your interest in partnering with gCODE-Hub. Our team will review your request and get back to you shortly.
          </p>
          <button className="btn btn-primary" onClick={() => navigate('/')}>
            Return to Home
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container" style={{ paddingTop: '60px', paddingBottom: '100px' }}>
      <div style={{ maxWidth: 800, margin: '0 auto' }}>
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <h1 className="page-title">Partner with gCODE-Hub</h1>
          <p className="page-subtitle">Join us in shaping the future of tech education and innovation.</p>
        </div>

        <div className="card" style={{ padding: '40px', borderRadius: '16px', boxShadow: '0 10px 30px rgba(0,0,0,0.05)' }}>
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 24, padding: 16, background: '#fef2f2', color: '#b91c1c', borderRadius: 8 }}>
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Organization Name *</label>
                <input 
                  type="text" 
                  name="organizationName"
                  className="form-input" 
                  value={formData.organizationName}
                  onChange={handleChange}
                  required 
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8 }}
                />
              </div>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Website URL</label>
                <input 
                  type="url" 
                  name="websiteUrl"
                  className="form-input" 
                  value={formData.websiteUrl}
                  onChange={handleChange}
                  placeholder="https://"
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8 }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Contact Person Name *</label>
                <input 
                  type="text" 
                  name="contactName"
                  className="form-input" 
                  value={formData.contactName}
                  onChange={handleChange}
                  required 
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8 }}
                />
              </div>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Contact Email *</label>
                <input 
                  type="email" 
                  name="contactEmail"
                  className="form-input" 
                  value={formData.contactEmail}
                  onChange={handleChange}
                  required 
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8 }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginBottom: 24 }}>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Contact Phone</label>
                <input 
                  type="tel" 
                  name="contactPhone"
                  className="form-input" 
                  value={formData.contactPhone}
                  onChange={handleChange}
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8 }}
                />
              </div>
              <div>
                <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Partnership Type *</label>
                <select 
                  name="partnershipType"
                  className="form-select"
                  value={formData.partnershipType}
                  onChange={handleChange}
                  required
                  style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8, backgroundColor: 'white' }}
                >
                  <option value="Academic">Academic / University</option>
                  <option value="Corporate">Corporate / Industry</option>
                  <option value="Government">Government / NGO</option>
                  <option value="Vendor">Vendor / Supplier</option>
                  <option value="Other">Other</option>
                </select>
              </div>
            </div>

            <div style={{ marginBottom: 32 }}>
              <label className="form-label" style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>How would you like to collaborate? *</label>
              <textarea 
                name="description"
                className="form-textarea" 
                value={formData.description}
                onChange={handleChange}
                required
                rows={5}
                placeholder="Briefly describe your goals and how we can work together..."
                style={{ width: '100%', padding: '12px 16px', border: '1px solid #e2e8f0', borderRadius: 8, resize: 'vertical' }}
              />
            </div>

            <div style={{ textAlign: 'right' }}>
              <button 
                type="submit" 
                className="btn btn-primary" 
                disabled={loading}
                style={{ padding: '12px 32px', fontSize: '16px' }}
              >
                {loading ? 'Submitting...' : 'Submit Partnership Request'}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
