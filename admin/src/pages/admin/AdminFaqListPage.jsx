import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  MessageSquare, Plus, Edit2, Trash2, Eye, EyeOff, Search,
  Filter, RotateCcw, CheckCircle2, ChevronDown, ChevronUp,
  Folder, CheckSquare, Square, MinusSquare, Layers
} from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import BulkActionBar from '../../components/common/BulkActionBar';
import { faqsApi } from '../../services/faqsApi';
import { formatDate } from '../../utils';

/* ─── Stat Card Component ─────────────────────────────────────────────── */
function StatCard({ icon, label, value, color = '#f27c22' }) {
  return (
    <div style={{
      background: '#ffffff',
      border: '1px solid #e2e8f0',
      borderRadius: '12px',
      padding: '16px 20px',
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      boxShadow: '0 2px 8px rgba(3, 3, 89, 0.04)',
      flex: 1,
      minWidth: '200px',
    }}>
      <div style={{
        width: 44,
        height: 44,
        borderRadius: 10,
        background: `${color}15`,
        color,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: '1.45rem', fontWeight: 800, color: 'var(--brand-primary, #030359)', lineHeight: 1.1 }}>
          {value}
        </div>
        <div style={{ fontSize: '0.8rem', color: '#64748b', fontWeight: 500, marginTop: 3 }}>
          {label}
        </div>
      </div>
    </div>
  );
}

