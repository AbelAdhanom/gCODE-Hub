import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, Check, X, FileText, Image as ImageIcon, Upload, Download } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { partnershipsApi } from '../../services/partnershipsApi';

export default function AdminPartnershipDetailPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const [partner, setPartner] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Quick hack to mock uploading files
  const [mouFile, setMouFile] = useState(null);
  const [logoFile, setLogoFile] = useState(null);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    fetchPartnerDetails();
  }, [id]);

  const fetchPartnerDetails = async () => {
    try {
      setLoading(true);
      const res = await partnershipsApi.getById(id);
      setPartner(res.data || res); // Depending on response shape
    } catch (err) {
      setError('Failed to load partnership details.');
    } finally {
      setLoading(false);
    }
  };

  const handleStatusUpdate = async (newStatus) => {
    try {
      await partnershipsApi.updateStatus(id, newStatus);
      fetchPartnerDetails();
    } catch (err) {
      alert('Failed to update status.');
    }
  };

  const handleFileUpload = async (e, type) => {
    e.preventDefault();
    const file = type === 'mou' ? mouFile : logoFile;
    if (!file) return;

    // Max 2MB for base64 storage
    const maxSize = 2 * 1024 * 1024;
    if (file.size > maxSize) {
      alert('File is too large. Maximum size is 2MB.');
      return;
    }

    setUploading(true);
    
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read the selected file.'));
        reader.readAsDataURL(file);
      });

      const updateData = {};
      if (type === 'mou') {
        updateData.documents = [...(partner.documents || []), dataUrl];
        // Also keep mouDocUrl synced with the first doc just in case
        if (!partner.mouDocUrl) updateData.mouDocUrl = dataUrl;
      }
      if (type === 'logo') updateData.imageUrl = dataUrl;
      
      await partnershipsApi.update(id, updateData);
      alert(`${type === 'mou' ? 'Agreement Document' : 'Partner Logo'} uploaded successfully!`);
      fetchPartnerDetails();
    } catch (err) {
      alert('Failed to upload file.');
    } finally {
      setUploading(false);
      if (type === 'mou') setMouFile(null);
      if (type === 'logo') setLogoFile(null);
    }
  };

  const dateLocale = i18n.language === 'am' ? 'am-ET-u-ca-gregory' : 'en-GB';

  if (loading) {
    return (
      <div style={{ textAlign: 'center', padding: '100px 0', color: '#64748b' }}>
        <div className="spinner" style={{ marginBottom: 20 }} />
        <p>{t('admin.partnerships.loading', 'Loading partnership details...')}</p>
      </div>
    );
  }

  if (error || !partner) {
    return (
      <div className="page-container" style={{ paddingTop: 32 }}>
        <div className="alert alert-error">
          <span>⚠️ {error || t('admin.partnerships.noPartners', 'Partner not found.')}</span>
        </div>
        <button className="btn btn-secondary" onClick={() => navigate('/partnerships')} style={{ marginTop: 16 }}>
          <ArrowLeft size={16} /> {t('admin.partnerships.backToPartnerships', 'Back to Partnerships')}
        </button>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 32, paddingBottom: 64 }}>
      <div className="page-container">
        <button 
          className="btn btn-secondary btn-sm" 
          onClick={() => navigate('/partnerships')}
          style={{ marginBottom: 24, border: 'none', padding: 0, color: '#64748b' }}
        >
          <ArrowLeft size={16} /> {t('admin.partnerships.backToList', 'Back to List')}
        </button>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 32 }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
              <h1 style={{ fontSize: '24px', fontWeight: 700, color: '#0f172a', margin: 0 }}>
                {partner.organizationName}
              </h1>
              <span className={`badge ${partner.status === 'active' ? 'badge-success' : partner.status === 'pending' ? 'badge-warning' : 'badge-slate'}`}>
                {t(`admin.partnerships.statuses.${partner.status}`, partner.status.toUpperCase())}
              </span>
            </div>
            <p style={{ color: '#64748b', margin: 0 }}>
              {t('admin.partnerships.partnerId', 'Partner ID:')} {partner.id}
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: 12 }}>
            {partner.status === 'pending' && (
              <>
                <button className="btn btn-primary" onClick={() => handleStatusUpdate('active')}>
                  <Check size={16} /> {t('admin.partnerships.approveRequest', 'Approve Request')}
                </button>
                <button className="btn btn-danger" onClick={() => handleStatusUpdate('expired')}>
                  <X size={16} /> {t('admin.partnerships.reject', 'Reject')}
                </button>
              </>
            )}
            {partner.status === 'active' && (
              <button className="btn btn-secondary" onClick={() => handleStatusUpdate('expired')}>{t('admin.partnerships.markExpired', 'Mark as Expired')}</button>
            )}
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: 24 }}>
          {/* Main Info Column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: 16, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>{t('admin.partnerships.orgDetails', 'Organization Details')}</h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.type', 'Type')}</label>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>
                    {t(`admin.partnerships.types.${partner.partnershipType}`, partner.partnershipType || 'General')}
                  </div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.website', 'Website')}</label>
                  {partner.websiteUrl ? (
                    <a href={partner.websiteUrl} target="_blank" rel="noreferrer" style={{ fontWeight: 500, color: '#3b82f6', textDecoration: 'none' }}>
                      {partner.websiteUrl}
                    </a>
                  ) : <span style={{ color: '#94a3b8' }}>{t('admin.common.notProvided', 'Not provided')}</span>}
                </div>
                <div style={{ gridColumn: '1 / -1' }}>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.descGoals', 'Description / Collaboration Goals')}</label>
                  <p style={{ margin: 0, fontSize: '14px', lineHeight: 1.6, color: '#334155' }}>
                    {partner.description || t('admin.partnerships.noDesc', 'No description provided.')}
                  </p>
                </div>
              </div>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: 16, borderBottom: '1px solid #e2e8f0', paddingBottom: 12 }}>
                {t('admin.partnerships.contactPerson', 'Contact Person')}
              </h3>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.name', 'Name')}</label>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{partner.contactName || 'N/A'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.email', 'Email')}</label>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{partner.contactEmail || 'N/A'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.phone', 'Phone')}</label>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{partner.contactPhone || 'N/A'}</div>
                </div>
                <div>
                  <label style={{ fontSize: '12px', color: '#64748b', display: 'block', marginBottom: 4 }}>{t('admin.partnerships.requestedOn', 'Requested On')}</label>
                  <div style={{ fontWeight: 500, color: '#0f172a' }}>{new Date(partner.createdAt).toLocaleDateString(dateLocale)}</div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - Documents & Media */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: 16, borderBottom: '1px solid #e2e8f0', paddingBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <FileText size={18} /> {t('admin.partnerships.mouAgreement', 'MoU & Agreement')}
              </h3>
              
              {partner.documents && partner.documents.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {partner.documents.map((doc, idx) => (
                    <div key={idx} style={{ padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155', fontWeight: 500 }}>
                        <FileText size={16} style={{ color: '#3b82f6' }} /> {t('admin.partnerships.documentSavedNumber', 'Document {{num}} Saved', { num: idx + 1 })}
                      </div>
                      <a href={doc} download={`document-${idx + 1}-${partner.organizationName.replace(/\s+/g, '-').toLowerCase()}`} className="btn btn-secondary btn-sm">
                        <Download size={14} /> {t('admin.partnerships.download', 'Download')}
                      </a>
                    </div>
                  ))}
                </div>
              ) : partner.mouDocUrl ? (
                <div style={{ padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: 8, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, color: '#334155', fontWeight: 500 }}>
                    <FileText size={16} style={{ color: '#3b82f6' }} /> {t('admin.partnerships.documentSaved', 'Document Saved')}
                  </div>
                  <a href={partner.mouDocUrl} download={`mou-${partner.organizationName.replace(/\s+/g, '-').toLowerCase()}`} className="btn btn-secondary btn-sm">
                    <Download size={14} /> {t('admin.partnerships.download', 'Download')}
                  </a>
                </div>
              ) : (
                <div style={{ color: '#64748b', fontSize: '14px', marginBottom: 16 }}>{t('admin.partnerships.noDocs', 'No documents uploaded yet.')}</div>
              )}
              
              <form onSubmit={(e) => handleFileUpload(e, 'mou')} style={{ marginTop: 16 }}>
                <input 
                  type="file" 
                  onChange={(e) => setMouFile(e.target.files[0])} 
                  style={{ display: 'block', width: '100%', marginBottom: 12, fontSize: '13px' }}
                />
                <button 
                  type="submit" 
                  disabled={!mouFile || uploading} 
                  className="btn btn-secondary btn-sm" 
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Upload size={14} /> {uploading ? t('admin.partnerships.uploading', 'Uploading...') : t('admin.partnerships.uploadAdditionalDoc', 'Upload Additional Document')}
                </button>
              </form>
            </div>

            <div className="card" style={{ padding: 24 }}>
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#0f172a', marginBottom: 16, borderBottom: '1px solid #e2e8f0', paddingBottom: 12, display: 'flex', alignItems: 'center', gap: 8 }}>
                <ImageIcon size={18} /> {t('admin.partnerships.partnerLogo', 'Partner Logo')}
              </h3>
              
              {partner.imageUrl ? (
                <div style={{ padding: '16px', border: '1px solid #e2e8f0', borderRadius: 8, display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
                  {/* Since it's a mock URL currently, we'll just show an icon or an img tag that might break */}
                  <img src={partner.imageUrl} alt="Logo" style={{ maxHeight: '100px', maxWidth: '100%', objectFit: 'contain' }} onError={(e) => { e.target.style.display = 'none'; e.target.nextSibling.style.display = 'block'; }} />
                  <div style={{ display: 'none', color: '#64748b' }}>Logo Uploaded</div>
                </div>
              ) : (
                <div style={{ color: '#64748b', fontSize: '14px', marginBottom: 16 }}>{t('admin.partnerships.noLogo', 'No logo provided.')}</div>
              )}
              
              <form onSubmit={(e) => handleFileUpload(e, 'logo')}>
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={(e) => setLogoFile(e.target.files[0])} 
                  style={{ display: 'block', width: '100%', marginBottom: 12, fontSize: '13px' }}
                />
                <button 
                  type="submit" 
                  disabled={!logoFile || uploading} 
                  className="btn btn-secondary btn-sm" 
                  style={{ width: '100%', justifyContent: 'center' }}
                >
                  <Upload size={14} /> {uploading ? t('admin.partnerships.uploading', 'Uploading...') : t('admin.partnerships.uploadLogo', 'Upload Logo')}
                </button>
              </form>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
}
