import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Save, Image as ImageIcon } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import UploadZone from '../../components/common/UploadZone';
import { eventsApi } from '../../services/eventsApi';
import { useTranslation } from 'react-i18next';

const initial = { title: '', description: '', date: '', endDate: '', location: '', status: 'draft', image: '', imageFile: null };
const unwrapOne = (r) => r?.data?.data ?? r?.data ?? r;

const normalizeEvent = (data) => ({
  title: data.title ?? '',
  description: data.description ?? '',
  date: data.startsAt ?? data.date ?? '',
  endDate: data.endsAt ?? data.endDate ?? '',
  location: data.location ?? '',
  status: data.isPublished ? 'published' : (data.status === 'cancelled' ? 'cancelled' : 'draft'),
  image: data.imageUrl ?? data.image ?? '',
  imageFile: null,
});

export default function EventFormPage() {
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
    eventsApi.getById(id)
      .then((r) => setForm(normalizeEvent(unwrapOne(r))))
      .catch((e) => setError(e.message || t('admin.events.form.unableLoad', 'Unable to load event.')))
      .finally(() => setLoading(false));
  }, [edit, id]);

  const change = (e) => {
    setForm((f) => ({ ...f, [e.target.name]: e.target.value }));
  };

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
      setError(t('admin.events.form.titleRequired', 'Event title is required.'));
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
        await eventsApi.update(id, formData);
      } else {
        await eventsApi.create(formData);
      }
      navigate('/events');
    } catch (err) {
      setError(err.message || t('admin.events.form.unableSave', 'Unable to save event.'));
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader
          badge={{ label: edit ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-orange' }}
          title={edit ? t('admin.events.form.editEvent', 'Edit Event') : t('admin.events.form.createEvent', 'Create Event')}
          subtitle={t('admin.events.form.createSubtitle', 'Keep event information clear, accurate, and ready for publication.')}
        >
          <Link to="/events" className="btn btn-ghost">
            <ArrowLeft size={16} /> {t('admin.form.backToList', 'Back to Events')}
          </Link>
        </PageHeader>

        {error && <div className="admin-alert admin-alert--error">{error}</div>}

        {loading ? (
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>{t('admin.events.form.loadingEvent', 'Loading event…')}</p>
          </div>
        ) : (
          <form className="editor-card" onSubmit={submit}>
            <div className="editor-heading">
              <div className="content-icon"><CalendarDays size={19} /></div>
              <div>
                <h2>{t('admin.events.form.eventDetails', 'Event details')}</h2>
                <p>{t('admin.form.manageInfo', 'Information displayed to visitors on the public website.')}</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label>{t('admin.events.form.eventTitle', 'Event title')} *</label>
                <input
                  className="input"
                  name="title"
                  value={form.title}
                  onChange={change}
                  placeholder={t('admin.events.form.placeholder.title', 'e.g. Digital Transformation Workshop')}
                  required
                />
              </div>

              <div className="form-group">
                <label>{t('admin.events.form.startDate', 'Start date')}</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="date"
                  value={form.date?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group">
                <label>{t('admin.events.form.endDate', 'End date')}</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="endDate"
                  value={form.endDate?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group">
                <label>{t('admin.events.form.locationVenue', 'Location / venue')}</label>
                <input
                  className="input"
                  name="location"
                  value={form.location}
                  onChange={change}
                  placeholder={t('admin.events.form.addVenue', 'Add venue or online location')}
                />
              </div>

              <div className="form-group">
                <label>{t('admin.events.form.publicationStatus', 'Publication status')}</label>
                <select
                  className="select"
                  name="status"
                  value={form.status}
                  onChange={change}
                >
                  <option value="draft">{t('admin.form.draft', 'Draft')}</option>
                  <option value="published">{t('admin.form.published', 'Published')}</option>
                  <option value="cancelled">{t('admin.events.form.cancelled', 'Cancelled')}</option>
                </select>
              </div>

              <div className="form-group full" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#030359' }}>
                  <ImageIcon size={18} />
                  {t('admin.events.form.eventImage', 'Event Image')}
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
                    {t('admin.events.form.uploadFile', 'Upload File')}
                  </button>
                </div>

                {/* URL Input */}
                {!form.imageFile && (
                  <div>
                    <label htmlFor="image" className="form-label" style={{ fontSize: '0.85rem' }}>{t('admin.events.form.imageUrl', 'Image URL')}</label>
                    <input
                      id="image"
                      type="url"
                      name="image"
                      value={form.image}
                      onChange={handleImageUrlChange}
                      placeholder={t('admin.events.form.placeholder.imageUrl', 'https://example.com/event-image.jpg')}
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
                    label={t('admin.events.form.uploadFile', 'Upload Image File')}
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
                      {t('admin.events.form.removeImage', 'Remove Image')}
                    </button>
                  </div>
                )}

                <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 12, display: 'block' }}>
                  {t('admin.events.form.recommended', 'Recommended: Landscape image (16:9 ratio), max 2MB. Supports JPG, PNG, GIF.')}
                </small>
              </div>

              <div className="form-group full">
                <label>{t('admin.form.description', 'Description')}</label>
                <textarea
                  className="textarea editor-textarea"
                  name="description"
                  value={form.description}
                  onChange={change}
                  placeholder={t('admin.events.form.placeholder.description', 'Describe the event, agenda, audience, or other useful details…')}
                />
              </div>
            </div>

            <div className="editor-actions">
              <Link to="/events" className="btn btn-ghost">{t('admin.form.cancel', 'Cancel')}</Link>
              <button className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? t('admin.form.saving', 'Saving…') : t('admin.events.form.saveEvent', 'Save Event')}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}