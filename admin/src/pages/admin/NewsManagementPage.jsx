import { useEffect, useMemo, useState } from 'react';
import {
  Edit3, Eye, FileText, Plus, RefreshCw, Search, Trash2,
  Image as ImageIcon, ChevronLeft, ChevronRight, CheckCircle, Clock, Download
} from 'lucide-react';
import { Link } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import BulkActionBar from '../../components/common/BulkActionBar';
import { newsApi } from '../../services/newsApi';
import { useTranslation } from 'react-i18next';

const ITEMS_PER_PAGE = 3;

const unwrap = (response) => Array.isArray(response) ? response : Array.isArray(response?.data) ? response.data : Array.isArray(response?.data?.data) ? response.data.data : response?.data && typeof response.data === 'object' ? [response.data] : [];
const normalize = (item) => ({ id: item.id ?? item._id, title: item.title ?? '', summary: item.excerpt ?? item.description ?? '', author: item.authorName ?? item.author?.name ?? item.author ?? '', publishedAt: item.publishedAt ?? item.date ?? item.createdAt ?? '', status: item.isPublished ? 'published' : 'draft', image: item.coverImageUrl ?? item.image ?? item.imageUrl ?? '' });
const statusClass = { published: 'badge-green', draft: 'badge-slate', archived: 'badge-amber' };

