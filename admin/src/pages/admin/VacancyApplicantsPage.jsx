import { useState, useMemo, useEffect } from 'react';
import { useParams, Link, Navigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Download, CheckCircle, Clock, X } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { API_BASE_URL } from '../../services/api';
import { vacanciesApi } from '../../services/vacanciesApi';
import { formatDateTime } from '../../utils';

const normalizeStatus = (status) => {
  switch (status) {
    case 'submitted':
      return 'new';
    case 'under_review':
      return 'reviewed';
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

const apiStatusFor = (status) => ({
  new: 'submitted',
  reviewed: 'under_review',
  shortlisted: 'shortlisted',
  rejected: 'rejected',
  hired: 'hired',
}[status] || 'submitted');

export default function VacancyApplicantsPage() {
  const { vacancyId } = useParams();
  const location = useLocation();
  const isInternshipApplicants = location.pathname.startsWith('/internships/');
  const managementPath = isInternshipApplicants ? '/internships' : '/vacancies';
  const managementLabel = isInternshipApplicants ? 'Internship Management' : 'Vacancies';
  const [vacancy, setVacancy] = useState(null);
  const [vacancyApplicants, setVacancyApplicants] = useState([]);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [statusError, setStatusError] = useState('');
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

        const mappedApplicants = applicantsData.map((applicant) => ({
          id: applicant.id,
          name: applicant.user?.fullName || applicant.user?.email || 'Applicant',
          email: applicant.user?.email || '',
          phone: applicant.user?.profile?.phone || 'N/A',
          experience: applicant.user?.profile?.bio || 'N/A',
          appliedDate: applicant.appliedAt || applicant.createdAt || new Date().toISOString(),
          status: normalizeStatus(applicant.status),
          resume: applicant.cvUrl || 'CV',
          rawStatus: applicant.status,
          coverLetter: applicant.coverLetter || '',
          user: applicant.user,
          vacancyId: applicant.vacancyId,
        }));

        setVacancy(vacancyData);
        setVacancyApplicants(mappedApplicants);
        setSelectedApplicant((prev) => prev && mappedApplicants.some(item => item.id === prev.id) ? prev : (mappedApplicants[0] ?? null));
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

  if (!loading && !vacancy) return <Navigate to={managementPath} replace />;

  const filtered = useMemo(() => {
    return vacancyApplicants.filter((a) => {
      const matchSearch = !search || 
        a.name.toLowerCase().includes(search.toLowerCase()) ||
        a.email.toLowerCase().includes(search.toLowerCase());
      const matchStatus = statusFilter === 'all' || a.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [vacancyApplicants, search, statusFilter]);

  useEffect(() => {
    if (!filtered.length) {
      setSelectedApplicant(null);
      return;
    }

    const currentMatches = filtered.some((item) => item.id === selectedApplicant?.id);
    if (!currentMatches) {
      setSelectedApplicant(filtered[0]);
    }
  }, [filtered, selectedApplicant]);

  const exportApplicantsCsv = () => {
    const rows = filtered.length ? filtered : vacancyApplicants;
    const header = ['Name', 'Email', 'Phone', 'Experience', 'Applied Date', 'Status', 'Resume'];
    const csv = [
      header.join(','),
      ...rows.map((item) => [
        `"${(item.name || '').replace(/"/g, '""')}"`,
        `"${(item.email || '').replace(/"/g, '""')}"`,
        `"${(item.phone || '').replace(/"/g, '""')}"`,
        `"${(item.experience || '').replace(/"/g, '""')}"`,
        `"${(item.appliedDate || '').replace(/"/g, '""')}"`,
        `"${(item.status || '').replace(/"/g, '""')}"`,
        `"${(item.resume || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${(vacancy?.title || 'vacancy-applicants').replace(/\s+/g, '-').toLowerCase()}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const clearFilters = () => {
    setSearch('');
    setStatusFilter('all');
  };

  const updateApplicantStatus = async (status) => {
    if (!selectedApplicant || status === selectedApplicant.status) return;

    setUpdatingStatus(true);
    setStatusError('');
    try {
      const response = await vacanciesApi.updateApplicantStatus(selectedApplicant.id, apiStatusFor(status));
      const updated = response?.data;
      const nextStatus = normalizeStatus(updated?.status || apiStatusFor(status));
      const applyUpdate = (applicant) => applicant.id === selectedApplicant.id
        ? { ...applicant, status: nextStatus, rawStatus: updated?.status || apiStatusFor(status) }
        : applicant;

      setVacancyApplicants((current) => current.map(applyUpdate));
      setSelectedApplicant((current) => current ? applyUpdate(current) : current);
    } catch (error) {
      setStatusError(error.message || 'Unable to update this application status.');
    } finally {
      setUpdatingStatus(false);
    }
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
          badge={{ label: isInternshipApplicants ? 'INTERNSHIP APPLICANTS' : 'APPLICANTS', className: 'badge-orange' }}
          title={vacancy?.title || 'Applicants'}
          subtitle={vacancy ? `${vacancy.applicantCount ?? vacancyApplicants.length} applicants for ${vacancy.department || 'department'}` : 'Loading applicants...'}
        >
          <button className="btn btn-primary btn-sm" onClick={exportApplicantsCsv} disabled={!vacancyApplicants.length}>
            Export CSV
          </button>
          <Link to={managementPath} className="btn btn-ghost btn-sm"><ArrowLeft size={15} /> Back to {managementLabel}</Link>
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
              <div style={{ display: 'grid', gridTemplateColumns: '1.75fr 0.95fr', gap: 20 }}>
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
                        <tr
                          key={applicant.id}
                          onClick={() => setSelectedApplicant(applicant)}
                          style={{ cursor: 'pointer', background: selectedApplicant?.id === applicant.id ? '#f8fafc' : 'transparent' }}
                        >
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
                              onClick={(e) => {
                                e.stopPropagation();
                                handleDownloadResume(applicant.resume);
                              }}
                              disabled={!hasDownloadableResume(applicant.resume)}
                            >
                              <Download size={12} /> {hasDownloadableResume(applicant.resume) ? 'Resume' : 'CV'}
                            </button>
                          </td>
                          <td>
                            <button
                              className="btn btn-secondary btn-sm"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSelectedApplicant(applicant);
                              }}
                            >
                              View Profile
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="card" style={{ padding: 20, height: 'fit-content', position: 'sticky', top: 20 }}>
                  {selectedApplicant ? (
                    <>
                      <h3 style={{ marginBottom: 16, color: '#1e293b' }}>{selectedApplicant.name}</h3>
                      <div style={{ display: 'grid', gap: 12 }}>
                        <div>
                          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Email</div>
                          <div style={{ color: '#0f172a', fontWeight: 600 }}>{selectedApplicant.email}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Phone</div>
                          <div style={{ color: '#0f172a', fontWeight: 600 }}>{selectedApplicant.phone}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Applied</div>
                          <div style={{ color: '#0f172a', fontWeight: 600 }}>{formatDateTime(selectedApplicant.appliedDate)}</div>
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Status</div>
                          <select
                            className="select"
                            value={selectedApplicant.status}
                            disabled={updatingStatus}
                            onChange={(event) => updateApplicantStatus(event.target.value)}
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Under review</option>
                            <option value="shortlisted">Shortlisted</option>
                            <option value="rejected">Rejected</option>
                            <option value="hired">Hired</option>
                          </select>
                          {statusError && <p className="error-msg mt-4">{statusError}</p>}
                        </div>
                        <div>
                          <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Experience</div>
                          <div style={{ color: '#334155', lineHeight: 1.6 }}>{selectedApplicant.experience}</div>
                        </div>
                        {selectedApplicant.coverLetter && (
                          <div>
                            <div style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.08em', color: '#64748b', marginBottom: 4 }}>Cover Letter</div>
                            <div style={{ color: '#334155', lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>{selectedApplicant.coverLetter}</div>
                          </div>
                        )}
                        <button
                          className="btn btn-primary"
                          onClick={() => handleDownloadResume(selectedApplicant.resume)}
                          disabled={!hasDownloadableResume(selectedApplicant.resume)}
                        >
                          <Download size={14} /> Download Resume
                        </button>
                      </div>
                    </>
                  ) : (
                    <p style={{ color: '#64748b', margin: 0 }}>Select an applicant to view details.</p>
                  )}
                </div>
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
