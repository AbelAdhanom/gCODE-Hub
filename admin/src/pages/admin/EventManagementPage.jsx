import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Edit3, Eye, Plus, RefreshCw, Search, Trash2, Image as ImageIcon, ChevronLeft, ChevronRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { eventsApi } from '../../services/eventsApi';

const ITEMS_PER_PAGE = 3;

const unwrap = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (response?.data && typeof response.data === 'object') return [response.data];
  return [];
};

const normalize = (item) => {
  const parsedFeeAmount = typeof item.feeAmount === 'number'
    ? item.feeAmount
    : (item.fee && item.fee.toLowerCase().includes('etb')
      ? parseInt(item.fee.replace(/\D/g, ''), 10) || 0
      : 0);
  const isPaid = parsedFeeAmount > 0 || (item.fee && item.fee.toLowerCase() !== 'free' && item.fee.toLowerCase().includes('etb'));

  return {
    id: item.id ?? item._id,
    title: item.title ?? item.name ?? '',
    description: item.description ?? item.summary ?? '',
    date: item.startsAt ?? item.date ?? item.startDate ?? '',
    endDate: item.endsAt ?? item.endDate ?? '',
    location: item.location ?? item.venue ?? '',
    status: item.isPublished ? 'published' : (item.status === 'cancelled' ? 'cancelled' : 'draft'),
    image: item.image ?? item.imageUrl ?? '',
    fee: isPaid ? (item.fee || `ETB ${parsedFeeAmount}`) : 'Free',
    feeAmount: parsedFeeAmount,
    isPaid: isPaid,
    capacity: item.capacity ?? '—',
    registeredCount: item._count?.registrations ?? 0,
  };
};

const statusClass = { published: 'badge-green', draft: 'badge-slate', cancelled: 'badge-red' };