export default function NewsManagementPage() {
  const { t } = useTranslation();
  const [items, setItems] = useState([]);
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkActionLoading, setBulkActionLoading] = useState(false);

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
    if (!window.confirm('Delete this news article? This action cannot be undone.')) return;
    try {
      await newsApi.delete(id);
      setItems((v) => v.filter((x) => x.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (e) {
      setError(e.message || 'Unable to delete the article.');
    }
  };

  const handleToggleSelect = (id) => {
    setSelectedIds(prev => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const handleSelectAllVisible = (e) => {
    if (e.target.checked) {
      const next = new Set(selectedIds);
      paginatedItems.forEach(item => next.add(item.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedItems.forEach(item => next.delete(item.id));
      setSelectedIds(next);
    }
  };

  const handleSelectAllMatching = () => {
    const next = new Set(selectedIds);
    filtered.forEach(item => next.add(item.id));
    setSelectedIds(next);
  };

  const handleBulkPublish = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => newsApi.update(id, { isPublished: true })));
      setItems(prev =>
        prev.map(item => selectedIds.has(item.id) ? { ...item, status: 'published' } : item)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error publishing selected articles: ' + (err.message || 'Unknown error'));
      await load();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkDraft = async () => {
    const count = selectedIds.size;
    if (count === 0) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => newsApi.update(id, { isPublished: false })));
      setItems(prev =>
        prev.map(item => selectedIds.has(item.id) ? { ...item, status: 'draft' } : item)
      );
      setSelectedIds(new Set());
    } catch (err) {
      alert('Error setting selected articles to draft: ' + (err.message || 'Unknown error'));
      await load();
    } finally {
      setBulkActionLoading(false);
    }
  };

  const handleBulkExport = () => {
    const itemsToExport = items.filter(i => selectedIds.has(i.id));
    if (itemsToExport.length === 0) return;
    const header = ['Title', 'Author', 'Published Date', 'Status', 'Summary'];
    const csv = [
      header.join(','),
      ...itemsToExport.map(i => [
        `"${(i.title || '').replace(/"/g, '""')}"`,
        `"${(i.author || '').replace(/"/g, '""')}"`,
        `"${(i.publishedAt || '').replace(/"/g, '""')}"`,
        `"${(i.status || '').replace(/"/g, '""')}"`,
        `"${(i.summary || '').replace(/"/g, '""')}"`,
      ].join(',')),
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `news-selected-${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(
      `Are you sure you want to delete ${count} selected news ${count === 1 ? 'article' : 'articles'}? This action cannot be undone.`
    );
    if (!confirmed) return;

    setBulkActionLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => newsApi.delete(id)));
      setItems(prev => prev.filter(i => !selectedIds.has(i.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to delete selected articles: ' + (err.message || 'Unknown error'));
      await load();
    } finally {
      setBulkActionLoading(false);
    }
  };

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader
          badge={{ label: t('admin.news.management', 'CONTENT MANAGEMENT'), className: 'badge-orange' }}
          title={t('admin.news.title', 'News Management')}
          subtitle={t('admin.news.subtitle', 'Create, edit, publish, and organize news articles for the public website.')}
        >
          <Link to="/news/create" className="btn btn-primary">
            <Plus size={17} /> {t('admin.news.create', 'Add News')}
          </Link>
          <button className="btn btn-ghost" onClick={load} disabled={loading}>
            <RefreshCw size={16} className={loading ? 'spin-icon' : ''} /> {t('admin.internships.refresh', 'Refresh')}
          </button>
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
          <div className="admin-search">
            <Search size={17} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={t('admin.news.searchPlaceholder', 'Search headlines or authors…')}
              style={{ minWidth: 200, maxWidth: 280 }}
            />
          </div>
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
            <option value="all">{t('admin.events.filters.allStatus', 'All statuses')}</option>
            <option value="published">{t('admin.internships.filters.published', 'Published')}</option>
            <option value="draft">{t('admin.internships.filters.draft', 'Draft')}</option>
            <option value="archived">{t('admin.events.filters.archived', 'Archived')}</option>
          </select>
          <span className="toolbar-count">
            {loading ? t('admin.events.loading', 'Loading…') : t('admin.events.showing', { count: filtered.length, total: filtered.length, defaultValue: `${filtered.length} article${filtered.length === 1 ? '' : 's'}` })}{totalPages > 1 && <span style={{ marginLeft: 12 }}>• {t('admin.events.page', { current: currentPage, total: totalPages, defaultValue: `Page ${currentPage} of ${totalPages}` })}</span>}
          </span>
        </section>

        {/* Selection notification banner for paginated lists */}
        {selectedIds.size > 0 && (
          <div style={{
            backgroundColor: '#fff7ed',
            border: '1px solid #fed7aa',
            color: '#9a3412',
            padding: '8px 16px',
            borderRadius: 8,
            marginBottom: 16,
            fontSize: '0.875rem',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 8,
          }}>
            <span>
              {selectedIds.size >= filtered.length ? (
                <>All <strong>{filtered.length}</strong> matching articles are selected.</>
              ) : (
                <>All <strong>{paginatedItems.length}</strong> articles on this page are selected.</>
              )}
            </span>
            {selectedIds.size < filtered.length ? (
              <button
                type="button"
                onClick={handleSelectAllMatching}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ea580c',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Select all {filtered.length} matching articles
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setSelectedIds(new Set())}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#ea580c',
                  fontWeight: 700,
                  cursor: 'pointer',
                  textDecoration: 'underline',
                  padding: 0,
                }}
              >
                Clear selection
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>{t('admin.events.loading', 'Loading news…')}</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="admin-empty-state">
            <FileText size={34} />
            <h3>{t('admin.events.noItems', 'No news found')}</h3>
            <p>{search || status !== 'all' ? t('admin.events.clearFilters', 'Try changing your filters.') : t('admin.events.createFirst', 'Create your first article to get started.')}</p>
            <Link to="/news/create" className="btn btn-primary">
              <Plus size={16} /> {t('admin.news.create', 'Create Article')}
            </Link>
          </div>
        ) : (
          <>
            <div className="admin-content-table-wrap">
              <table className="admin-content-table">
                <thead>
                  <tr>
                    <th style={{ width: 42, textAlign: 'center' }}>
                      <input
                        type="checkbox"
                        checked={paginatedItems.length > 0 && paginatedItems.every(i => selectedIds.has(i.id))}
                        onChange={handleSelectAllVisible}
                        aria-label="Select all on this page"
                        style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                      />
                    </th>
                    <th>{t('admin.news.table.image', 'Image')}</th>
                    <th>{t('admin.news.table.article', 'Article')}</th>
                    <th>{t('admin.news.table.published', 'Published')}</th>
                    <th>{t('admin.news.table.author', 'Author')}</th>
                    <th>{t('admin.news.table.status', 'Status')}</th>
                    <th className="actions-col">{t('admin.news.table.actions', 'Actions')}</th>
                  </tr>
                </thead>
                <tbody>
                  {paginatedItems.map((item) => {
                    const isSelected = selectedIds.has(item.id);
                    return (
                    <tr
                      key={item.id}
                      style={{
                        background: isSelected ? 'rgba(255, 138, 0, 0.06)' : undefined,
                        transition: 'background 0.15s ease',
                      }}
                    >
                      <td style={{ textAlign: 'center' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(item.id)}
                          aria-label={`Select ${item.title}`}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#ff8a00' }}
                        />
                      </td>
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
                    );
                  })}
                </tbody>
              </table>
            </div>

            {/* News Floating Bulk Action Bar */}
            <BulkActionBar
              selectedCount={selectedIds.size}
              singularLabel="article"
              pluralLabel="articles"
              onClear={() => setSelectedIds(new Set())}
              loading={bulkActionLoading}
            >
              <button
                type="button"
                className="bulk-btn bulk-btn--success"
                onClick={handleBulkPublish}
                disabled={bulkActionLoading}
                title="Publish selected articles"
              >
                <CheckCircle size={14} /> Publish
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkDraft}
                disabled={bulkActionLoading}
                title="Move selected to Draft"
              >
                <Clock size={14} /> Draft
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--secondary"
                onClick={handleBulkExport}
                disabled={bulkActionLoading}
                title="Export selected articles to CSV"
              >
                <Download size={14} /> Export CSV
              </button>
              <button
                type="button"
                className="bulk-btn bulk-btn--danger"
                onClick={handleBulkDelete}
                disabled={bulkActionLoading}
                title="Delete selected articles"
              >
                <Trash2 size={14} /> {bulkActionLoading ? 'Deleting…' : 'Delete Selected'}
              </button>
            </BulkActionBar>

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
    </div>
  );
}
