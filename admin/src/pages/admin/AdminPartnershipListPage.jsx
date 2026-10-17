import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, X, Handshake, Users, Trash2, ExternalLink, FileText, Upload } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { partnershipsApi } from '../../services/partnershipsApi';

function extractList(response) {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  return [];
}

export default function AdminPartnershipListPage() {
  const { t, i18n } = useTranslation();
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'pending'
  const [search, setSearch] = useState('');
  const [partnerships, setPartnerships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  
  // Modal state
  const [showAddModal, setShowAddModal] = useState(false);
  const [formData, setFormData] = useState({
    organizationName: '',
    contactName: '',
    contactEmail: '',
    contactPhone: '',
    partnershipType: 'Academic',
    websiteUrl: '',
    description: '',
    status: 'active' // Directly active for manually added partners
  });
  const [mouFiles, setMouFiles] = useState([]);
  const [fileError, setFileError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  useEffect(() => {
    fetchPartnerships();
  }, [activeTab]);

  const fetchPartnerships = async () => {
    try {
      setLoading(true);
      setError('');
      // Status filter depends on tab
      const statusFilter = activeTab === 'active' ? 'active' : 'pending';
      const response = await partnershipsApi.getAll({ limit: 100, status: statusFilter });
      const list = extractList(response);
      setPartnerships(list);
    } catch (err) {
      setError(t('admin.partnerships.loadFailed', 'Failed to load partnerships. Please try again.'));
      setPartnerships([]);
    } finally {
      setLoading(false);
    }
  };

  const filtered = useMemo(() => partnerships.filter(p => {
    const matchSearch = !search ||
      p.organizationName?.toLowerCase().includes(search.toLowerCase()) ||
      p.contactName?.toLowerCase().includes(search.toLowerCase()) ||
      p.contactEmail?.toLowerCase().includes(search.toLowerCase());
    return matchSearch;
  }), [partnerships, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search, activeTab]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedItems = filtered.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await partnershipsApi.updateStatus(id, newStatus);
      // Remove it from current tab view, or refresh
      setPartnerships(partnerships.filter(p => p.id !== id));
    } catch (err) {
      alert(t('admin.partnerships.updateFailed', 'Failed to update status.'));
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm(t('admin.partnerships.confirmDelete', 'Are you sure you want to delete this record?'))) {
      try {
        await partnershipsApi.delete(id);
        setPartnerships(partnerships.filter(p => p.id !== id));
      } catch (err) {
        alert(t('admin.partnerships.deleteFailed', 'Failed to delete partnership.'));
      }
    }
  };

  const handleModalChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const formatBytes = (bytes) => {
    if (!bytes && bytes !== 0) return '';
    const kb = bytes / 1024;
    if (kb > 1024) return `${(kb / 1024).toFixed(1)} MB`;
    return `${Math.round(kb)} KB`;
  };

  const handleFilesSelect = (e) => {
    const selected = Array.from(e.target.files || []);
    if (!selected.length) return;
    setFileError('');

    const maxFileSize = 10 * 1024 * 1024; // 10MB per file
    const oversized = selected.filter(f => f.size > maxFileSize);
    if (oversized.length > 0) {
      setFileError(t('admin.partnerships.fileTooLarge', 'Some files exceed the 10MB limit: ') + oversized.map(f => f.name).join(', '));
      return;
    }

    setMouFiles(prev => {
      const existingNames = new Set(prev.map(f => f.name));
      const newFiles = selected.filter(f => !existingNames.has(f.name));
      return [...prev, ...newFiles];
    });

    e.target.value = '';
  };

  const handleRemoveFile = (indexToRemove) => {
    setMouFiles(prev => prev.filter((_, idx) => idx !== indexToRemove));
  };

  const resetModalState = () => {
    setShowAddModal(false);
    setFormData({
      organizationName: '',
      contactName: '',
      contactEmail: '',
      contactPhone: '',
      partnershipType: 'Academic',
      websiteUrl: '',
      description: '',
      status: 'active'
    });
    setMouFiles([]);
    setFileError('');
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setFileError('');
    try {
      // Process all selected files to base64 data URLs
      const processedDocs = await Promise.all(
        mouFiles.map(file => new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve({
            name: file.name,
            size: file.size,
            type: file.type || 'application/octet-stream',
            url: reader.result,
          });
          reader.onerror = () => reject(new Error(`Failed to read file ${file.name}`));
          reader.readAsDataURL(file);
        }))
      );

      const payload = {
        ...formData,
        documents: processedDocs,
        mouDocUrl: processedDocs[0]?.url || null,
      };

      await partnershipsApi.create(payload);
      resetModalState();
      fetchPartnerships();
    } catch (err) {
      alert(err.message || t('admin.partnerships.addFailed', 'Failed to add partner. Please try again.'));
    } finally {
      setSubmitting(false);
    }
  };

  const dateLocale = i18n.language === 'am' ? 'am-ET-u-ca-gregory' : 'en-GB';

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.partnerships.badge', 'PARTNERSHIPS'), className: 'badge-blue' }}
          title={t('admin.partnerships.title', 'MoU & Partnerships')}
          subtitle={t('admin.partnerships.subtitle', 'Manage partners and partnership requests')}
        >
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <Handshake size={14} /> {t('admin.partnerships.addPartner', 'Add Partner')}
          </button>
        </PageHeader>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 20 }}>
            <span>⚠️ {error}</span>
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: 'flex', gap: 24, borderBottom: '1px solid #e2e8f0', marginBottom: 24 }}>
          <button
            onClick={() => setActiveTab('active')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'active' ? '2px solid var(--heading-orange)' : '2px solid transparent',
              color: activeTab === 'active' ? 'var(--primary-color)' : '#64748b',
              fontWeight: activeTab === 'active' ? 600 : 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Users size={16} />
            {t('admin.partnerships.activePartners', 'Active Partners')}
          </button>
          <button
            onClick={() => setActiveTab('pending')}
            style={{
              padding: '12px 0',
              background: 'none',
              border: 'none',
              borderBottom: activeTab === 'pending' ? '2px solid var(--heading-orange)' : '2px solid transparent',
              color: activeTab === 'pending' ? 'var(--primary-color)' : '#64748b',
              fontWeight: activeTab === 'pending' ? 600 : 500,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: 8
            }}
          >
            <Handshake size={16} />
            {t('admin.partnerships.pendingRequests', 'Pending Requests')}
          </button>
        </div>

        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={t('admin.partnerships.searchPlaceholder', 'Search partnerships...')}
            style={{ maxWidth: 320 }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 20 }} />
            <p>{t('admin.partnerships.loading', 'Loading...')}</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap admin-course-table-wrap">
            <table className="admin-course-table">
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.partnerships.organization', 'Organization')}</th>
                  <th>{t('admin.partnerships.contact', 'Contact')}</th>
                  <th>{t('admin.partnerships.type', 'Type')}</th>
                  <th>{t('admin.partnerships.date', 'Date')}</th>
                  <th>{t('admin.partnerships.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map(item => (
                  <tr key={item.id}>
                    <td>
                      <div className="admin-course-title">{item.organizationName}</div>
                      {item.websiteUrl && (
                        <a href={item.websiteUrl} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#3b82f6', display: 'flex', alignItems: 'center', gap: 4 }}>
                          <ExternalLink size={10} /> {t('admin.partnerships.website', 'Website')}
                        </a>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '14px' }}>{item.contactName || 'N/A'}</div>
                      <div style={{ fontSize: '13px', color: '#64748b' }}>{item.contactEmail}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{item.contactPhone}</div>
                    </td>
                    <td>
                      <span className="badge badge-slate">
                        {t(`admin.partnerships.types.${item.partnershipType}`, item.partnershipType || 'General')}
                      </span>
                    </td>
                    <td style={{ fontSize: '13px', color: '#64748b' }}>
                      {new Date(item.createdAt).toLocaleDateString(dateLocale)}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Link
                          to={`/partnerships/${item.id}`}
                          className="btn btn-secondary btn-sm"
                          title={t('admin.partnerships.detailsBtn', 'Details')}
                        >
                          {t('admin.partnerships.detailsBtn', 'Details')}
                        </Link>
                        {activeTab === 'pending' ? (
                          <>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'active')}
                              title={t('admin.partnerships.approve', 'Approve')}
                            >
                              <Check size={14} /> {t('admin.partnerships.approve', 'Approve')}
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'expired')}
                              title={t('admin.partnerships.reject', 'Reject')}
                            >
                              <X size={14} /> {t('admin.partnerships.reject', 'Reject')}
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'expired')}
                              title={t('admin.partnerships.archive', 'Archive')}
                            >
                              {t('admin.partnerships.archive', 'Archive')}
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(item.id)}
                              title={t('admin.common.delete', 'Delete')}
                            >
                              <Trash2 size={14} />
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <p>{t('admin.partnerships.noPartners', 'No partnerships found')}</p>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              {t('admin.partnerships.previous', 'Previous')}
            </button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
              {t('admin.partnerships.pageOf', 'Page {{current}} of {{total}}', { current: currentPage, total: totalPages })}
            </span>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              {t('admin.partnerships.next', 'Next')}
            </button>
          </div>
        )}
      </div>

      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px'
        }}>
          <div style={{
            background: 'white', width: '100%', maxWidth: '600px', maxHeight: '90vh', borderRadius: '12px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.15)', display: 'flex', flexDirection: 'column', overflow: 'hidden'
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexShrink: 0 }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>{t('admin.partnerships.addNewPartner', 'Add New Partner')}</h3>
              <button onClick={resetModalState} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} style={{ padding: '24px', overflowY: 'auto' }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.orgName', 'Organization Name')} *</label>
                <input type="text" name="organizationName" required value={formData.organizationName} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.contactName', 'Contact Name')}</label>
                  <input type="text" name="contactName" value={formData.contactName} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.email', 'Contact Email')} *</label>
                  <input type="email" name="contactEmail" required value={formData.contactEmail} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.phone', 'Phone Number')}</label>
                  <input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.websiteUrl', 'Website URL')}</label>
                  <input type="url" name="websiteUrl" value={formData.websiteUrl} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} placeholder="https://" />
                </div>
              </div>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>{t('admin.partnerships.partnerType', 'Partnership Type')}</label>
                <select name="partnershipType" value={formData.partnershipType} onChange={handleModalChange} className="form-select" style={{ width: '100%', padding: '10px', backgroundColor: 'white' }}>
                  <option value="Academic">{t('admin.partnerships.types.Academic', 'Academic')}</option>
                  <option value="Corporate">{t('admin.partnerships.types.Corporate', 'Corporate')}</option>
                  <option value="Government">{t('admin.partnerships.types.Government', 'Government / NGO')}</option>
                  <option value="Vendor">{t('admin.partnerships.types.Vendor', 'Vendor')}</option>
                  <option value="Other">{t('admin.partnerships.types.Other', 'Other')}</option>
                </select>
              </div>

              {/* Multi-file MoU & Agreement upload section */}
              <div style={{ marginBottom: 24, padding: '16px', background: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                  <label style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a', margin: 0 }}>
                    {t('admin.partnerships.uploadMouDocs', 'MoU & Agreement Documents')}
                  </label>
                  <span style={{ fontSize: '12px', color: '#64748b', fontWeight: 500 }}>
                    {t('admin.partnerships.multipleFilesAllowed', 'Multiple files allowed')}
                  </span>
                </div>

                <div style={{
                  position: 'relative',
                  border: '2px dashed #cbd5e1',
                  borderRadius: '8px',
                  padding: '16px',
                  textAlign: 'center',
                  background: '#ffffff',
                  cursor: 'pointer',
                  transition: 'border-color 0.2s',
                }}>
                  <input
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg"
                    onChange={handleFilesSelect}
                    style={{
                      position: 'absolute',
                      top: 0, left: 0, right: 0, bottom: 0,
                      opacity: 0,
                      cursor: 'pointer',
                      width: '100%',
                      height: '100%'
                    }}
                  />
                  <Upload size={22} color="#ff8a00" style={{ margin: '0 auto 6px', display: 'block' }} />
                  <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>
                    {t('admin.partnerships.clickOrDragDocs', 'Click or drag files to upload')}
                  </div>
                  <div style={{ fontSize: '11px', color: '#64748b', marginTop: 2 }}>
                    {t('admin.partnerships.fileTypesSupported', 'PDF, DOC, DOCX, scans, agreements up to 10MB each')}
                  </div>
                </div>

                {fileError && (
                  <div style={{ color: '#ef4444', fontSize: '12px', marginTop: 8 }}>
                    ⚠️ {fileError}
                  </div>
                )}

                {/* Selected Files List */}
                {mouFiles.length > 0 && (
                  <div style={{ marginTop: 12, display: 'flex', flexDirection: 'column', gap: 8, maxHeight: '150px', overflowY: 'auto' }}>
                    <div style={{ fontSize: '12px', fontWeight: 600, color: '#334155' }}>
                      {t('admin.partnerships.selectedDocsCount', 'Selected Documents ({{count}}):', { count: mouFiles.length })}
                    </div>
                    {mouFiles.map((file, idx) => (
                      <div key={idx} style={{
                        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                        padding: '6px 10px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '6px'
                      }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 8, overflow: 'hidden' }}>
                          <FileText size={16} color="#ff8a00" style={{ flexShrink: 0 }} />
                          <span style={{ fontSize: '13px', fontWeight: 500, color: '#0f172a', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {file.name}
                          </span>
                          <span style={{ fontSize: '11px', color: '#64748b', flexShrink: 0 }}>
                            ({formatBytes(file.size)})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRemoveFile(idx)}
                          style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#ef4444', padding: '2px 4px', display: 'flex', alignItems: 'center' }}
                          title={t('admin.partnerships.remove', 'Remove')}
                        >
                          <X size={16} />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12, paddingTop: 12, borderTop: '1px solid #e2e8f0' }}>
                <button type="button" onClick={resetModalState} className="btn btn-secondary">{t('admin.common.cancel', 'Cancel')}</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">
                  {submitting ? t('admin.partnerships.saving', 'Saving...') : t('admin.partnerships.addPartner', 'Add Partner')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
