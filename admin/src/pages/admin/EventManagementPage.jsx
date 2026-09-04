import { useEffect, useMemo, useState } from 'react';
import { CalendarDays, Edit3, Eye, Plus, RefreshCw, Search, Trash2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { eventsApi } from '../../services/eventsApi';

const unwrap = (response) => {
  if (Array.isArray(response)) return response;
  if (Array.isArray(response?.data)) return response.data;
  if (Array.isArray(response?.data?.data)) return response.data.data;
  if (response?.data && typeof response.data === 'object') return [response.data];
  return [];
};

const normalize = (item) => ({
  id: item.id ?? item._id,
  title: item.title ?? item.name ?? '',
  description: item.description ?? item.summary ?? '',
  date: item.startsAt ?? item.date ?? item.startDate ?? '',
  endDate: item.endsAt ?? item.endDate ?? '',
  location: item.location ?? item.venue ?? '',
  status: item.isPublished ? 'published' : (item.status === 'cancelled' ? 'cancelled' : 'draft'),
  image: item.image ?? item.imageUrl ?? '',
});

const statusClass = { published: 'badge-green', draft: 'badge-slate', cancelled: 'badge-red' };

export default function EventManagementPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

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

      <section className="content-toolbar">
        <div className="admin-search"><Search size={17} /><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search events or locations…" /></div>
        <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
          <option value="all">All statuses</option><option value="published">Published</option><option value="draft">Draft</option><option value="cancelled">Cancelled</option>
        </select>
        <span className="toolbar-count">{loading ? 'Loading…' : `${filtered.length} event${filtered.length === 1 ? '' : 's'}`}</span>
      </section>

      {loading ? <div className="admin-empty-state"><div className="spinner" /><p>Loading events…</p></div> : filtered.length === 0 ? <div className="admin-empty-state"><CalendarDays size={34} /><h3>No events found</h3><p>{search || status !== 'all' ? 'Try changing your filters.' : 'Create your first event to get started.'}</p><Link to="/events/create" className="btn btn-primary"><Plus size={16} /> Create Event</Link></div> :
        <div className="admin-content-table-wrap"><table className="admin-content-table"><thead><tr><th>Image</th><th>Event</th><th>Date</th><th>Location</th><th>Status</th><th className="actions-col">Actions</th></tr></thead><tbody>
          {filtered.map((item) => <tr key={item.id}>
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
            <td><div className="content-primary"><div className="content-icon"><CalendarDays size={18} /></div><div><strong>{item.title || 'Untitled event'}</strong><span>{item.description || 'No description'}</span></div></div></td>
            <td>{item.date ? new Date(item.date).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td>
            <td>{item.location || '—'}</td>
            <td><span className={`badge ${statusClass[item.status] || 'badge-slate'}`}>{item.status}</span></td>
            <td><div className="row-actions"><Link to={`/events/${item.id}`} className="icon-action" title="View"><Eye size={16} /></Link><Link to={`/events/${item.id}/edit`} className="icon-action" title="Edit"><Edit3 size={16} /></Link><button className="icon-action danger" onClick={() => remove(item.id)} title="Delete"><Trash2 size={16} /></button></div></td>
          </tr>)}
        </tbody></table></div>}
    </div>
  </div>;
}
