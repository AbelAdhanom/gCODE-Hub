import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Save, Image as ImageIcon, Video as VideoIcon } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import UploadZone from '../../components/common/UploadZone';
import { servicesApi } from '../../services/servicesApi';
import { categoriesApi } from '../../services/categoriesApi';
import { useTranslation } from 'react-i18next';

function getEmbedVideo(url) {
  if (!url || typeof url !== 'string') return null;
  const trimmed = url.trim();
  const ytMatch = trimmed.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/i);
  if (ytMatch && ytMatch[1]) {
    return { type: 'youtube', embedUrl: `https://www.youtube.com/embed/${ytMatch[1]}` };
  }
  const vimeoMatch = trimmed.match(/(?:vimeo\.com\/)(\d+)/i);
  if (vimeoMatch && vimeoMatch[1]) {
    return { type: 'vimeo', embedUrl: `https://player.vimeo.com/video/${vimeoMatch[1]}` };
  }
  return { type: 'html5', url: trimmed };
}

const serviceTypeLabels = {
  consultancy: 'Consultancy',
  training: 'Training',
};

export default function ServiceFormPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    serviceType: 'consultancy',
    price: '',
    duration: '',
    imageUrl: '',
    imageFile: null,
    videoUrl: '',
    videoFile: null,
    targetAudience: '',
    categoryId: '',
    tags: '',
    featured: false,
    status: 'published',
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => {
    categoriesApi.getAll('service').then(r => setCategories(r.data || [])).catch(() => setCategories([]));
  }, []);

  // Check if we're coming from service management and set defaults
  useEffect(() => {
    const path = location.pathname;
    const state = location.state;
    
    if (state?.serviceType) {
      setFormData(prev => ({ 
        ...prev, 
        serviceType: state.serviceType 
      }));
    } else if (path.includes('/services/')) {
      if (path.includes('/consultancy')) {
        setFormData(prev => ({ ...prev, serviceType: 'consultancy' }));
      } else if (path.includes('/training')) {
        setFormData(prev => ({ ...prev, serviceType: 'training' }));
      }
    }
  }, [location.pathname, location.state]);

  // Load service data when editing
  useEffect(() => {
    if (isEditing && id) {
      const loadService = async () => {
        try {
          const response = await servicesApi.getById(id);
          const item = response.data;
          const categorySlug = (item.category?.slug || item.category?.name || '').toLowerCase();
          setFormData({
            title: item.name || item.title || '',
            description: item.description || '',
            serviceType: categorySlug.includes('training') ? 'training' : 'consultancy',
            price: item.price || '',
            duration: item.duration || '',
            imageUrl: item.imageUrl || '',
            imageFile: null,
            videoUrl: item.videoUrl || '',
            videoFile: null,
            targetAudience: item.targetAudience || '',
            categoryId: item.categoryId || '',
            tags: item.tags?.join(', ') || '',
            featured: item.featured ?? item.isPublished ?? false,
            status: item.isPublished ? 'published' : 'draft',
          });
        } catch (err) {
          setError('Failed to load service. Please try again.');
          console.error('Error loading service:', err);
        } finally {
          setLoading(false);
        }
      };
      loadService();
    }
  }, [id, isEditing]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setError('');
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleImageUpload = (files) => {
    if (files.length > 0) {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        imageFile: file,
        imageUrl: '', // Clear URL when file is uploaded
      }));
    }
  };

  const handleImageUrlChange = (e) => {
    setFormData(prev => ({
      ...prev,
      imageUrl: e.target.value,
      imageFile: null, // Clear file when URL is entered
    }));
  };

  const handleVideoUpload = (files) => {
    if (files.length > 0) {
      const file = files[0];
      setFormData(prev => ({
        ...prev,
        videoFile: file,
        videoUrl: '', // Clear URL when file is uploaded
      }));
    }
  };

  const handleVideoUrlChange = (e) => {
    setFormData(prev => ({
      ...prev,
      videoUrl: e.target.value,
      videoFile: null, // Clear file when URL is entered
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(true);

    // Validate required fields
    if (!formData.title.trim()) {
      setError('Service title is required');
      return;
    }
    if (!formData.description.trim()) {
      setError('Description is required');
      return;
    }
    if (!formData.price.trim()) {
      setError('Price is required');
      return;
    }
    if (!formData.duration.trim()) {
      setError('Duration is required');
      return;
    }

    setSaving(true);

    try {
      // Handle image upload
      let finalImageUrl = formData.imageUrl;
      if (formData.imageFile) {
        // Convert file to base64 for storage (in production, you'd upload to a server)
        const reader = new FileReader();
        finalImageUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(formData.imageFile);
        });
      }

      // Handle video upload
      let finalVideoUrl = formData.videoUrl;
      if (formData.videoFile) {
        const reader = new FileReader();
        finalVideoUrl = await new Promise((resolve, reject) => {
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(formData.videoFile);
        });
      }

      const serviceData = {
        ...formData,
        imageUrl: finalImageUrl,
        videoUrl: finalVideoUrl,
        name: formData.title, // API expects 'name' field
        isPublished: formData.status === 'published',
        tags: formData.tags ? formData.tags.split(',').map(tag => tag.trim()) : [],
      };

      // Remove local file objects from data sent to API
      delete serviceData.imageFile;
      delete serviceData.videoFile;

      if (isEditing) {
        await servicesApi.update(id, serviceData);
      } else {
        await servicesApi.create(serviceData);
      }

      const action = isEditing ? 'updated' : 'created';
      console.log(`Service ${action} successfully!`);

      // Navigate back to service list
      navigate('/services');
    } catch (err) {
      setError(`Failed to save. ${err.message || 'Please try again.'}`);
      console.error('Error saving:', err);
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '60px 0' }}>
          <div className="spinner" style={{ marginBottom: 20 }} />
          <p style={{ color: '#64748b' }}>Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div style={{ paddingTop: 32 }}>
      <div className="page-container">
        <PageHeader
          badge={{ label: isEditing ? t('admin.form.edit', 'EDIT') : t('admin.form.create', 'CREATE'), className: 'badge-blue' }}
          title={isEditing 
            ? (formData.serviceType === 'consultancy' ? 'Edit Consultancy' : 'Edit Training')
            : (formData.serviceType === 'consultancy' ? 'Create New Consultancy' : 'Create New Training')
          }
          subtitle={t('admin.form.manageInfo', 'Fill in the details to manage your service offering')}
        >
          <Link to="/services" className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> {t('admin.form.backToList', 'Back to Services')}
          </Link>
        </PageHeader>

        <form onSubmit={handleSubmit} className="editor-card service-editor-card">
          <div className="editor-heading">
            <div className="content-icon"><Save size={19} /></div>
            <div>
              <h2>{formData.serviceType === 'consultancy' ? 'Consultancy details' : 'Training details'}</h2>
              <p>{t('admin.form.manageInfo', 'Manage the information visitors will see for this service.')}</p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="alert alert-error" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
              <span>⚠️</span>
              <span>{error}</span>
            </div>
          )}

          {/* Service Type */}
          <div className="form-group full">
            <label htmlFor="serviceType" className="form-label">
              {t('admin.form.serviceType', 'Service Type')} *
            </label>
            <select
              id="serviceType"
              name="serviceType"
              value={formData.serviceType}
              onChange={handleChange}
              className="form-control"
              disabled={isEditing}
            >
              <option value="consultancy">{t('admin.form.consultancy', 'Consultancy')}</option>
              <option value="training">{t('admin.form.training', 'Training')}</option>
            </select>
            <small style={{ color: '#64748b' }}>Specify the type of service</small>
          </div>

          {/* Title */}
          <div className="form-group">
            <label htmlFor="title" className="form-label">
              {t('admin.form.title', 'Service Title')} *
            </label>
            <input
              id="title"
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              placeholder={formData.serviceType === 'consultancy' ? 'e.g., Digital Strategy Consulting' : 'e.g., Agile Project Management Training'}
              className={`form-control ${submitted && !formData.title ? 'is-invalid' : ''}`}
            />
            {submitted && !formData.title && (
              <small style={{ color: '#ef4444' }}>Title is required</small>
            )}
          </div>

          {/* Description */}
          <div className="form-group">
            <label htmlFor="description" className="form-label">
              {t('admin.form.description', 'Description')} *
            </label>
            <textarea
              id="description"
              name="description"
              value={formData.description}
              onChange={handleChange}
              placeholder="Describe what this service includes..."
              rows={5}
              className={`form-control ${submitted && !formData.description ? 'is-invalid' : ''}`}
            />
            {submitted && !formData.description && (
              <small style={{ color: '#ef4444' }}>Description is required</small>
            )}
          </div>

          {/* Image Upload Section */}
          <div className="form-group full" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#030359' }}>
              <ImageIcon size={18} />
              {t('admin.form.imageUrl', 'Service Image')}
            </label>
            
            {/* Tab selection for image source */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, imageFile: null }))}
                style={{
                  padding: '8px 16px',
                  background: !formData.imageFile ? '#8b5cf6' : '#e2e8f0',
                  color: !formData.imageFile ? 'white' : '#64748b',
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
                onClick={() => setFormData(prev => ({ ...prev, imageUrl: '' }))}
                style={{
                  padding: '8px 16px',
                  background: formData.imageFile ? '#8b5cf6' : '#e2e8f0',
                  color: formData.imageFile ? 'white' : '#64748b',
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
            {!formData.imageFile && (
              <div>
                <label htmlFor="imageUrl" className="form-label" style={{ fontSize: '0.85rem' }}>Image URL</label>
                <input
                  id="imageUrl"
                  type="url"
                  name="imageUrl"
                  value={formData.imageUrl}
                  onChange={handleImageUrlChange}
                  placeholder="https://example.com/service-image.jpg"
                  className="form-control"
                  style={{ marginBottom: 12 }}
                />
                {formData.imageUrl && (
                  <div style={{ marginTop: 12 }}>
                    <img 
                      src={formData.imageUrl} 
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
            {formData.imageFile === null && (
              <UploadZone
                label="Upload Image File"
                accept="image/*"
                multiple={false}
                files={formData.imageFile ? [formData.imageFile] : []}
                setFiles={handleImageUpload}
              />
            )}

            {formData.imageFile && (
              <div style={{ marginTop: 12 }}>
                <img 
                  src={URL.createObjectURL(formData.imageFile)} 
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
                  onClick={() => setFormData(prev => ({ ...prev, imageFile: null }))}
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
              Recommended: Square image (1:1 ratio), max 2MB. Supports JPG, PNG, GIF.
            </small>
          </div>

          {/* Video Upload Section */}
          <div className="form-group full" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0', marginTop: '16px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#030359' }}>
              <VideoIcon size={18} />
              {t('admin.form.videoUrl', 'Service Video (Training / Consultancy Demonstration)')}
            </label>
            
            {/* Tab selection for video source */}
            <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, videoFile: null }))}
                style={{
                  padding: '8px 16px',
                  background: !formData.videoFile ? '#ff8a00' : '#e2e8f0',
                  color: !formData.videoFile ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}
              >
                Video URL / Embed
              </button>
              <button
                type="button"
                onClick={() => setFormData(prev => ({ ...prev, videoUrl: '' }))}
                style={{
                  padding: '8px 16px',
                  background: formData.videoFile ? '#ff8a00' : '#e2e8f0',
                  color: formData.videoFile ? 'white' : '#64748b',
                  border: 'none',
                  borderRadius: '6px',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  fontWeight: 500
                }}
              >
                Upload Video File
              </button>
            </div>

            {/* URL Input */}
            {!formData.videoFile && (
              <div>
                <label htmlFor="videoUrl" className="form-label" style={{ fontSize: '0.85rem' }}>
                  Video URL (YouTube, Vimeo, or MP4 Direct Link)
                </label>
                <input
                  id="videoUrl"
                  type="url"
                  name="videoUrl"
                  value={formData.videoUrl}
                  onChange={handleVideoUrlChange}
                  placeholder="https://www.youtube.com/watch?v=... or https://vimeo.com/... or https://example.com/video.mp4"
                  className="form-control"
                  style={{ marginBottom: 12 }}
                />
                {formData.videoUrl && (() => {
                  const embed = getEmbedVideo(formData.videoUrl);
                  return (
                    <div style={{ marginTop: 12, maxWidth: '420px', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0', background: '#000' }}>
                      {embed?.type === 'youtube' || embed?.type === 'vimeo' ? (
                        <iframe
                          src={embed.embedUrl}
                          title="Service Video Preview"
                          style={{ width: '100%', height: '236px', border: 'none', display: 'block' }}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      ) : (
                        <video
                          src={formData.videoUrl}
                          controls
                          style={{ width: '100%', maxHeight: '236px', display: 'block' }}
                        />
                      )}
                    </div>
                  );
                })()}
              </div>
            )}

            {/* File Upload */}
            {formData.videoFile === null && (
              <UploadZone
                label="Upload Video File (MP4, WebM)"
                accept="video/*"
                multiple={false}
                files={formData.videoFile ? [formData.videoFile] : []}
                setFiles={handleVideoUpload}
              />
            )}

            {formData.videoFile && (
              <div style={{ marginTop: 12 }}>
                <video
                  src={URL.createObjectURL(formData.videoFile)}
                  controls
                  style={{
                    maxWidth: '420px',
                    maxHeight: '236px',
                    display: 'block',
                    borderRadius: '8px',
                    border: '1px solid #e2e8f0',
                    background: '#000'
                  }}
                />
                <button
                  type="button"
                  onClick={() => setFormData(prev => ({ ...prev, videoFile: null }))}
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
                  Remove Video
                </button>
              </div>
            )}

            <small style={{ color: '#64748b', fontSize: '0.8rem', marginTop: 12, display: 'block' }}>
              Insert an overview video, syllabus trailer, or demonstration. This video will be displayed to users on the public service page.
            </small>
          </div>

          {/* Two Column Layout */}
          <div className="form-grid">
            {/* Price */}
            <div className="form-group">
              <label htmlFor="price" className="form-label">
                {t('admin.form.price', 'Price')} *
              </label>
              <input
                id="price"
                type="text"
                name="price"
                value={formData.price}
                onChange={handleChange}
                placeholder="e.g., From 250,000 Birr"
                className={`form-control ${submitted && !formData.price ? 'is-invalid' : ''}`}
              />
              {submitted && !formData.price && (
                <small style={{ color: '#ef4444' }}>Price is required</small>
              )}
            </div>

            {/* Duration */}
            <div className="form-group">
              <label htmlFor="duration" className="form-label">
                {t('admin.form.duration', 'Duration')} *
              </label>
              <input
                id="duration"
                type="text"
                name="duration"
                value={formData.duration}
                onChange={handleChange}
                placeholder="e.g., 4–8 weeks"
                className={`form-control ${submitted && !formData.duration ? 'is-invalid' : ''}`}
              />
              {submitted && !formData.duration && (
                <small style={{ color: '#ef4444' }}>Duration is required</small>
              )}
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="categoryId" className="form-label">{t('admin.form.category', 'Category')}</label>
            <select id="categoryId" name="categoryId" value={formData.categoryId} onChange={handleChange} className="form-control">
              <option value="">No category</option>
              {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="targetAudience" className="form-label">{t('admin.form.targetAudience', 'Target Audience')}</label>
            <input id="targetAudience" type="text" name="targetAudience" value={formData.targetAudience} onChange={handleChange} placeholder="e.g., SMEs, enterprise teams, or individuals" className="form-control" />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label htmlFor="tags" className="form-label">
              {t('admin.form.tags', 'Tags (comma-separated)')}
            </label>
            <input
              id="tags"
              type="text"
              name="tags"
              value={formData.tags}
              onChange={handleChange}
              placeholder="e.g., React, Node.js, Full-Stack"
              className="form-control"
            />
            <small style={{ color: '#64748b' }}>Help categorize your service with relevant tags</small>
          </div>

          {/* Status and Featured */}
          <div className="form-grid">
            <div className="form-group">
              <label htmlFor="status" className="form-label">
                {t('admin.form.status', 'Status')}
              </label>
              <select
                id="status"
                name="status"
                value={formData.status}
                onChange={handleChange}
                className="form-control"
              >
                <option value="published">{t('admin.form.published', 'Published')}</option>
                <option value="draft">{t('admin.form.draft', 'Draft')}</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: 8, cursor: 'pointer', marginTop: 10 }}>
                <input
                  type="checkbox"
                  name="featured"
                  checked={formData.featured}
                  onChange={handleChange}
                  style={{ width: 18, height: 18, cursor: 'pointer' }}
                />
                <span className="form-label" style={{ margin: 0 }}>{t('admin.form.markFeatured', 'Mark as Featured')}</span>
              </label>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="editor-actions">
            <button
              type="submit"
              className="btn btn-primary"
              disabled={saving}
              style={{ opacity: saving ? 0.6 : 1, cursor: saving ? 'not-allowed' : 'pointer' }}
            >
              {saving ? (
                <>
                  <span style={{ display: 'inline-block', animation: 'spin 0.8s linear infinite' }}>⟳</span> Saving...
                </>
              ) : (
                <>
                  <Save size={14} /> {isEditing ? t('admin.form.update', 'Update') : t('admin.form.create', 'Create')}
                </>
              )}
            </button>
            <Link to="/services" className="btn btn-ghost" style={{ pointerEvents: saving ? 'none' : 'auto', opacity: saving ? 0.6 : 1 }}>
              {t('admin.form.cancel', 'Cancel')}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}