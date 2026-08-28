import { useEffect, useState } from 'react';
import { ArrowLeft, FileText, Save } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import { newsApi } from '../../services/newsApi';

const initial = { title: '', summary: '', content: '', author: '', publishedAt: '', status: 'draft', image: '' };
const unwrapOne = (r) => r?.data?.data ?? r?.data ?? r;

export default function NewsFormPage() {
  const { id } = useParams();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(edit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!edit) return;
    newsApi.getById(id)
      .then((r) => setForm({ ...initial, ...unwrapOne(r) }))
      .catch((e) => setError(e.message || 'Unable to load article.'))
      .finally(() => setLoading(false));
  }, [edit, id]);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const submit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError('Headline is required.');
      return;
    }
    // Content field is required by backend
    if (!form.content || form.content.trim().length < 10) {
      setError('Content must be at least 10 characters long.');
      return;
    }
    try {
      setSaving(true);
      setError('');
      if (edit) {
        await newsApi.update(id, form);
      } else {
        await newsApi.create(form);
      }
      navigate('/news');
    } catch (err) {
      setError(err.message || 'Unable to save article.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader
          badge={{ label: edit ? 'EDIT ARTICLE' : 'NEW ARTICLE', className: 'badge-orange' }}
          title={edit ? 'Edit News Article' : 'Create News Article'}
          subtitle="Prepare clear, professional content before publishing it to the public website."
        >
          <Link to="/news" className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to News
          </Link>
        </PageHeader>

        {error && <div className="admin-alert admin-alert--error">{error}</div>}

        {loading ? (
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>Loading article…</p>
          </div>
        ) : (
          <form className="editor-card" onSubmit={submit}>
            <div className="editor-heading">
              <div className="content-icon">
                <FileText size={19} />
              </div>
              <div>
                <h2>Article details</h2>
                <p>Headline, publication information, and full article content.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label>Headline *</label>
                <input
                  className="input"
                  name="title"
                  value={form.title}
                  onChange={change}
                  placeholder="Write a clear news headline"
                  required
                />
              </div>

              <div className="form-group">
                <label>Author</label>
                <input
                  className="input"
                  name="author"
                  value={form.author}
                  onChange={change}
                  placeholder="Author name"
                />
              </div>

              <div className="form-group">
                <label>Publication status</label>
                <select
                  className="select"
                  name="status"
                  value={form.status}
                  onChange={change}
                >
                  <option value="draft">Draft</option>
                  <option value="published">Published</option>
                  <option value="archived">Archived</option>
                </select>
              </div>

              <div className="form-group">
                <label>Publication date</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="publishedAt"
                  value={form.publishedAt?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group">
                <label>Image URL</label>
                <input
                  className="input"
                  name="image"
                  value={form.image}
                  onChange={change}
                  placeholder="https://…"
                />
              </div>

              <div className="form-group full">
                <label>Summary</label>
                <textarea
                  className="textarea"
                  name="summary"
                  value={form.summary}
                  onChange={change}
                  placeholder="Brief summary (optional)"
                  rows={3}
                />
              </div>

              <div className="form-group full">
                <label>Content *</label>
                <textarea
                  className="textarea"
                  name="content"
                  value={form.content}
                  onChange={change}
                  placeholder="Write the full article content here (minimum 10 characters)"
                  rows={12}
                  required
                />
              </div>
            </div>

            <div className="editor-actions">
              <button type="submit" className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving…' : 'Save Article'}
              </button>
              <Link to="/news" className="btn btn-ghost">
                Cancel
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
