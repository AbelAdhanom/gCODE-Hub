import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Save, ArrowLeft, AlertCircle, CheckCircle2, RefreshCw } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { tendersApi } from '../../services/tendersApi';
import { generateRef } from '../../utils';
import { useTranslation } from 'react-i18next';

export default function TenderFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const isEditing = !!id;

  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const [form, setForm] = useState({
    title: '',
    referenceNumber: '',
    category: 'Technology',
    rfpUrl: '',
    description: '',
    budget: '',
    deadline: '',
    requirements: '',
    documents: '',
    status: 'draft',
  });
  const [rfpMode, setRfpMode] = useState('url');
  const [rfpFileName, setRfpFileName] = useState('');

  // Load tender if editing
  useEffect(() => {
    if (isEditing) {
      loadTender();
    }
  }, [id]);

  const loadTender = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await tendersApi.getTenderById(id);
      const tender = response.data || response;
      setForm({
        title: tender.title || '',
        referenceNumber: tender.referenceNumber || '',
        category: tender.category || 'Technology',
        rfpUrl: tender.rfpUrl || '',
        description: tender.description || '',
        budget: tender.estimatedBudget || '',
        deadline: tender.deadline ? tender.deadline.split('T')[0] : '',
        requirements: Array.isArray(tender.requiredDocuments) ? tender.requiredDocuments.join('\n') : tender.requiredDocuments || '',
        documents: Array.isArray(tender.legalDocuments) ? tender.legalDocuments.join(', ') : tender.legalDocuments || '',
        status: tender.status || 'draft',
      });
    } catch (err) {
      setError(t('admin.tenders.form.failedLoad', 'Failed to load tender:') + ' ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleRfpFileChange = async (e) => {
    const file = e.target.files?.[0];
    if (!file) {
      setRfpFileName('');
      setRfpMode('url');
      return;
    }

    // Check file size (max 500KB for data URL storage)
    const maxSizeKB = 500;
    const maxSizeBytes = maxSizeKB * 1024;
    if (file.size > maxSizeBytes) {
      setError(t('admin.tenders.form.fileTooLarge', { size: maxSizeKB, defaultValue: `File is too large. Maximum size is ${maxSizeKB}KB. Please upload a smaller file or use a URL link instead.` }));
      return;
    }

    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = () => resolve(reader.result);
        reader.onerror = () => reject(new Error('Failed to read the selected file.'));
        reader.readAsDataURL(file);
      });

      setRfpFileName(file.name);
      setRfpMode('file');
      setError(null);
      setForm(prev => ({ ...prev, rfpUrl: dataUrl }));
    } catch (err) {
      setError(err.message || t('admin.tenders.form.failedUpload', 'Failed to upload the RFP file.'));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    try {
      setSaving(true);
      setError(null);
      setSuccess(false);

      // Validate required fields
      if (!form.title.trim()) {
        throw new Error(t('admin.form.titleRequired', 'Title is required'));
      }
      if (!form.deadline) {
        throw new Error(t('admin.form.deadlineRequired', 'Deadline is required'));
      }
      if (!form.description.trim()) {
        throw new Error(t('admin.form.descriptionRequired', 'Description is required'));
      }

      // Prepare data
      const data = {
        title: form.title.trim(),
        referenceNumber: form.referenceNumber.trim() || generateRef('TNR'),
        category: form.category,
        rfpUrl: rfpMode === 'file' && form.rfpUrl ? form.rfpUrl : form.rfpUrl.trim(),
        description: form.description.trim(),
        budget: form.budget.trim(),
        deadline: form.deadline,
        requirements: form.requirements
          .split('\n')
          .map(r => r.trim())
          .filter(r => r),
        documents: form.documents
          .split(',')
          .map(d => d.trim())
          .filter(d => d),
        status: form.status,
      };

      // Submit
      let response;
      if (isEditing) {
        response = await tendersApi.updateTender(id, data);
      } else {
        response = await tendersApi.createTender(data);
      }

      setSuccess(true);
      setTimeout(() => {
        navigate('/tenders');
      }, 1500);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: isEditing ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-orange' }}
          title={isEditing ? t('admin.tenders.form.editTender', 'Edit Tender') : t('admin.tenders.form.createTender', 'Create New Tender')}
          subtitle={isEditing ? t('admin.tenders.form.updateSubtitle', 'Update tender details') : t('admin.tenders.form.createSubtitle', 'Add a new tender opportunity')}
        >
          <Link to="/tenders" className="btn btn-ghost btn-sm">← {t('admin.form.backToList', 'Back to Tenders')}</Link>
        </PageHeader>

        {error && (
          <div className="alert alert-error mb-24">
            <AlertCircle size={15} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="alert alert-success mb-24">
            <CheckCircle2 size={15} />
            <span>{isEditing ? t('admin.tenders.form.tenderUpdated', 'Tender updated successfully! Redirecting...') : t('admin.tenders.form.tenderCreated', 'Tender created successfully! Redirecting...')}</span>
          </div>
        )}

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center', color: '#94a3b8' }}>
            <RefreshCw size={24} style={{ animation: 'spin 0.8s linear infinite', margin: '0 auto 12px' }} />
            <p>{t('admin.tenders.form.loadingTender', 'Loading tender...')}</p>
          </div>
        ) : (
          <div className="card" style={{ padding: 32 }}>
            <form onSubmit={handleSubmit}>
              {/* Title */}
              <div className="form-group">
                <label htmlFor="title">{t('admin.tenders.form.tenderTitle', 'Tender Title')} *</label>
                <input
                  type="text"
                  id="title"
                  name="title"
                  value={form.title}
                  onChange={handleChange}
                  placeholder={t('admin.tenders.form.placeholders.title', 'e.g., Supply of Cloud Infrastructure Services')}
                  className="form-input"
                  disabled={saving}
                />
              </div>

              {/* Reference Number */}
              <div className="form-group">
                <label htmlFor="referenceNumber">{t('admin.tenders.form.referenceNumber', 'Reference Number')}</label>
                <input
                  type="text"
                  id="referenceNumber"
                  name="referenceNumber"
                  value={form.referenceNumber}
                  onChange={handleChange}
                  placeholder={t('admin.tenders.form.autoGenerated', 'Auto-generated if left empty')}
                  className="form-input"
                  disabled={saving}
                />
                <small style={{ color: '#64748b' }}>{t('admin.tenders.form.leaveEmpty', 'Leave empty for auto-generation')}</small>
              </div>

              {/* RFP / Document URL */}
              <div className="form-group">
                <label>{t('admin.tenders.form.rfpDocument', 'RFP / Bid Document')}</label>
                <div style={{ display: 'flex', gap: 8, marginBottom: 8 }}>
                  <button
                    type="button"
                    className={`btn ${rfpMode === 'url' ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setRfpMode('url')}
                    disabled={saving}
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                  >
                    {t('admin.tenders.form.useLink', 'Use Link')}
                  </button>
                  <button
                    type="button"
                    className={`btn ${rfpMode === 'file' ? 'btn-primary' : 'btn-ghost'}`}
                    onClick={() => setRfpMode('file')}
                    disabled={saving}
                    style={{ padding: '8px 12px', fontSize: '0.8rem' }}
                  >
                    {t('admin.tenders.form.uploadFile', 'Upload File')}
                  </button>
                </div>

                {rfpMode === 'url' ? (
                  <>
                    <input
                      type="url"
                      id="rfpUrl"
                      name="rfpUrl"
                      value={form.rfpUrl}
                      onChange={handleChange}
                      placeholder={t('admin.tenders.form.placeholders.rfpUrl', 'https://example.com/rfp-document.pdf')}
                      className="form-input"
                      disabled={saving}
                    />
                    <small style={{ color: '#64748b' }}>{t('admin.tenders.form.addDocumentLink', 'Add a public document link for the tender RFP.')}</small>
                  </>
                ) : (
                  <>
                    <input
                      type="file"
                      id="rfpFile"
                      name="rfpFile"
                      accept=".pdf,.doc,.docx,.xls,.xlsx,.png,.jpg,.jpeg"
                      className="form-input"
                      onChange={handleRfpFileChange}
                      disabled={saving}
                    />
                    <small style={{ color: '#64748b' }}>
                      {rfpFileName ? `${t('admin.tenders.form.selectedFile', 'Selected file:')} ${rfpFileName}` : t('admin.tenders.form.uploadRfpDoc', 'Upload the RFP document to store it with the tender.')}
                    </small>
                  </>
                )}
              </div>

              {/* Category & Status Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label htmlFor="category">{t('admin.tenders.form.category', 'Category')}</label>
                  <select
                    id="category"
                    name="category"
                    value={form.category}
                    onChange={handleChange}
                    className="form-input"
                    disabled={saving}
                  >
                    <option value="Technology">{t('admin.tenders.form.categories.technology', 'Technology')}</option>
                    <option value="Software">{t('admin.tenders.form.categories.software', 'Software')}</option>
                    <option value="Services">{t('admin.tenders.form.categories.services', 'Services')}</option>
                    <option value="Consulting">{t('admin.tenders.form.categories.consulting', 'Consulting')}</option>
                    <option value="Infrastructure">{t('admin.tenders.form.categories.infrastructure', 'Infrastructure')}</option>
                    <option value="Other">{t('admin.tenders.form.categories.other', 'Other')}</option>
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="status">{t('admin.form.status', 'Status')}</label>
                  <select
                    id="status"
                    name="status"
                    value={form.status}
                    onChange={handleChange}
                    className="form-input"
                    disabled={saving}
                  >
                    <option value="draft">{t('admin.form.statuses.draft', 'Draft')}</option>
                    <option value="published">{t('admin.form.statuses.published', 'Published')}</option>
                    <option value="closed">{t('admin.form.statuses.closed', 'Closed')}</option>
                  </select>
                </div>
              </div>

              {/* Budget & Deadline Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
                <div className="form-group">
                  <label htmlFor="budget">{t('admin.tenders.form.budget', 'Budget')}</label>
                  <input
                    type="text"
                    id="budget"
                    name="budget"
                    value={form.budget}
                    onChange={handleChange}
                    placeholder={t('admin.tenders.form.placeholders.budget', 'e.g., 250,000 – 500,000 Birr')}
                    className="form-input"
                    disabled={saving}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="deadline">{t('admin.tenders.form.deadline', 'Deadline')} *</label>
                  <input
                    type="date"
                    id="deadline"
                    name="deadline"
                    value={form.deadline}
                    onChange={handleChange}
                    className="form-input"
                    disabled={saving}
                  />
                </div>
              </div>

              {/* Description */}
              <div className="form-group">
                <label htmlFor="description">{t('admin.form.description', 'Description')} *</label>
                <textarea
                  id="description"
                  name="description"
                  value={form.description}
                  onChange={handleChange}
                  placeholder={t('admin.tenders.form.placeholders.description', 'Detailed description of the tender...')}
                  className="form-input"
                  rows="5"
                  disabled={saving}
                />
              </div>

              {/* Requirements */}
              <div className="form-group">
                <label htmlFor="requirements">{t('admin.tenders.form.requirements', 'Requirements')}</label>
                <textarea
                  id="requirements"
                  name="requirements"
                  value={form.requirements}
                  onChange={handleChange}
                  placeholder={t('admin.tenders.form.onePerLine', 'One requirement per line')}
                  className="form-input"
                  rows="3"
                  disabled={saving}
                />
                <small style={{ color: '#64748b' }}>{t('admin.tenders.form.onePerLine', 'Enter each requirement on a new line')}</small>
              </div>

              {/* Documents */}
              <div className="form-group">
                <label htmlFor="documents">{t('admin.tenders.form.documents', 'Documents')}</label>
                <textarea
                  id="documents"
                  name="documents"
                  value={form.documents}
                  onChange={handleChange}
                  placeholder={t('admin.tenders.form.commaSeparated', 'Comma-separated document names')}
                  className="form-input"
                  rows="2"
                  disabled={saving}
                />
                <small style={{ color: '#64748b' }}>{t('admin.tenders.form.commaSeparated', 'Enter document names separated by commas')}</small>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 12, marginTop: 32 }}>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={saving}
                >
                  <Save size={16} />
                  {saving ? t('admin.form.saving', 'Saving...') : (isEditing ? t('admin.form.update', 'Update Tender') : t('admin.form.create', 'Create Tender'))}
                </button>
                <Link to="/tenders" className="btn btn-ghost">
                  {t('admin.form.cancel', 'Cancel')}
                </Link>
              </div>
            </form>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }
        .form-group {
          margin-bottom: 20px;
        }
        .form-group label {
          display: block;
          margin-bottom: 8px;
          font-weight: 500;
          color: #1e293b;
          font-size: 0.9rem;
        }
        .form-input {
          width: 100%;
          padding: 10px 12px;
          border: 1px solid #e2e8f0;
          border-radius: 6px;
          font-size: 0.9rem;
          font-family: inherit;
          color: #1e293b;
          background: white;
          transition: border-color 0.2s, box-shadow 0.2s;
        }
        .form-input:focus {
          outline: none;
          border-color: #f27c22;
          box-shadow: 0 0 0 3px rgba(242, 124, 34, 0.1);
        }
        .form-input:disabled {
          background: #f8fafc;
          color: #94a3b8;
          cursor: not-allowed;
        }
        .form-input textarea {
          resize: vertical;
        }
        .form-group small {
          display: block;
          margin-top: 6px;
        }
        .btn {
          padding: 10px 16px;
          border: none;
          border-radius: 6px;
          cursor: pointer;
          font-size: 0.9rem;
          font-weight: 500;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          transition: all 0.2s;
        }
        .btn-primary {
          background: linear-gradient(135deg, #f27c22, #ff8a00);
          color: white;
        }
        .btn-primary:hover:not(:disabled) {
          background: linear-gradient(135deg, #e56b11, #f27c22);
        }
        .btn-ghost {
          background: transparent;
          color: #030359;
          border: 1px solid #e2e8f0;
        }
        .btn-ghost:hover:not(:disabled) {
          background: #f1f5f9;
        }
        .btn:disabled {
          opacity: 0.5;
          cursor: not-allowed;
        }
        .alert {
          padding: 12px 16px;
          border-radius: 6px;
          display: flex;
          gap: 12px;
          align-items: center;
          font-size: 0.9rem;
          margin-bottom: 24px;
        }
        .alert-error {
          background: #fee2e2;
          color: #991b1b;
          border: 1px solid #fecaca;
        }
        .alert-success {
          background: #d1fae5;
          color: #065f46;
          border: 1px solid #a7f3d0;
        }
        .mb-24 {
          margin-bottom: 24px;
        }
        .card {
          background: white;
          border-radius: 8px;
          border: 1px solid #e2e8f0;
          box-shadow: 0 1px 3px rgba(0, 0, 0, 0.1);
        }
      `}</style>
    </div>
  );
}
