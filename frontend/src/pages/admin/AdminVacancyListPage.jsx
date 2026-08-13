import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { vacanciesApi } from '../../services/vacanciesApi';
import '../../styles/admin-vacancies.css';
import { Trash2, Edit, Eye, Clock, CheckCircle, XCircle, Users } from 'lucide-react';

export default function AdminVacancyListPage() {
  const [vacancies, setVacancies] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [department, setDepartment] = useState(searchParams.get('department') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [limit, setLimit] = useState(parseInt(searchParams.get('limit')) || 10);

  // Fetch vacancies
  useEffect(() => {
    fetchVacancies();
  }, [search, status, department, sortBy, sortOrder, page, limit]);

  const fetchVacancies = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = { search, status, department, sortBy, sortOrder, page, limit };
      const params = vacanciesApi.buildParams(filters);
      const response = await vacanciesApi.getAllVacancies(params);
      setVacancies(response.data.data);
      setTotal(response.data.total);

      // Update URL
      const newParams = new URLSearchParams({
        search: search || '',
        status: status || '',
        department: department || '',
        sortBy,
        sortOrder,
        page,
        limit,
      });
      setSearchParams(newParams);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this vacancy?')) {
      try {
        await vacanciesApi.deleteVacancy(id);
        setVacancies(vacancies.filter((v) => v.id !== id));
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    }
  };

  const handlePublish = async (id) => {
    try {
      const updated = await vacanciesApi.publishVacancy(id);
      setVacancies(vacancies.map((v) => (v.id === id ? updated.data : v)));
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleClose = async (id) => {
    try {
      const updated = await vacanciesApi.closeVacancy(id);
      setVacancies(vacancies.map((v) => (v.id === id ? updated.data : v)));
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const totalPages = Math.ceil(total / limit);
  const statusColors = {
    draft: 'badge-gray',
    published: 'badge-green',
    closed: 'badge-red',
  };

  return (
    <div className="admin-vacancies-page">
      <div className="page-header">
        <h1>Vacancy Management</h1>
        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <button
            className="btn btn-secondary"
            style={{
              display: 'flex', alignItems: 'center', gap: 7,
              background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.4)',
              color: '#c4b5fd', padding: '9px 16px', borderRadius: 8,
              cursor: 'pointer', fontSize: '0.9rem', fontWeight: 600,
            }}
            onClick={() => {
              window.location.href = '/admin/vacancies/all/applicants';
            }}
          >
            <Users size={16} /> View Applicants
          </button>
          <button className="btn btn-primary" onClick={() => window.location.href = '/admin/vacancies/create'}>
            + Create Vacancy
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search vacancies..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <select
            value={status}
            onChange={(e) => {
              setStatus(e.target.value);
              setPage(1);
            }}
            className="filter-select"
          >
            <option value="">All Status</option>
            <option value="draft">Draft</option>
            <option value="published">Published</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="filter-group">
          <input
            type="text"
            placeholder="Department..."
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setPage(1);
            }}
            className="filter-input"
          />
        </div>

        <div className="filter-group">
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="createdAt">Newest</option>
            <option value="title">Title (A-Z)</option>
            <option value="applicantCount">Most Applicants</option>
            <option value="deadline">Deadline</option>
          </select>
        </div>

        <div className="filter-group">
          <button
            className={`sort-btn ${sortOrder === 'asc' ? 'active' : ''}`}
            onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
          >
            {sortOrder === 'asc' ? '↑ Asc' : '↓ Desc'}
          </button>
        </div>
      </div>

      {/* Vacancies Table */}
      {loading ? (
        <div className="loading-spinner">Loading vacancies...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : vacancies.length === 0 ? (
        <div className="empty-state">
          <p>No vacancies found. Create your first vacancy to get started!</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="vacancies-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Department</th>
                  <th>Status</th>
                  <th>Applications</th>
                  <th>Deadline</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {vacancies.map((vacancy) => (
                  <tr key={vacancy.id}>
                    <td className="title-cell">{vacancy.title}</td>
                    <td>{vacancy.department || '-'}</td>
                    <td>
                      <span className={`badge ${statusColors[vacancy.status]}`}>
                        {vacancy.status.charAt(0).toUpperCase() + vacancy.status.slice(1)}
                      </span>
                    </td>
                    <td
                      className="app-count"
                      onClick={() => window.location.href = `/admin/vacancies/${vacancy.id}/applicants`}
                      style={{ cursor: 'pointer' }}
                      title="Click to view applicants"
                    >
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        background: 'rgba(124,58,237,0.15)', color: '#c4b5fd',
                        border: '1px solid rgba(124,58,237,0.3)',
                        borderRadius: 100, padding: '3px 10px', fontSize: '0.8rem', fontWeight: 600,
                      }}>
                        <Users size={12} />
                        {vacancy.applicantCount} applicants
                      </span>
                    </td>
                    <td>{vacancy.deadline ? new Date(vacancy.deadline).toLocaleDateString() : '-'}</td>
                    <td>{new Date(vacancy.createdAt).toLocaleDateString()}</td>
                    <td className="actions-cell">
                      <div className="action-buttons">
                        <button
                          className="btn-icon btn-view"
                          title="View Details"
                          onClick={() => window.location.href = `/admin/vacancies/${vacancy.id}/applicants`}
                        >
                          <Eye size={16} />
                        </button>

                        <button
                          className="btn-icon btn-edit"
                          title="Edit"
                          onClick={() => window.location.href = `/admin/vacancies/${vacancy.id}/edit`}
                        >
                          <Edit size={16} />
                        </button>

                        {vacancy.status === 'draft' && (
                          <button
                            className="btn-icon btn-success"
                            title="Publish"
                            onClick={() => handlePublish(vacancy.id)}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        {vacancy.status === 'published' && (
                          <button
                            className="btn-icon btn-warning"
                            title="Close"
                            onClick={() => handleClose(vacancy.id)}
                          >
                            <Clock size={16} />
                          </button>
                        )}

                        <button
                          className="btn-icon btn-delete"
                          title="Delete"
                          onClick={() => handleDelete(vacancy.id)}
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="pagination">
              <button
                className="btn-pagination"
                disabled={page === 1}
                onClick={() => setPage(1)}
              >
                First
              </button>
              <button
                className="btn-pagination"
                disabled={page === 1}
                onClick={() => setPage(page - 1)}
              >
                Prev
              </button>

              {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                const pageNum = page <= 3 ? i + 1 : page - 2 + i;
                if (pageNum <= totalPages) {
                  return (
                    <button
                      key={pageNum}
                      className={`btn-pagination ${pageNum === page ? 'active' : ''}`}
                      onClick={() => setPage(pageNum)}
                    >
                      {pageNum}
                    </button>
                  );
                }
                return null;
              })}

              <button
                className="btn-pagination"
                disabled={page === totalPages}
                onClick={() => setPage(page + 1)}
              >
                Next
              </button>
              <button
                className="btn-pagination"
                disabled={page === totalPages}
                onClick={() => setPage(totalPages)}
              >
                Last
              </button>

              <span className="pagination-info">
                Page {page} of {totalPages} ({total} total)
              </span>
            </div>
          )}
        </>
      )}
    </div>
  );
}
