import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { tendersApi } from '../../services/tendersApi';
import '../../styles/admin-vacancies.css';
import { Trash2, Edit, Clock, CheckCircle, FileText, Users, Eye } from 'lucide-react';

export default function AdminTenderListPage() {
  const [tenders, setTenders] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchParams, setSearchParams] = useSearchParams();

  // Filter states
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [status, setStatus] = useState(searchParams.get('status') || '');
  const [sortBy, setSortBy] = useState(searchParams.get('sortBy') || 'createdAt');
  const [sortOrder, setSortOrder] = useState(searchParams.get('sortOrder') || 'desc');
  const [page, setPage] = useState(parseInt(searchParams.get('page')) || 1);
  const [limit, setLimit] = useState(parseInt(searchParams.get('limit')) || 10);

  // Fetch tenders
  useEffect(() => {
    fetchTenders();
  }, [search, status, sortBy, sortOrder, page, limit]);

  const fetchTenders = async () => {
    setLoading(true);
    setError(null);
    try {
      const filters = { search, status, sortBy, sortOrder, page, limit };
      const params = tendersApi.buildParams(filters);
      const response = await tendersApi.getAllTenders(params);
      setTenders(response.data.data);
      setTotal(response.data.total);

      // Update URL
      const newParams = new URLSearchParams({
        search: search || '',
        status: status || '',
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
    if (window.confirm('Are you sure you want to delete this tender?')) {
      try {
        await tendersApi.deleteTender(id);
        setTenders(tenders.filter((t) => t.id !== id));
      } catch (err) {
        alert(`Error: ${err.message}`);
      }
    }
  };

  const handlePublish = async (id) => {
    try {
      const updated = await tendersApi.publishTender(id);
      setTenders(tenders.map((t) => (t.id === id ? updated.data : t)));
    } catch (err) {
      alert(`Error: ${err.message}`);
    }
  };

  const handleClose = async (id) => {
    try {
      const updated = await tendersApi.closeTender(id);
      setTenders(tenders.map((t) => (t.id === id ? updated.data : t)));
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
        <h1>Tenders Management</h1>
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
              if (tenders.length > 0) {
                window.location.href = `/admin/tenders/${tenders[0].id}/proposals`;
              } else {
                alert('No tenders available. Please create a tender first.');
              }
            }}
          >
            <FileText size={16} /> View Proposals
          </button>
          <button className="btn btn-primary" onClick={() => window.location.href = '/admin/tenders/create'}>
            + Create Tender
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="filters-section">
        <div className="filter-group">
          <input
            type="text"
            placeholder="Search tenders..."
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
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="filter-select">
            <option value="createdAt">Newest</option>
            <option value="title">Title (A-Z)</option>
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

      {/* Tenders Table */}
      {loading ? (
        <div className="loading-spinner">Loading tenders...</div>
      ) : error ? (
        <div className="error-message">{error}</div>
      ) : tenders.length === 0 ? (
        <div className="empty-state">
          <p>No tenders found. Create your first tender to get started!</p>
        </div>
      ) : (
        <>
          <div className="table-container">
            <table className="vacancies-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Status</th>
                  <th>Proposals</th>
                  <th>Deadline</th>
                  <th>Created</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {tenders.map((tender) => (
                  <tr key={tender.id}>
                    <td className="title-cell">{tender.title}</td>
                    <td>
                      <span className={`badge ${statusColors[tender.status]}`}>
                        {tender.status.charAt(0).toUpperCase() + tender.status.slice(1)}
                      </span>
                    </td>
                    <td
                      onClick={() => window.location.href = `/admin/tenders/${tender.id}/proposals`}
                      style={{ cursor: 'pointer' }}
                      title="Click to view proposals"
                    >
                      <span style={{
                        display: 'inline-flex', alignItems: 'center', gap: 5,
                        background: 'rgba(124,58,237,0.15)', color: '#c4b5fd',
                        border: '1px solid rgba(124,58,237,0.3)',
                        borderRadius: 100, padding: '3px 10px', fontSize: '0.8rem', fontWeight: 600,
                      }}>
                        <Users size={12} />
                        View Proposals
                      </span>
                    </td>
                    <td>{tender.deadline ? new Date(tender.deadline).toLocaleDateString() : '-'}</td>
                    <td>{new Date(tender.createdAt).toLocaleDateString()}</td>
                    <td className="actions-cell">
                      <div className="action-buttons">
                        <button
                          className="btn-icon btn-view"
                          title="View Proposals"
                          onClick={() => window.location.href = `/admin/tenders/${tender.id}/proposals`}
                        >
                          <Eye size={16} />
                        </button>
                        <button
                          className="btn-icon btn-edit"
                          title="Edit"
                          onClick={() => window.location.href = `/admin/tenders/${tender.id}/edit`}
                        >
                          <Edit size={16} />
                        </button>

                        {tender.status === 'draft' && (
                          <button
                            className="btn-icon btn-success"
                            title="Publish"
                            onClick={() => handlePublish(tender.id)}
                          >
                            <CheckCircle size={16} />
                          </button>
                        )}

                        {tender.status === 'published' && (
                          <button
                            className="btn-icon btn-warning"
                            title="Close"
                            onClick={() => handleClose(tender.id)}
                          >
                            <Clock size={16} />
                          </button>
                        )}

                        <button
                          className="btn-icon btn-delete"
                          title="Delete"
                          onClick={() => handleDelete(tender.id)}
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
