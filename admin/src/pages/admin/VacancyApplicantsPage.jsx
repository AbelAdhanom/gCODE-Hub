import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, Download, CheckCircle, Clock, X } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { API_BASE_URL } from '../../services/api';
import { formatDateTime } from '../../utils';

const normalizeStatus = (status) => {
  switch (status) {
    case 'submitted':
      return 'new';
    case 'reviewed':
      return 'reviewed';
    case 'shortlisted':
      return 'shortlisted';
    case 'rejected':
      return 'rejected';
    default:
      return 'new';
  }
};

export default function VacancyApplicantsPage() {
  const { vacancyId } = useParams();
  const [vacancy, setVacancy] = useState(null);
  const [vacancyApplicants, setVacancyApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  useEffect(() => {
    const loadData = async () => {
      const token = localStorage.getItem('admin_auth_token');
      if (!token) {
        setVacancy(null);
        setVacancyApplicants([]);
        setLoading(false);
        return;
      }

      try {
        const [vacancyRes, applicantsRes] = await Promise.all([
          fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}`, { headers: { Authorization: `Bearer ${token}` } }),
          fetch(`${API_BASE_URL}/v1/admin/vacancies/${vacancyId}/applicants`, { headers: { Authorization: `Bearer ${token}` } }),
        ]);

        if (!vacancyRes.ok) throw new Error('Failed to load vacancy');
        if (!applicantsRes.ok) throw new Error('Failed to load applicants');

        const vacancyPayload = await vacancyRes.json();
        const applicantsPayload = await applicantsRes.json();

        const vacancyData = vacancyPayload?.data ?? vacancyPayload;
        const applicantsData = applicantsPayload?.data?.data ?? applicantsPayload?.data ?? [];

        setVacancy(vacancyData);
        setVacancyApplicants(applicantsData.map((applicant) => ({
          id: applicant.id,
          name: applicant.user?.fullName || applicant.user?.email || 'Applicant',
          email: applicant.user?.email || '',
          phone: applicant.user?.profile?.phone || 'N/A',
          experience: 'N/A',
          appliedDate: applicant.appliedAt || applicant.createdAt || new Date().toISOString(),
          status: normalizeStatus(applicant.status),
          resume: applicant.cvUrl || 'CV',
          rawStatus: applicant.status,
        })));
      } catch (error) {
        console.error('Error loading vacancy applicants:', error);
        setVacancy(null);
        setVacancyApplicants([]);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [vacancyId]);

  if (!loading && !vacancy) return <Navigate to="/vacancies" replace />;

  const filtered = useMemo(() => {
    return vacancyApplicants.filter((a) => {
      const matchSearch = !search || 
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [vacancyApplicants, search, statusFilter]);

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'shortlisted': return <CheckCircle size={14} color="#10b981" />;
      case 'reviewed': return <Clock size={14} color="#f59e0b" />;
      case 'rejected': return <X size={14} color="#ef4444" />;
      default: return <Clock size={14} color="#64748b" />;
    }
  };

  const handleDownloadResume = (resume) => {
    if (!resume || resume === 'CV') return;

    const trimmed = String(resume).trim();
    const looksLikeDocument = trimmed.startsWith('data:') || /\.(pdf|doc|docx|odt|rtf)$/i.test(trimmed) || trimmed.includes('application/pdf') || trimmed.includes('application/msword') || trimmed.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document');

    if (!looksLikeDocument) {
      window.open(trimmed, '_blank', 'noopener,noreferrer');
      return;
    }

    const link = document.createElement('a');
    link.href = trimmed;
    link.target = '_blank';
    link.rel = 'noopener noreferrer';
    link.download = 'resume';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const hasDownloadableResume = (resume) => {
    if (!resume || resume === 'CV') return false;
    const trimmed = String(resume).trim();
    return trimmed.startsWith('data:') || /\.(pdf|doc|docx|odt|rtf)$/i.test(trimmed) || trimmed.includes('application/pdf') || trimmed.includes('application/msword') || trimmed.includes('application/vnd.openxmlformats-officedocument.wordprocessingml.document');
  };

  const statusStats = {
    new: vacancyApplicants.filter(a => a.status === 'new').length,
    reviewed: vacancyApplicants.filter(a => a.status === 'reviewed').length,
    shortlisted: vacancyApplicants.filter(a => a.status === 'shortlisted').length,
    rejected: vacancyApplicants.filter(a => a.status === 'rejected').length,
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'APPLICANTS', className: 'badge-orange' }}
          title={vacancy?.title || 'Applicants'}
          subtitle={vacancy ? `${vacancy.applicantCount ?? vacancyApplicants.length} applicants for ${vacancy.department || 'department'}` : 'Loading applicants...'}
        >
          <Link to="/vacancies" className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> Back to Vacancies</Link>
          <Link to="/" className="btn btn-ghost btn-sm">← Dashboard</Link>
        </PageHeader>

        {loading ? (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#64748b' }}>Loading applicants...</p>
          </div>
        ) : (
          <>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: 16, marginBottom: 32 }}>
              {[
                { label: 'New', count: statusStats.new, color: '#64748b' },
                { label: 'Reviewed', count: statusStats.reviewed, color: '#f59e0b' },
                { label: 'Shortlisted', count: statusStats.shortlisted, color: '#10b981' },
                { label: 'Rejected', count: statusStats.rejected, color: '#ef4444' },
              ].map(({ label, count, color }) => (
                <div key={label} className="card" style={{ padding: 20, textAlign: 'center' }}>
                  <p style={{ fontSize: '0.8rem', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 8 }}>
                    {label}
                  </p>
                  <p style={{ fontSize: '2rem', fontWeight: 700, color, lineHeight: 1 }}>
                    {count}
                  </p>
                </div>
              ))}
            </div>

            <div className="admin-course-filters" style={{ marginBottom: 24 }}>
              <SearchBar 
                value={search} 
                onChange={setSearch} 
                placeholder="Search applicants by name or email…" 
                style={{ flex: 1, minWidth: 300 }}
              />
              <div className="tab-bar">
                {[
                  { key: 'all', label: 'All' },
                  { key: 'new', label: 'New' },
                  { key: 'reviewed', label: 'Reviewed' },
                  { key: 'shortlisted', label: 'Shortlisted' },
                  { key: 'rejected', label: 'Rejected' },
                ].map(({ key, label }) => (
                  <button
                    key={key}
                    className={`tab-btn ${statusFilter === key ? 'active' : ''}`}
                    onClick={() => setStatusFilter(key)}
                  >
                    {label}
                    <span style={{
                      marginLeft: 5, fontSize: '0.7rem', fontWeight: 700,
                      color: statusFilter === key ? 'rgba(255,255,255,0.7)' : '#64748b',
                    }}>
                      {key === 'all' ? vacancyApplicants.length : statusStats[key]}
                    </span>
                  </button>
                ))}
              </div>
              {(search || statusFilter !== 'all') && (
                <button className="btn btn-ghost btn-sm" onClick={clearFilters}>Clear filters</button>
              )}
            </div>

            <p style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: 16 }}>
              Showing <strong style={{ color: '#030359' }}>{filtered.length}</strong> of {vacancyApplicants.length} applicants
            </p>

            {filtered.length > 0 ? (
              <div className="table-wrap admin-applicants-table-wrap">
                <table className="admin-applicants-table">
                  <thead className="admin-applicants-table-head">
                    <tr>
                      <th>Applicant Name</th>
                      <th>Email</th>
                      <th>Phone</th>
                      <th>Experience</th>
                      <th>Applied Date</th>
                      <th>Status</th>
                      <th>Resume</th>
                      <th>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map(applicant => (
                      <tr key={applicant.id}>
                        <td>
                          <div style={{ fontWeight: 600, color: '#030359' }}>{applicant.name}</div>
                        </td>
                        <td style={{ fontSize: '0.9rem', color: '#64748b' }}>{applicant.email}</td>
                        <td style={{ fontSize: '0.9rem', color: '#64748b' }}>{applicant.phone}</td>
                        <td style={{ fontSize: '0.9rem', color: '#030359', fontWeight: 600 }}>{applicant.experience}</td>
                        <td style={{ fontSize: '0.9rem', color: '#64748b' }}>
                          {formatDateTime(applicant.appliedDate).split(',')[0]}
                        </td>
                        <td>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            {getStatusIcon(applicant.status)}
                            <span className={`badge badge-${applicant.status === 'shortlisted' ? 'green' : applicant.status === 'reviewed' ? 'amber' : applicant.status === 'rejected' ? 'red' : 'slate'}`}>
                              {applicant.status}
                            </span>
                          </div>
                        </td>
                        <td>
                          <button
                            className="btn btn-ghost btn-sm"
                            onClick={() => handleDownloadResume(applicant.resume)}
                            disabled={!hasDownloadableResume(applicant.resume)}
                          >
                            <Download size={12} /> {hasDownloadableResume(applicant.resume) ? 'Resume' : 'CV'}
                          </button>
                        </td>
                        <td>
                          <button className="btn btn-secondary btn-sm">
                            View Profile
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="card" style={{ padding: 40, textAlign: 'center' }}>
                <p style={{ color: '#64748b' }}>No applicants match your filters.</p>
                <button className="btn btn-ghost btn-sm" onClick={clearFilters} style={{ marginTop: 16 }}>
                  Clear filters
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
