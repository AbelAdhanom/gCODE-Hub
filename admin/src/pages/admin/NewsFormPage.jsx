import { useEffect, useState } from 'react';
import { ArrowLeft, FileText, Save, Image as ImageIcon } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import UploadZone from '../../components/common/UploadZone';
import { newsApi } from '../../services/newsApi';
import { useTranslation } from 'react-i18next';

const initial = { title: '', summary: '', content: '', author: '', publishedAt: '', status: 'draft', image: '', imageFile: null };
const unwrapOne = (r) => r?.data?.data ?? r?.data ?? r;

const normalizeNews = (data) => ({
  title: data.title ?? '',
  summary: data.excerpt ?? data.summary ?? '',
  content: data.content ?? data.body ?? '',
  author: data.authorName ?? data.author ?? '',
  publishedAt: data.publishedAt ?? data.date ?? '',
  status: data.isPublished ? 'published' : 'draft',
  image: data.coverImageUrl ?? data.image ?? '',
  imageFile: null,
});

export default function NewsFormPage() {
  const { id } = useParams();
  const { t } = useTranslation();
  const edit = Boolean(id);
  const navigate = useNavigate();
  const [form, setForm] = useState(initial);
  const [loading, setLoading] = useState(edit);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!edit) return;
    newsApi.getById(id)
      .then((r) => setForm(normalizeNews(unwrapOne(r))))
      .catch((e) => setError(e.message || 'Unable to load article.'))
      .finally(() => setLoading(false));
  }, [edit, id]);

  const change = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const handleImageUpload = (files) => {
    if (files.length > 0) {
      const file = files[0];
      setForm(prev => ({
        ...prev,
        imageFile: file,
        image: '', // Clear URL when file is uploaded
      }));
    }
  };

  const handleImageUrlChange = (e) => {
    setForm(prev => ({
      ...prev,
      image: e.target.value,
      imageFile: null, // Clear file when URL is entered
    }));
  };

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
      
      // Handle image upload
      let finalImage = form.image;
      if (form.imageFile) {
        // Convert file to base64 for storage
        const reader = new FileReader();
        finalImage = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(form.imageFile);
        });
      }

      const formData = { ...form, image: finalImage };
      delete formData.imageFile; // Remove file from data sent to API

      if (edit) {
        await newsApi.update(id, formData);
      } else {
        await newsApi.create(formData);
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
          badge={{ label: edit ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-orange' }}
          title={edit ? t('admin.news.form.editArticle', 'Edit News Article') : t('admin.news.form.createArticle', 'Create News Article')}
          subtitle={t('admin.news.form.createSubtitle', 'Create and manage articles for the public website.')}
        >
          <Link to="/news" className="btn btn-ghost">
            <ArrowLeft size={16} /> {t('admin.form.backToList', 'Back to News')}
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
                <h2>{t('admin.news.form.articleDetails', 'Article details')}</h2>
                <p>{t('admin.form.manageInfo', 'Headline, publication information, and full article content.')}</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label>{t('admin.news.form.headline', 'Headline')} *</label>
                <input
                  className="input"
                  name="title"
                  value={form.title}
                  onChange={change}
                  placeholder={t('admin.news.form.placeholders.headline', 'Write a clear news headline')}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('admin.news.form.author', 'Author')}</label>
                <input
                  className="input"
                  name="author"
                  value={form.author}
                  onChange={change}
                  placeholder={t('admin.news.form.author', 'Author name')}
                />
              </div>

              <div className="form-group">
                <label>{t('admin.form.status', 'Publication status')}</label>
                <select
                  className="select"
                  name="status"
                  value={form.status}
                  onChange={change}
                >
                  <option value="draft">{t('admin.form.draft', 'Draft')}</option>
                  <option value="published">{t('admin.form.published', 'Published')}</option>
                  <option value="archived">{t('admin.form.archived', 'Archived')}</option>
                </select>
              </div>

              <div className="form-group">
                <label>{t('admin.news.form.publicationDate', 'Publication date')}</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="publishedAt"
                  value={form.publishedAt?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group full" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#030359' }}>
                  <ImageIcon size={18} />
                  {t('admin.news.form.articleImage', 'Article Image')}
                </label>
                
                {/* Tab selection for image source */}
                <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, imageFile: null }))}
                    style={{
                      padding: '8px 16px',
                      background: !form.imageFile ? '#8b5cf6' : '#e2e8f0',
                      color: !form.imageFile ? 'white' : '#64748b',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500
                    }}
                  >
                    URL
                  </button>
                  <button
                    type="button"
                    onClick={() => setForm(prev => ({ ...prev, image: '' }))}
                    style={{
                      padding: '8px 16px',
                      background: form.imageFile ? '#8b5cf6' : '#e2e8f0',
                      color: form.imageFile ? 'white' : '#64748b',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.85rem',
                      fontWeight: 500
                    }}
                  >
                    Upload File
                  </button>
                </div>

                {/* URL Input */}
                {!form.imageFile && (
                  <div>
                    <label htmlFor="image" className="form-label" style={{ fontSize: '0.85rem' }}>Image URL</label>
                    <input
                      id="image"
                      type="url"
                      name="image"
                      value={form.image}
                      onChange={handleImageUrlChange}
                      placeholder="https://example.com/news-image.jpg"
                      className="input"
                      style={{ marginBottom: 12 }}
                    />
                    {form.image && (
                      <div style={{ marginTop: 12 }}>
                        <img 
                          src={form.image} 
                          alt="Preview" 
                          style={{ 
                            maxWidth: '200px', 
                            maxHeight: '150px', 
                            objectFit: 'cover',
                            borderRadius: '8px',
                            border: '1px solid #e2e8f0'
                          }}
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}
                  </div>
                )}

                {/* File Upload */}
                {form.imageFile === null && (
                  <UploadZone
                    label="Upload Image File"
                    accept="image/*"
                    multiple={false}
                    files={form.imageFile ? [form.imageFile] : []}
                    setFiles={handleImageUpload}
                  />
                )}

                {form.imageFile && (
                  <div style={{ marginTop: 12 }}>
                    <img 
                      src={URL.createObjectURL(form.imageFile)} 
                      alt="Preview" 
                      style={{ 
                        maxWidth: '200px', 
                        maxHeight: '150px', 
                        objectFit: 'cover',
                        borderRadius: '8px',
                        border: '1px solid #e2e8f0'
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => setForm(prev => ({ ...prev, imageFile: null }))}
                      style={{
                        marginTop: 8,
                        padding: '6px 12px',
                        background: '#ef4444',
                        color: 'white',
                        border: 'none',
                        borderRadius: '4px',
                        cursor: 'pointer',
                        fontSize: '0.8rem'
                      }}
                    >
                      Remove Image
                    </button>
                  </div>
                )}

                <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 12, display: 'block' }}>
                  Recommended: Landscape image (16:9 ratio), max 2MB. Supports JPG, PNG, GIF.
                </small>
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
                {t('admin.form.cancel', 'Cancel')}
              </Link>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