export default function AdminFaqListPage() {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('order_asc');
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [currentPage, setCurrentPage] = useState(1);

  // Expanded answers for quick inline inspection
  const [expandedId, setExpandedId] = useState(null);

  // Selection & Bulk Actions
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkLoading, setBulkLoading] = useState(false);

  const loadFaqs = async () => {
    try {
      setLoading(true);
      const data = await faqsApi.getAll();
      setFaqs(Array.isArray(data) ? data : data?.data ?? []);
    } catch (err) {
      console.error('Failed to load FAQs:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadFaqs();
  }, []);

  // Compute unique categories
  const categories = useMemo(() => {
    const set = new Set();
    faqs.forEach(f => {
      if (f.category && f.category.trim()) {
        set.add(f.category.trim());
      }
    });
    return Array.from(set).sort();
  }, [faqs]);

  // Filtered & Sorted FAQs
  const filtered = useMemo(() => {
    let result = faqs.filter(faq => {
      const q = search.toLowerCase().trim();
      const matchSearch = !q ||
        faq.question?.toLowerCase().includes(q) ||
        faq.answer?.toLowerCase().includes(q) ||
        faq.category?.toLowerCase().includes(q);

      const matchCategory = categoryFilter === 'all' || (faq.category || '').toLowerCase() === categoryFilter.toLowerCase();

      const matchStatus = statusFilter === 'all' ||
        (statusFilter === 'published' && faq.isPublished) ||
        (statusFilter === 'hidden' && !faq.isPublished);

      return matchSearch && matchCategory && matchStatus;
    });

    // Sort result
    result.sort((a, b) => {
      if (sortBy === 'order_asc') return (a.order ?? 0) - (b.order ?? 0);
      if (sortBy === 'order_desc') return (b.order ?? 0) - (a.order ?? 0);
      if (sortBy === 'question_asc') return (a.question || '').localeCompare(b.question || '');
      if (sortBy === 'question_desc') return (b.question || '').localeCompare(a.question || '');
      if (sortBy === 'updated_desc') return new Date(b.updatedAt || 0) - new Date(a.updatedAt || 0);
      if (sortBy === 'updated_asc') return new Date(a.updatedAt || 0) - new Date(b.updatedAt || 0);
      return 0;
    });

    return result;
  }, [faqs, search, categoryFilter, statusFilter, sortBy]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [search, categoryFilter, statusFilter, sortBy, itemsPerPage]);

  const effectiveItemsPerPage = itemsPerPage === 'all' ? (filtered.length || 1) : Number(itemsPerPage);
  const totalPages = Math.ceil(filtered.length / effectiveItemsPerPage) || 1;
  const paginatedFaqs = filtered.slice(
    (currentPage - 1) * effectiveItemsPerPage,
    currentPage * effectiveItemsPerPage
  );

  // Selection handlers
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
      paginatedFaqs.forEach(f => next.add(f.id));
      setSelectedIds(next);
    } else {
      const next = new Set(selectedIds);
      paginatedFaqs.forEach(f => next.delete(f.id));
      setSelectedIds(next);
    }
  };

  const isAllVisibleSelected = paginatedFaqs.length > 0 && paginatedFaqs.every(f => selectedIds.has(f.id));
  const isSomeVisibleSelected = paginatedFaqs.some(f => selectedIds.has(f.id)) && !isAllVisibleSelected;

  // Bulk operations
  const handleBulkPublish = async (isPublished) => {
    if (selectedIds.size === 0) return;
    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => faqsApi.update(id, { isPublished })));
      setFaqs(prev => prev.map(f => selectedIds.has(f.id) ? { ...f, isPublished } : f));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to update selected FAQs: ' + err.message);
      await loadFaqs();
    } finally {
      setBulkLoading(false);
    }
  };

  const handleBulkDelete = async () => {
    const count = selectedIds.size;
    if (count === 0) return;
    const confirmed = window.confirm(`Are you sure you want to delete ${count} selected FAQ${count === 1 ? '' : 's'}? This action cannot be undone.`);
    if (!confirmed) return;

    setBulkLoading(true);
    try {
      const ids = Array.from(selectedIds);
      await Promise.all(ids.map(id => faqsApi.delete(id)));
      setFaqs(prev => prev.filter(f => !selectedIds.has(f.id)));
      setSelectedIds(new Set());
    } catch (err) {
      alert('Failed to delete selected FAQs: ' + err.message);
      await loadFaqs();
    } finally {
      setBulkLoading(false);
    }
  };

  const handleDelete = async (id, question) => {
    if (!window.confirm(`Are you sure you want to delete "${question || 'this FAQ'}"?`)) return;
    try {
      await faqsApi.delete(id);
      setFaqs(faqs.filter(f => f.id !== id));
      setSelectedIds(prev => {
        const next = new Set(prev);
        next.delete(id);
        return next;
      });
    } catch (err) {
      alert('Failed to delete FAQ: ' + err.message);
    }
  };

  const togglePublish = async (faq) => {
    try {
      const updated = await faqsApi.update(faq.id, { isPublished: !faq.isPublished });
      setFaqs(faqs.map(f => f.id === faq.id ? { ...f, isPublished: !faq.isPublished } : f));
    } catch (err) {
      alert('Failed to update publish status');
    }
  };

  const hasActiveFilters = Boolean(search || categoryFilter !== 'all' || statusFilter !== 'all' || sortBy !== 'order_asc');

  const handleResetFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
    setSortBy('order_asc');
    setCurrentPage(1);
  };

  // Stats calculation
  const stats = useMemo(() => {
    const total = faqs.length;
    const published = faqs.filter(f => f.isPublished).length;
    const hidden = total - published;
    const totalCategories = categories.length;
    return { total, published, hidden, totalCategories };
  }, [faqs, categories]);

  return (
    <div style={{ paddingTop: 32, paddingBottom: 60 }}>
      <div className="page-container">
        {/* Header */}
        <PageHeader
          badge={{ label: 'COMMUNITY', className: 'badge-orange', icon: <MessageSquare size={14} /> }}
          title={t('admin.faq.title', 'FAQ Management')}
          subtitle={t('admin.faq.subtitle', 'Manage Frequently Asked Questions, categories, visibility, and sorting.')}
        >
          <Link to="/faqs/create" className="btn btn-primary btn-sm">
            <Plus size={14} /> {t('admin.faq.addQuestion', 'Add New FAQ')}
          </Link>
        </PageHeader>

        {/* Stats Row */}
        <div style={{
          display: 'flex',
          gap: 16,
          flexWrap: 'wrap',
          marginBottom: 24
        }}>
          <StatCard
            icon={<Layers size={22} />}
            label="Total FAQs"
            value={stats.total}
            color="#f27c22"
          />
          <StatCard
            icon={<CheckCircle2 size={22} />}
            label="Published"
            value={stats.published}
            color="#10b981"
          />
          <StatCard
            icon={<EyeOff size={22} />}
            label="Hidden"
            value={stats.hidden}
            color="#64748b"
          />
          <StatCard
            icon={<Folder size={22} />}
            label="Categories"
            value={stats.totalCategories}
            color="#7c3aed"
          />
        </div>

        {/* ── Filter Mechanism ────────────────────────────────────────── */}
        <div style={{
          background: '#f8fafc',
          border: '1px solid #e2e8f0',
          borderRadius: 12,
          padding: '16px 18px',
          marginBottom: 20,
          display: 'flex',
          flexDirection: 'column',
          gap: 12
        }}>
          <div style={{
            display: 'flex',
            flexWrap: 'wrap',
            gap: 12,
            alignItems: 'center'
          }}>
            {/* Search Input */}
            <div style={{ position: 'relative', flex: '1 1 240px', minWidth: 200 }}>
              <Search size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', pointerEvents: 'none' }} />
              <input
                type="text"
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search FAQs by question, answer, category..."
                style={{
                  width: '100%',
                  padding: '9px 12px 9px 36px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  outline: 'none',
                  background: '#ffffff',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            {/* Category Filter */}
            <div style={{ minWidth: 150 }}>
              <select
                value={categoryFilter}
                onChange={e => setCategoryFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="all">All Categories ({faqs.length})</option>
                {categories.map(cat => {
                  const count = faqs.filter(f => (f.category || '').toLowerCase() === cat.toLowerCase()).length;
                  return (
                    <option key={cat} value={cat}>
                      {cat} ({count})
                    </option>
                  );
                })}
              </select>
            </div>

            {/* Status Filter */}
            <div style={{ minWidth: 140 }}>
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="all">All Statuses</option>
                <option value="published">Published ({stats.published})</option>
                <option value="hidden">Hidden ({stats.hidden})</option>
              </select>
            </div>

            {/* Sort Order */}
            <div style={{ minWidth: 150 }}>
              <select
                value={sortBy}
                onChange={e => setSortBy(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value="order_asc">Display Order (Asc)</option>
                <option value="order_desc">Display Order (Desc)</option>
                <option value="question_asc">Question (A–Z)</option>
                <option value="question_desc">Question (Z–A)</option>
                <option value="updated_desc">Recently Updated</option>
                <option value="updated_asc">Oldest Updated</option>
              </select>
            </div>

            {/* Per page */}
            <div style={{ minWidth: 100 }}>
              <select
                value={itemsPerPage}
                onChange={e => setItemsPerPage(e.target.value)}
                style={{
                  width: '100%',
                  padding: '9px 12px',
                  borderRadius: 8,
                  border: '1px solid #e2e8f0',
                  fontSize: '0.88rem',
                  background: '#ffffff',
                  color: '#334155',
                  cursor: 'pointer',
                  outline: 'none'
                }}
              >
                <option value={5}>5 / page</option>
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
                <option value="all">Show All</option>
              </select>
            </div>

            {/* Clear Filters Button */}
            {hasActiveFilters && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="btn btn-ghost btn-sm"
                style={{ color: '#f27c22', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                title="Reset all search & filter criteria"
              >
                <RotateCcw size={13} /> Clear filters
              </button>
            )}
          </div>

          {/* Filter summary status line */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: '0.82rem', color: '#64748b', paddingTop: 4 }}>
            <span>
              Showing <strong>{filtered.length}</strong> of <strong>{faqs.length}</strong> FAQs
              {hasActiveFilters && ' (filtered)'}
            </span>
            {selectedIds.size > 0 && (
              <span style={{ color: '#f27c22', fontWeight: 600 }}>
                {selectedIds.size} selected
              </span>
            )}
          </div>
        </div>

        {/* ── Table & Content ─────────────────────────────────────────── */}
        {loading ? (
          <div style={{
            background: '#ffffff',
            borderRadius: 12,
            border: '1px solid #e2e8f0',
            padding: 60,
            textAlign: 'center',
            color: '#94a3b8'
          }}>
            <div style={{ animation: 'spin 1s linear infinite', display: 'inline-block', marginBottom: 10 }}>⏳</div>
            <div>Loading FAQs...</div>
          </div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap" style={{ borderRadius: 12, overflow: 'hidden', border: '1px solid #e2e8f0', background: '#ffffff', boxShadow: '0 2px 8px rgba(3, 3, 89, 0.04)' }}>
            <table className="admin-course-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th style={{ width: 44, textAlign: 'center', padding: '14px 12px' }}>
                    <input
                      type="checkbox"
                      checked={isAllVisibleSelected}
                      ref={el => { if (el) el.indeterminate = isSomeVisibleSelected; }}
                      onChange={handleSelectAllVisible}
                      style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#f27c22' }}
                      title="Select all visible FAQs"
                    />
                  </th>
                  <th>{t('admin.faq.question', 'Question')}</th>
                  <th>{t('admin.faq.category', 'Category')}</th>
                  <th>{t('admin.dashboard.status', 'Status')}</th>
                  <th style={{ width: 80, textAlign: 'center' }}>{t('admin.faq.order', 'Order')}</th>
                  <th>{t('admin.dashboard.updated', 'Updated')}</th>
                  <th style={{ textAlign: 'right' }}>{t('admin.dashboard.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFaqs.map(faq => {
                  const isSelected = selectedIds.has(faq.id);
                  const isExpanded = expandedId === faq.id;
                  return (
                    <tr
                      key={faq.id}
                      style={{
                        background: isSelected ? 'rgba(242, 124, 34, 0.04)' : undefined,
                        borderBottom: '1px solid #f1f5f9',
                        transition: 'background 0.15s ease'
                      }}
                    >
                      <td style={{ textAlign: 'center', padding: '14px 12px' }}>
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => handleToggleSelect(faq.id)}
                          style={{ cursor: 'pointer', width: 16, height: 16, accentColor: '#f27c22' }}
                        />
                      </td>
                      <td style={{ maxWidth: 440 }}>
                        <div style={{ fontWeight: 600, color: 'var(--brand-primary, #030359)', fontSize: '0.94rem', lineHeight: 1.4 }}>
                          {faq.question}
                        </div>
                        {faq.answer && (
                          <div style={{ marginTop: 4 }}>
                            {isExpanded ? (
                              <div style={{
                                fontSize: '0.85rem',
                                color: '#475569',
                                background: '#f8fafc',
                                padding: '10px 14px',
                                borderRadius: 8,
                                border: '1px solid #e2e8f0',
                                marginTop: 6,
                                lineHeight: 1.6
                              }}>
                                {faq.answer}
                              </div>
                            ) : (
                              <div style={{ fontSize: '0.82rem', color: '#64748b', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: 420 }}>
                                {faq.answer}
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={() => setExpandedId(isExpanded ? null : faq.id)}
                              style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                fontSize: '0.74rem',
                                color: '#f27c22',
                                fontWeight: 600,
                                cursor: 'pointer',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: 2,
                                marginTop: 2
                              }}
                            >
                              {isExpanded ? <>Collapse answer <ChevronUp size={12} /></> : <>Preview answer <ChevronDown size={12} /></>}
                            </button>
                          </div>
                        )}
                      </td>
                      <td>
                        <span style={{
                          display: 'inline-block',
                          padding: '3px 10px',
                          background: '#eff6ff',
                          color: '#2563eb',
                          borderRadius: 99,
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          border: '1px solid #dbeafe'
                        }}>
                          {faq.category || 'General'}
                        </span>
                      </td>
                      <td>
                        <button
                          type="button"
                          onClick={() => togglePublish(faq)}
                          className={`badge ${faq.isPublished ? 'badge-green' : 'badge-slate'}`}
                          style={{
                            cursor: 'pointer',
                            border: 'none',
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: 5,
                            transition: 'all 0.15s ease'
                          }}
                          title={`Click to ${faq.isPublished ? 'hide' : 'publish'}`}
                        >
                          {faq.isPublished ? <><Eye size={12} /> Published</> : <><EyeOff size={12} /> Hidden</>}
                        </button>
                      </td>
                      <td style={{ textAlign: 'center', color: '#64748b', fontWeight: 600, fontSize: '0.85rem' }}>
                        <span style={{
                          padding: '2px 8px',
                          background: '#f1f5f9',
                          borderRadius: 6,
                          fontSize: '0.8rem',
                          color: '#475569'
                        }}>
                          #{faq.order ?? 0}
                        </span>
                      </td>
                      <td style={{ color: '#64748b', fontSize: '0.82rem', whiteSpace: 'nowrap' }}>
                        {formatDate(faq.updatedAt || faq.createdAt)}
                      </td>
                      <td style={{ textAlign: 'right', whiteSpace: 'nowrap' }}>
                        <div style={{ display: 'flex', gap: 6, justifyContent: 'flex-end' }}>
                          <Link to={`/faqs/${faq.id}/edit`} className="btn btn-ghost btn-sm" title="Edit FAQ">
                            <Edit2 size={14} />
                          </Link>
                          <button
                            type="button"
                            className="btn btn-ghost btn-sm"
                            style={{ color: '#dc2626' }}
                            onClick={() => handleDelete(faq.id, faq.question)}
                            title="Delete FAQ"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ padding: 48, textAlign: 'center', background: '#ffffff', borderRadius: 12 }}>
            <MessageSquare size={36} color="#94a3b8" style={{ marginBottom: 12 }} />
            <h3 style={{ fontSize: '1.1rem', color: '#1e293b', marginBottom: 6 }}>No FAQs match your search</h3>
            <p style={{ color: '#64748b', fontSize: '0.88rem', marginBottom: 16 }}>
              Try adjusting your search criteria or reset your filters.
            </p>
            {hasActiveFilters ? (
              <button className="btn btn-secondary btn-sm" onClick={handleResetFilters}>
                <RotateCcw size={13} /> Reset Filters
              </button>
            ) : (
              <Link to="/faqs/create" className="btn btn-primary btn-sm">
                <Plus size={14} /> Add First FAQ
              </Link>
            )}
          </div>
        )}

        {/* ── Pagination ─────────────────────────────────────────────── */}
        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 16, marginTop: 24, padding: '0 4px' }}>
            <div style={{ fontSize: '0.84rem', color: '#64748b' }}>
              Showing {((currentPage - 1) * effectiveItemsPerPage) + 1} to {Math.min(currentPage * effectiveItemsPerPage, filtered.length)} of {filtered.length} entries
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                className="btn btn-secondary btn-sm"
                disabled={currentPage === 1}
                onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              >
                Previous
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1)
                .filter(p => p === 1 || p === totalPages || Math.abs(p - currentPage) <= 1)
                .map((page, idx, arr) => {
                  const prevPage = arr[idx - 1];
                  const hasGap = prevPage && page - prevPage > 1;
                  return (
                    <span key={page} style={{ display: 'inline-flex', alignItems: 'center' }}>
                      {hasGap && <span style={{ padding: '0 4px', color: '#94a3b8' }}>…</span>}
                      <button
                        type="button"
                        onClick={() => setCurrentPage(page)}
                        className={`btn btn-sm ${currentPage === page ? 'btn-primary' : 'btn-ghost'}`}
                        style={{ minWidth: 32, padding: '4px 10px', height: 32 }}
                      >
                        {page}
                      </button>
                    </span>
                  );
                })}
              <button
                className="btn btn-secondary btn-sm"
                disabled={currentPage === totalPages}
                onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              >
                Next
              </button>
            </div>
          </div>
        )}

        {/* ── Bulk Actions Floating Bar ──────────────────────────────── */}
        <BulkActionBar
          selectedCount={selectedIds.size}
          singularLabel="FAQ"
          pluralLabel="FAQs"
          onClear={() => setSelectedIds(new Set())}
          loading={bulkLoading}
        >
          <button
            type="button"
            className="bulk-action-btn"
            onClick={() => handleBulkPublish(true)}
            disabled={bulkLoading}
            title="Publish all selected FAQs"
          >
            <Eye size={14} /> Publish Selected
          </button>
          <button
            type="button"
            className="bulk-action-btn"
            onClick={() => handleBulkPublish(false)}
            disabled={bulkLoading}
            title="Hide all selected FAQs"
          >
            <EyeOff size={14} /> Hide Selected
          </button>
          <button
            type="button"
            className="bulk-action-btn bulk-action-btn--danger"
            onClick={handleBulkDelete}
            disabled={bulkLoading}
            title="Permanently delete selected FAQs"
          >
            <Trash2 size={14} /> Delete Selected
          </button>
        </BulkActionBar>
      </div>
    </div>
  );
}
