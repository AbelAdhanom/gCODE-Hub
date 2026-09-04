import { useEffect, useMemo, useState } from 'react';
import { Edit3, Eye, FileText, Plus, RefreshCw, Search, Trash2, Image as ImageIcon } from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { newsApi } from '../../services/newsApi';

const unwrap = (response) => Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.data?.data) ? response.data.data : response?.data && typeof response.data === 'object' ? [response.data] : [];
const normalize = (item) => ({ id: item.id ?? item._id, title: item.title ?? '', summary: item.excerpt ?? item.description ?? '', author: item.authorName ?? item.author?.name ?? item.author ?? '', publishedAt: item.publishedAt ?? item.date ?? item.createdAt ?? '', status: item.isPublished ? 'published' : 'draft', image: item.coverImageUrl ?? item.image ?? item.imageUrl ?? '' });
const statusClass = { published: 'badge-green', draft: 'badge-slate', archived: 'badge-amber' };

export default function NewsManagementPage() {
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = async () => {
    try {
      setLoading(true);
      setError('');
      setItems(unwrap(await newsApi.getAll()).map(normalize));
    } catch (e) {
      setError(e.message || 'Unable to load news.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, []);

  const filtered = useMemo(() => items.filter((item) => {
    const q = search.toLowerCase().trim();
    return (!q || `${item.title} ${item.author}`.toLowerCase().includes(q)) &&
      (status === 'all' || item.status === status);
  }), [items, search, status]);

  const remove = async (id) => {
    if (!window.confirm('Delete this news article? This action cannot be undone.')) return;
    try {
      await newsApi.delete(id);
      setItems((v) => v.filter((x) => x.id !== id));
    } catch (e) {
      setError(e.message || 'Unable to delete the article.');
    }
  };

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader
          badge={{ label: 'CONTENT MANAGEMENT', className: 'badge-orange' }}
          title="News Management"
          subtitle="Create, edit, publish, and organize news articles for the public website."
        >
          <Link to="/news/create" className="btn btn-primary">
            <Plus size={17} /> Add News
          </Link>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin-icon' : ''} /> Refresh
          </button>
        </PageHeader>

        {error && <div className="admin-alert admin-alert--error">{error}</div>}

        <section className="content-toolbar">
          <div className="admin-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search headlines or authors…"
            />
          </div>
          <select className="select" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="all">All statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="archived">Archived</option>
          </select>
          <span className="toolbar-count">
            {loading ? 'Loading…' : `${filtered.length} article${filtered.length === 1 ? '' : 's'}`}
          </span>
        </section>

        {loading ? (
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>Loading news…</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty-state">
            <FileText size={34} />
            <h3>No news found</h3>
            <p>{search || status !== 'all' ? 'Try changing your filters.' : 'Create your first article to get started.'}</p>
            <Link to="/news/create" className="btn btn-primary">
              <Plus size={16} /> Create Article
            </Link>
          </div>
        ) : (
          <div className="admin-content-table-wrap">
            <table className="admin-content-table">
              <thead>
                <tr>
                  <th>Image</th>
                  <th>Article</th>
                  <th>Published</th>
                  <th>Author</th>
                  <th>Status</th>
                  <th className="actions-col">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((item) => (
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
                        <div className="content-icon"><FileText size={18} /></div>
                        <div>
                          <strong>{item.title || 'Untitled article'}</strong>
                          <span>{item.summary || 'No summary'}</span>
                        </div>
                      </div>
                    </td>
                    <td>{item.publishedAt ? new Date(item.publishedAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' }) : '—'}</td>
                    <td>{item.author || '—'}</td>
                    <td><span className={`badge ${statusClass[item.status] || 'badge-slate'}`}>{item.status}</span></td>
                    <td>
                      <div className="row-actions">
                        <Link to={`/news/${item.id}`} className="icon-action" title="View">
                          <Eye size={16} />
                        </Link>
                        <Link to={`/news/${item.id}/edit`} className="icon-action" title="Edit">
                          <Edit3 size={16} />
                        </Link>
                        <button className="icon-action danger" onClick={() => remove(item.id)} title="Delete">
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}