export default function EventManagementPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);

  const load = async () => {
    try {
      setLoading(true); setError('');
      setItems(unwrap(await eventsApi.getAll()).map(normalize));
    } catch (err) {
      setError(err.message || 'Unable to load events.');
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const filtered = useMemo(() => items.filter((item) => {
    const q = search.toLowerCase().trim();
    return (!q || `${item.title} ${item.location}`.toLowerCase().includes(q)) &&
      (status === 'all' || item.status === status);
  }), [items, search, status]);

  // Pagination logic
  const totalPages = Math.ceil(filtered.length / ITEMS_PER_PAGE);
  const paginatedItems = filtered.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE
  );

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, status]);

  const remove = async (id) => {
    if (!window.confirm('Delete this event? This action cannot be undone.')) return;
    try { await eventsApi.delete(id); setItems((current) => current.filter((item) => item.id !== id)); }
    catch (err) { setError(err.message || 'Unable to delete the event.'); }
  };

  return <div className="admin-page admin-content-page">
    <div className="page-container">
      <PageHeader badge={{ label: 'CONTENT MANAGEMENT', className: 'badge-orange' }} title="Events Management" subtitle="Create, publish, update, and organize events shown on the public website.">
        <Link to="/events/create" className="btn btn-primary"><Plus size={17} /> Add Event</Link>
        <button className="btn btn-ghost" onClick={load} disabled={loading}><RefreshCw size={16} className={loading ? 'spin-icon' : ''} /> Refresh</button>
      </PageHeader>

      {error && <div className="admin-alert admin-alert--error">{error}</div>}

      <section className="content-toolbar" style={{ 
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
        <div className="admin-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events or locations…" style={{ minWidth: 200, maxWidth: 280 }} /></div>
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)} style={{ 
          width: 'auto',
          minWidth: 200,
          padding: '8px 12px', 
          borderRadius: '6px', 
          border: '1px solid #cbd5e1', 
          backgroundColor: 'white', 
          fontSize: '0.9rem', 
          cursor: 'pointer', 
          transition: 'all 0.2s' 
        }}>
          <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="cancelled">Cancelled</option>
        </select>
        <span className="toolbar-count">{loading ? 'Loading…' : `${filtered.length} event${filtered.length === 1 ? '' : 's'}`}{totalPages > 1 && <span style={{ marginLeft: 12 }}>• Page <strong>{currentPage}</strong> of <strong>{totalPages}</strong></span>}</span>
      </section>

      {loading ? (
        <div className="admin-empty-state">
          <div className="spinner" />
          <p>Loading events…</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="admin-empty-state">
          <CalendarDays size={34} />
          <h3>No events found</h3>
          <p>{search || status !== 'all' ? 'Try changing your filters.' : 'Create your first event to get started.'}</p>
          <Link to="/events/create" className="btn btn-primary">
            <Plus size={16} /> Create Event
          </Link>
        </div>
      ) : (
        <>
          <div className="admin-content-table-wrap">
            <table className="admin-content-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Event</th>
                  <th>Pricing / Fee</th>
                  <th>Date</th>
                  <th>Location</th>
                  <th>Capacity</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {paginatedItems.map((item) => (
                  <tr key={item.id}>
                    <td>
                      {item.image ? (
                        <img 
                          src={item.image} 
                          alt={item.title}
                          style={{ 
                            width: '48px', 
                            height: '48px', 
                            objectFit: 'cover',
                            borderRadius: '6px',
                            border: '1px solid #e2e8f0'
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div style={{ 
                          width: '48px', 
                          height: '48px', 
                          background: '#f1f5f9',
                          borderRadius: '6px',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          color: '#94a3b8',
                          fontSize: '0.75rem'
                        }}>
                          <ImageIcon size={16} />
                        </div>
                      )}
                    </td>
                    <td>
                      <div className="content-primary">
                        <div className="content-icon"><CalendarDays size={18} /></div>
                        <div>
                          <strong>{item.title || 'Untitled event'}</strong>
                          <span>{item.description || 'No description'}</span>
                        </div>
                      </div>
                    </td>
                    <td>
                      {item.isPaid ? (
                        <span className="badge" style={{ background: '#f5f3ff', color: '#6d28d9', border: '1px solid #ddd6fe', fontWeight: 600 }}>
                          {item.fee || `ETB ${item.feeAmount}`}
                        </span>
                      ) : (
                        <span className="badge" style={{ background: '#ecfdf5', color: '#059669', border: '1px solid #a7f3d0', fontWeight: 600 }}>
                          Free
                        </span>
                      )}
                    </td>
                    <td>{item.date ? new Date(item.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td>
                    <td>{item.location || '—'}</td>
                    <td>
                      <span style={{ fontSize: '0.82rem', color: '#475569', fontWeight: 500 }}>
                        {item.registeredCount > 0 ? `${item.registeredCount} / ` : ''}{item.capacity} seats
                      </span>
                    </td>
                    <td><span className={`badge ${statusClass[item.status] || 'badge-slate'}`}>{item.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/events/${item.id}`} className="icon-action" title="View"><Eye size={16} /></Link>
                        <Link to={`/events/${item.id}/edit`} className="icon-action" title="Edit"><Edit3 size={16} /></Link>
                        <button className="icon-action danger" onClick={() => remove(item.id)} title="Delete"><Trash2 size={16} /></button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Pagination Controls */}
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
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.borderColor = '#cbd5e1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== 1) {
                    e.target.style.background = 'white';
                    e.target.style.borderColor = '#e2e8f0';
                  }
                }}
              >
                <ChevronLeft size={16} /> Previous
              </button>

              {/* Page Numbers */}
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
                      transition: 'all 0.2s ease',
                    }}
                    onMouseEnter={(e) => {
                      if (currentPage !== pageNum) {
                        e.target.style.background = '#f1f5f9';
                        e.target.style.borderColor = '#cbd5e1';
                      }
                    }}
                    onMouseLeave={(e) => {
                      if (currentPage !== pageNum) {
                        e.target.style.background = 'white';
                        e.target.style.borderColor = '#e2e8f0';
                      }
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
                  transition: 'all 0.2s ease',
                }}
                onMouseEnter={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = '#f1f5f9';
                    e.target.style.borderColor = '#cbd5e1';
                  }
                }}
                onMouseLeave={(e) => {
                  if (currentPage !== totalPages) {
                    e.target.style.background = 'white';
                    e.target.style.borderColor = '#e2e8f0';
                  }
                }}
              >
                Next <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  </div>;
}
