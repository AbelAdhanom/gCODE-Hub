import { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Save, ArrowLeft, MessageSquare } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { faqsApi } from '../../services/faqsApi';

export default function AdminFaqFormPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const isEdit = Boolean(id);

  const [form, setForm] = useState({
    question: '',
    answer: '',
    category: 'General',
    isPublished: true,
    order: 0
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isEdit) {
      loadFaq();
    }
  }, [id]);

  const loadFaq = async () => {
    try {
      setLoading(true);
      const data = await faqsApi.getById(id);
      setForm({
        question: data.question || '',
        answer: data.answer || '',
        category: data.category || 'General',
        isPublished: data.isPublished ?? true,
        order: data.order || 0
      });
    } catch (err) {
      alert('Failed to load FAQ');
      navigate('/faqs');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setLoading(true);
      const payload = { ...form, order: parseInt(form.order, 10) || 0 };
      if (isEdit) {
        await faqsApi.update(id, payload);
      } else {
        await faqsApi.create(payload);
      }
      navigate('/faqs');
    } catch (err) {
      alert('Failed to save FAQ: ' + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container" style={{ maxWidth: 800 }}>
        <PageHeader
          badge={{ label: 'COMMUNITY', className: 'badge-orange', icon: <MessageSquare size={14} /> }}
          title={isEdit ? t('admin.faq.editQuestion', 'Edit FAQ') : t('admin.faq.addQuestion', 'Add New FAQ')}
          subtitle={t('admin.faq.subtitle', 'Manage Frequently Asked Question details')}
        >
          <Link to="/faqs" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> {t('admin.dashboard.cancel', 'Back to FAQs')}
          </Link>
        </PageHeader>

        <form onSubmit={handleSubmit} className="card" style={{ padding: 32 }}>
          <div className="form-group">
            <label className="form-label">Question</label>
            <input 
              required
              className="input" 
              value={form.question} 
              onChange={e => setForm({...form, question: e.target.value})} 
              placeholder="e.g. How do I reset my password?"
            />
          </div>

          <div className="form-group" style={{ marginTop: 24 }}>
            <label className="form-label">{t('admin.faq.answer', 'Answer')}</label>
            <textarea 
              required
              className="input" 
              style={{ minHeight: 150, resize: 'vertical' }}
              value={form.answer} 
              onChange={e => setForm({...form, answer: e.target.value})} 
              placeholder={t('admin.faq.answer', 'Provide a detailed answer...')}
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 24, marginTop: 24 }}>
            <div className="form-group">
              <label className="form-label">{t('admin.faq.category', 'Category')}</label>
              <input 
                className="input" 
                value={form.category} 
                onChange={e => setForm({...form, category: e.target.value})} 
                placeholder="e.g. General, Account, Courses"
              />
            </div>
            <div className="form-group">
              <label className="form-label">{t('admin.faq.order', 'Order (Display Priority)')}</label>
              <input 
                type="number"
                className="input" 
                value={form.order} 
                onChange={e => setForm({...form, order: e.target.value})} 
              />
              <span style={{ fontSize: '0.75rem', color: '#64748b' }}>Lower numbers appear first</span>
            </div>
          </div>

          <div className="form-group" style={{ marginTop: 24 }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer' }}>
              <input 
                type="checkbox" 
                checked={form.isPublished} 
                onChange={e => setForm({...form, isPublished: e.target.checked})} 
                style={{ width: 18, height: 18 }}
              />
              <span style={{ fontWeight: 500, color: '#030359' }}>{t('admin.dashboard.published', 'Publish this FAQ immediately')}</span>
            </label>
          </div>

          <div style={{ marginTop: 32, display: 'flex', justifyContent: 'flex-end', gap: 12 }}>
            <Link to="/faqs" className="btn btn-ghost">{t('admin.dashboard.cancel', 'Cancel')}</Link>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? t('admin.dashboard.saving', 'Saving...') : <><Save size={16} /> {t('admin.dashboard.save', 'Save FAQ')}</>}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
