import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, Pencil, Plus, RefreshCw, Users } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { vacanciesApi } from '../../services/vacanciesApi';
import { formatDate } from '../../utils';

export default function InternshipManagementPage() {
  const navigate = useNavigate();
  const [internships, setInternships] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');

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

  const filtered = useMemo(() => internships.filter((internship) => {
    const term = search.toLowerCase();
    return !term || internship.title?.toLowerCase().includes(term) || internship.department?.toLowerCase().includes(term);
  }), [internships, search]);

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'INTERNSHIPS', className: 'badge-orange' }}
          title="Internship Management"
          subtitle={`Manage ${internships.length} internship programme${internships.length === 1 ? '' : 's'} and their applicants`}
        >
          <Link to="/internships/create" className="btn btn-primary btn-sm"><Plus size={14} /> Create Internship</Link>
          <button className="btn btn-ghost btn-sm" onClick={loadInternships} disabled={loading}><RefreshCw size={14} /> Refresh</button>
        </PageHeader>

        {error && <div className="alert alert-error mb-24">{error}</div>}

        <div className="admin-course-filters" style={{ marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search internship programmes…" style={{ maxWidth: 360 }} />
        </div>

        <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>Showing {filtered.length} of {internships.length} internship programmes</p>

        {loading ? <div className="card" style={{ padding: 40, textAlign: 'center', color: '#64748b' }}>Loading internships…</div>
          : filtered.length ? (
            <div className="table-wrap">
              <table className="admin-course-table">
                <thead className="admin-course-table-head"><tr><th>Programme</th><th>Department</th><th>Deadline</th><th>Applicants</th><th>Status</th><th>Actions</th></tr></thead>
                <tbody>{filtered.map((internship) => (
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
                        <button className="btn btn-ghost btn-sm" onClick={() => navigate(`/internships/${internship.id}/edit`)}><Pencil size={14} /> Edit</button>
                        <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/internships/${internship.id}/applicants`)}><Eye size={14} /> View Applicants</button>
                      </div>
                    </td>
                  </tr>
                ))}</tbody>
              </table>
            </div>
          ) : <div className="card" style={{ padding: 40, textAlign: 'center', color: '#64748b' }}><p>No internship programmes found.</p><Link to="/internships/create" className="btn btn-primary mt-16"><Plus size={14} /> Create Internship</Link></div>}
      </div>
    </div>
  );
}
