import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { MessageSquare, Plus, Edit2, Trash2, Eye, EyeOff } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import SearchBar from '../../components/common/SearchBar';
import { faqsApi } from '../../services/faqsApi';
import { formatDate } from '../../utils';

export default function AdminFaqListPage() {
  const { t } = useTranslation();
  const [faqs, setFaqs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 3;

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

  const filtered = useMemo(() => {
    return faqs.filter(faq => {
      const q = search.toLowerCase();
      return !search || faq.question.toLowerCase().includes(q) || faq.category?.toLowerCase().includes(q);
    });
  }, [faqs, search]);

  useEffect(() => {
    setCurrentPage(1);
  }, [search]);

  const totalPages = Math.ceil(filtered.length / itemsPerPage);
  const paginatedFaqs = filtered.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this FAQ?')) return;
    try {
      await faqsApi.delete(id);
      setFaqs(faqs.filter(f => f.id !== id));
    } catch (err) {
      alert('Failed to delete FAQ: ' + err.message);
    }
  };

  const togglePublish = async (faq) => {
    try {
      const updated = await faqsApi.update(faq.id, { isPublished: !faq.isPublished });
      setFaqs(faqs.map(f => f.id === faq.id ? updated : f));
    } catch (err) {
      alert('Failed to update status');
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: 'COMMUNITY', className: 'badge-orange', icon: <MessageSquare size={14} /> }}
          title={t('admin.faq.title', 'FAQ Management')}
          subtitle={t('admin.faq.subtitle', 'Manage Frequently Asked Questions for the Community Forum')}
        >
          <Link to="/faqs/create" className="btn btn-primary btn-sm">
            <Plus size={14} /> {t('admin.faq.addQuestion', 'Add New FAQ')}
          </Link>
        </PageHeader>

        <div style={{ marginBottom: 20 }}>
          <SearchBar value={search} onChange={setSearch} placeholder="Search FAQs by question or category..." style={{ maxWidth: 400 }} />
        </div>

        {loading ? (
          <div style={{ textAlign: 'center', padding: 40, color: '#94a3b8' }}>Loading FAQs...</div>
        ) : filtered.length > 0 ? (
          <div className="table-wrap">
            <table className="admin-course-table" style={{ width: '100%' }}>
              <thead className="admin-course-table-head">
                <tr>
                  <th>{t('admin.faq.question', 'Question')}</th>
                  <th>{t('admin.faq.category', 'Category')}</th>
                  <th>{t('admin.dashboard.status', 'Status')}</th>
                  <th>{t('admin.faq.order', 'Order')}</th>
                  <th>{t('admin.dashboard.updated', 'Updated')}</th>
                  <th style={{ textAlign: 'right' }}>{t('admin.dashboard.actions', 'Actions')}</th>
                </tr>
              </thead>
              <tbody>
                {paginatedFaqs.map(faq => (
                  <tr key={faq.id}>
                    <td>
                      <div style={{ fontWeight: 600, color: '#030359' }}>{faq.question}</div>
                    </td>
                    <td style={{ color: '#64748b' }}>{faq.category || 'General'}</td>
                    <td>
                      <button 
                        onClick={() => togglePublish(faq)}
                        className={`badge ${faq.isPublished ? 'badge-green' : 'badge-slate'}`}
                        style={{ cursor: 'pointer', border: 'none', display: 'inline-flex', alignItems: 'center', gap: 4 }}
                      >
                        {faq.isPublished ? <><Eye size={12}/> Published</> : <><EyeOff size={12}/> Hidden</>}
                      </button>
                    </td>
                    <td style={{ color: '#64748b' }}>{faq.order}</td>
                    <td style={{ color: '#64748b', fontSize: '0.85rem' }}>{formatDate(faq.updatedAt)}</td>
                    <td style={{ textAlign: 'right' }}>
                      <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end' }}>
                        <Link to={`/faqs/${faq.id}/edit`} className="btn btn-ghost btn-sm" title="Edit">
                          <Edit2 size={14} />
                        </Link>
                        <button className="btn btn-ghost btn-sm" style={{ color: '#dc2626' }} onClick={() => handleDelete(faq.id)} title="Delete">
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="card" style={{ padding: 40, textAlign: 'center' }}>
            <p style={{ color: '#94a3b8' }}>No FAQs found.</p>
          </div>
        )}

        {!loading && totalPages > 1 && (
          <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: 16, marginTop: 32 }}>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === 1} onClick={() => setCurrentPage(p => Math.max(1, p - 1))}>Previous</button>
            <span style={{ color: '#64748b', fontSize: '0.9rem', fontWeight: 500 }}>Page {currentPage} of {totalPages}</span>
            <button className="btn btn-secondary btn-sm" disabled={currentPage === totalPages} onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}>Next</button>
          </div>
        )}
      </div>
    </div>
  );
}
