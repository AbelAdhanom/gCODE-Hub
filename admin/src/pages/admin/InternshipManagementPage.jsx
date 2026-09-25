import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Pencil, Plus, RefreshCw, Users, ChevronLeft, ChevronRight } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import BulkImportModal from '../../components/admin/BulkImportModal';
import { vacanciesApi } from '../../services/vacanciesApi';
import { bulkImportService } from '../../services/bulkImportService';
import { formatDate } from '../../utils';

const ITEMS_PER_PAGE = 3;

export default function InternshipManagementPage() {
  const navigate = useNavigate();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [departmentFilter, setDepartmentFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const [showBulkImport, setShowBulkImport] = useState(false);

  const loadInternships = async () => {
    try {
      setLoading(true);
      setError('');
      const response = await vacanciesApi.getInternships({ limit: 100 });
      const internshipsData = response?.data?.data ?? response?.data ?? [];
      setInternships(Array.isArray(internshipsData) ? internshipsData : []);
    } catch (err) {
      setError(err.message || 'Failed to load internship programmes.');
      setInternships([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { loadInternships(); }, []);

  const departments = useMemo(() => {
    const depts = new Set(internships.map(i => i.department || 'General'));
    return ['all', ...Array.from(depts).sort()];
  }, [internships]);

  const filtered = useMemo(() => internships.filter((internship) => {
    const term = search.toLowerCase();
    const matchSearch = !term || internship.title?.toLowerCase().includes(term) || internship.department?.toLowerCase().includes(term);
    const matchStatus = statusFilter === 'all' || internship.status === statusFilter;
    const matchDept = departmentFilter === 'all' || internship.department === departmentFilter;
    return matchSearch && matchStatus && matchDept;
  }), [internships, search, statusFilter, departmentFilter]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedInternships = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, statusFilter, departmentFilter]);

  const handleBulkImport = async (file, preview) => {
    try {
      const result = await bulkImportService.importInternships(file, preview);
      loadInternships();
      return result;
    } catch (err) {
      throw err;
    }
  };

  return (
    <div style={{ paddingTop: 16 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'INTERNSHIPS', className: 'badge-orange' }}
          title="Internship Management"
          subtitle={`Manage ${internships.length} internship programme${internships.length === 1 ? '' : 's'} and their applicants`}
        >
          <Link to="/internships/create" className="btn btn-primary btn-sm"><Plus size={14} /> Create Internship</Link>
          <button className="btn btn-primary btn-sm" onClick={() => setShowBulkImport(true)}>
            📤 Bulk Import
          </button>
          <button className="btn btn-ghost btn-sm" onClick={loadInternships} disabled={loading}><RefreshCw size={14} /> Refresh</button>
        </PageHeader>

        {error && <div className="alert alert-error mb-24">{error}</div>}

        <div className="admin-course-filters" style={{ 
          marginBottom: 20,
          padding: '16px 20px',
          backgroundColor: '#f8fafc',
          borderRadius: '8px',
          border: '1px solid #e2e8f0',
          display: 'flex',
          flexWrap: 'wrap',
          gap: '12px',
          alignItems: 'center'
        }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search internship programmes…" style={{ maxWidth: 280 }} />
          
          {/* Status Filter */}
          <select 
            className="select" 
            style={{ 
              width: 'auto', 
              minWidth: 200,
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: 'white',
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="closed">Closed</option>
          </select>

          {/* Department Filter */}
          <select 
            className="select" 
            style={{ 
              width: 'auto', 
              minWidth: 200,
              padding: '8px 12px',
              borderRadius: '6px',
              border: '1px solid #cbd5e1',
              backgroundColor: 'white',
              fontSize: '0.9rem',
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}
            value={departmentFilter}
            onChange={e => setDepartmentFilter(e.target.value)}
          >
            {departments.map(dept => (
              <option key={dept} value={dept}>
                {dept === 'all' ? 'All Departments' : dept}
              </option>
            ))}
          </select>
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 12 }}>Showing {paginatedInternships.length} of {filtered.length} internship programmes{totalPages > 1 && <span style={{ marginLeft: 12 }}>• Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></span>}</p>

        {loading ? <div className="card" style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading internships…</div>
          : paginatedInternships.length ? (
            <>
              <div className="table-wrap">
                <table className="admin-course-table">
                  <thead className="admin-course-table-head"><tr><th>Programme</th><th>Department</th><th>Deadline</th><th>Applicants</th><th>Status</th><th>Actions</th></tr></thead>
                  <tbody>{paginatedInternships.map((internship) => (
                  <tr key={internship.id}>
                    <td>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {internship.imageUrl && (
                          <img 
                            src={internship.imageUrl} 
                            alt={internship.title} 
                            style={{ 
                              width: 48, 
                              height: 48, 
                              objectFit: 'cover', 
                              borderRadius: 8,
                              border: '1px solid #e2e8f0'
                            }}
                            onError={(e) => {
                              e.target.style.display = 'none';
                            }}
                          />
                        )}
                        <div>
                          <strong style={{ color: '#030359' }}>{internship.title}</strong>
                          <div style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 4 }}>{internship.location || 'Location not set'}</div>
                        </div>
                      </div>
                    </td>
                    <td>{internship.department || 'General'}</td>
                    <td>{internship.deadline ? formatDate(internship.deadline) : 'No deadline'}</td>
                    <td><span style={{ display: 'inline-flex', alignItems: 'center', gap: 5 }}><Users size={14} color="#ff8a00" />{internship.applicantCount || 0}</span></td>
                    <td><span className={`badge ${internship.status === 'published' ? 'badge-green' : internship.status === 'closed' ? 'badge-red' : 'badge-slate'}`}>{internship.status}</span></td>
                    <td>
                      <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                        <button 
                          className="btn btn-ghost btn-sm" 
                          onClick={() => navigate(`/internships/${internship.id}/edit`)}
                        >
                          <Pencil size={14} /> Edit
                        </button>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/internships/${internship.id}/applicants`)}><Eye size={14} /> View Applicants</button>
                      </div>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                gap: 12,
                marginTop: 24,
                paddingTop: 28,
                paddingBottom: 16,
                borderTop: '1px solid #e2e8f0',
              }}>
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #e2e8f0',
                    background: currentPage === 1 ? '#f1f5f9' : 'white',
                    borderRadius: 4,
                    cursor: currentPage === 1 ? 'not-allowed' : 'pointer',
                    color: currentPage === 1 ? '#cbd5e1' : '#030359',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  <ChevronLeft size={16} /> Previous
                </button>

                <div style={{ display: 'flex', gap: 6 }}>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(pageNum => (
                    <button
                      key={pageNum}
                      onClick={() => setCurrentPage(pageNum)}
                      style={{
                        width: 32,
                        height: 32,
                        border: currentPage === pageNum ? 'none' : '1px solid #e2e8f0',
                        background: currentPage === pageNum ? '#030359' : 'white',
                        color: currentPage === pageNum ? 'white' : '#030359',
                        borderRadius: 4,
                        cursor: 'pointer',
                        fontWeight: 500,
                        fontSize: '13px',
                      }}
                    >
                      {pageNum}
                    </button>
                  ))}
                </div>

                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  style={{
                    padding: '8px 12px',
                    border: '1px solid #e2e8f0',
                    background: currentPage === totalPages ? '#f1f5f9' : 'white',
                    borderRadius: 4,
                    cursor: currentPage === totalPages ? 'not-allowed' : 'pointer',
                    color: currentPage === totalPages ? '#cbd5e1' : '#030359',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 4,
                    fontSize: '13px',
                    fontWeight: 500,
                  }}
                >
                  Next <ChevronRight size={16} />
                </button>
              </div>
            )}
            </>
          ) : <div className="card" style={{ padding: 40, textAlign: 'center', color: '#64748b' }}><p>No internship programmes found.</p><Link to="/internships/create" className="btn btn-primary mt-16"><Plus size={14} /> Create Internship</Link></div>}

        <BulkImportModal
          isOpen={showBulkImport}
          onClose={() => setShowBulkImport(false)}
          title="Bulk Import Internships"
          itemType="internship"
          onImport={handleBulkImport}
        />
      </div>
    </div>
  );
}
