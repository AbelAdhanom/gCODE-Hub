import { useState, useMemo, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Check, X, Handshake, Users, Trash2, ExternalLink } from 'lucide-react';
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
  const { t } = useTranslation();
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
      setError('Failed to load partnerships. Please try again.');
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
      alert('Failed to update status.');
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this record?')) {
      try {
        await partnershipsApi.delete(id);
        setPartnerships(partnerships.filter(p => p.id !== id));
      } catch (err) {
        alert('Failed to delete partnership.');
      }
    }
  };

  const handleModalChange = (e) => {
    setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await partnershipsApi.create(formData);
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
      fetchPartnerships();
    } catch (err) {
      alert('Failed to add partner. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'PARTNERSHIPS', className: 'badge-blue' }}
          title="MoU & Partnerships"
          subtitle="Manage partners and partnership requests"
        >
          <button className="btn btn-primary btn-sm" onClick={() => setShowAddModal(true)}>
            <Handshake size={14} /> Add Partner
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
            Active Partners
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
            Pending Requests
          </button>
        </div>

        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar
            value={search}
            onChange={setSearch}
            placeholder={`Search ${activeTab} partnerships...`}
            style={{ maxWidth: 320 }}
          />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
            <div className="spinner" style={{ marginBottom: 20 }} />
            <p>Loading...</p>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap admin-course-table-wrap">
            <table className="admin-course-table">
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.partnerships.organization', 'Organization')}</th>
                  <th>{t('admin.partnerships.contact', 'Contact')}</th>
                  <th>{t('admin.partnerships.type', 'Type')}</th>
                  <th>Date</th>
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
                          <ExternalLink size={10} /> Website
                        </a>
                      )}
                    </td>
                    <td>
                      <div style={{ fontWeight: 500, color: '#0f172a', fontSize: '14px' }}>{item.contactName || 'N/A'}</div>
                      <div style={{ fontSize: '13px', color: '#64748b' }}>{item.contactEmail}</div>
                      <div style={{ fontSize: '12px', color: '#94a3b8' }}>{item.contactPhone}</div>
                    </td>
                    <td>
                      <span className="badge badge-slate">{item.partnershipType || 'General'}</span>
                    </td>
                    <td style={{ fontSize: '13px', color: '#64748b' }}>
                      {new Date(item.createdAt).toLocaleDateString()}
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                        <Link
                          to={`/partnerships/${item.id}`}
                          className="btn btn-secondary btn-sm"
                          title="View Details"
                        >
                          Details
                        </Link>
                        {activeTab === 'pending' ? (
                          <>
                            <button
                              className="btn btn-primary btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'active')}
                              title="Approve"
                            >
                              <Check size={14} /> Approve
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'expired')}
                              title="Reject"
                            >
                              <X size={14} /> Reject
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={() => handleUpdateStatus(item.id, 'expired')}
                              title="Mark Expired"
                            >
                              Archive
                            </button>
                            <button
                              className="btn btn-danger btn-sm"
                              onClick={() => handleDelete(item.id)}
                              title="Delete"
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
            <p>No {activeTab} partnerships found.</p>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
            >
              Previous
            </button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>
              Page {currentPage} of {totalPages}
            </span>
            <button 
              className="btn btn-secondary btn-sm" 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
            >
              Next
            </button>
          </div>
        )}
      </div>

      {showAddModal && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          backgroundColor: 'rgba(0,0,0,0.5)', zIndex: 1000,
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: 'white', width: '90%', maxWidth: '500px', borderRadius: '12px',
            boxShadow: '0 20px 40px rgba(0,0,0,0.1)', overflow: 'hidden'
          }}>
            <div style={{ padding: '20px 24px', borderBottom: '1px solid #e2e8f0', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600 }}>Add New Partner</h3>
              <button onClick={() => setShowAddModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                <X size={20} />
              </button>
            </div>
            <form onSubmit={handleAddSubmit} style={{ padding: '24px' }}>
              <div style={{ marginBottom: 16 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Organization Name *</label>
                <input type="text" name="organizationName" required value={formData.organizationName} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Contact Name</label>
                  <input type="text" name="contactName" value={formData.contactName} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Contact Email *</label>
                  <input type="email" name="contactEmail" required value={formData.contactEmail} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16, marginBottom: 16 }}>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Phone Number</label>
                  <input type="tel" name="contactPhone" value={formData.contactPhone} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} />
                </div>
                <div>
                  <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Website URL</label>
                  <input type="url" name="websiteUrl" value={formData.websiteUrl} onChange={handleModalChange} className="form-input" style={{ width: '100%', padding: '10px' }} placeholder="https://" />
                </div>
              </div>
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: 'block', marginBottom: 6, fontSize: '14px', fontWeight: 500 }}>Partnership Type</label>
                <select name="partnershipType" value={formData.partnershipType} onChange={handleModalChange} className="form-select" style={{ width: '100%', padding: '10px', backgroundColor: 'white' }}>
                  <option value="Academic">Academic</option>
                  <option value="Corporate">Corporate</option>
                  <option value="Government">Government / NGO</option>
                  <option value="Vendor">Vendor</option>
                  <option value="Other">Other</option>
                </select>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
                <button type="button" onClick={() => setShowAddModal(false)} className="btn btn-secondary">{t('admin.common.cancel', 'Cancel')}</button>
                <button type="submit" disabled={submitting} className="btn btn-primary">{submitting ? 'Saving...' : 'Add Partner'}</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
