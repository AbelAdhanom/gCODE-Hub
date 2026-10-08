import { useState, useEffect } from 'react';
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { ArrowLeft, Save } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';
import { categoriesApi } from '../../services/categoriesApi';
import { useTranslation } from 'react-i18next';

const typeLabels = {
  product: 'Product',
  service: 'Service',
};

const serviceTypeLabels = {
  consultancy: 'Consultancy',
  training: 'Training',
};

export default function AdminProductFormPage() {
  const { t } = useTranslation();
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const isEditing = Boolean(id);

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    type: 'product',
    serviceType: 'consultancy',
    price: '',
    duration: '',
    imageUrl: '',
    targetAudience: '',
    categoryId: '',
    tags: '',
    featured: false,
    status: 'published', // Default to published so items appear on public side
  });

  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [categories, setCategories] = useState([]);

  useEffect(() => { categoriesApi.getAll(formData.type).then(r => setCategories(r.data || [])).catch(() => setCategories([])); }, [formData.type]);

  // Check if we're coming from service management and set defaults
  useEffect(() => {
    const path = location.pathname;
    const state = location.state;
    
    if (state?.type) {
      setFormData(prev => ({ ...prev, type: state.type }));
    }
    
    if (state?.serviceType) {
      setFormData(prev => ({ 
        ...prev, 
        type: 'service',
        serviceType: state.serviceType 
      }));
    } else if (path.includes('/services/')) {
      setFormData(prev => ({ ...prev, type: 'service' }));
      if (path.includes('/consultancy')) {
        setFormData(prev => ({ ...prev, serviceType: 'consultancy' }));
      } else if (path.includes('/training')) {
        setFormData(prev => ({ ...prev, serviceType: 'training' }));
      }
    }
  }, [location.pathname, location.state]);

  // Auto-assign category based on service type
  useEffect(() => {
    if (formData.type === 'service' && formData.serviceType && categories.length > 0) {
      const serviceType = formData.serviceType; // 'training' or 'consultancy'
      const matchingCategory = categories.find(cat => 
        cat.slug?.toLowerCase() === serviceType || 
        cat.name?.toLowerCase() === serviceType
      );
      
      if (matchingCategory && !formData.categoryId) {
        setFormData(prev => ({ ...prev, categoryId: matchingCategory.id }));
      }
    }
  }, [formData.serviceType, formData.type, categories, formData.categoryId]);

  // Load item data when editing
  useEffect(() => {
    if (isEditing && id) {
      const loadItem = async () => {
        try {
          // Determine if it's a product or service based on ID lookup
          // For now, we'll try to fetch as product first
          let response;
          try {
            response = await productsApi.getById(id);
            const item = response.data;
            setFormData({
              title: item.name || item.title || '',
              description: item.description || '',
              type: 'product',
              serviceType: 'consultancy',
              price: item.price != null ? String(item.price) : '',
              duration: item.duration || '',
              imageUrl: item.imageUrl || '',
              targetAudience: '',
              categoryId: item.categoryId || '',
              tags: item.tags?.join(', ') || '',
              featured: item.featured ?? item.isPublished ?? false,
              status: item.isPublished ? 'published' : 'draft',
            });
          } catch {
            // If product fetch fails, try service
            response = await servicesApi.getById(id);
            const item = response.data;
            const categorySlug = (item.category?.slug || item.category?.name || '').toLowerCase();
            setFormData({
              title: item.name || item.title || '',
              description: item.description || '',
              type: 'service',
              serviceType: categorySlug.includes('training') ? 'training' : 'consultancy',
              price: item.price || '',
              duration: item.duration || '',
              imageUrl: '',
              targetAudience: item.targetAudience || '',
              categoryId: item.categoryId || '',
              tags: item.tags?.join(', ') || '',
              featured: item.featured ?? item.isPublished ?? false,
              status: item.isPublished ? 'published' : 'draft',
            });
          }
        } catch (err) {
          setError('Failed to load item. Please try again.');
          console.error('Error loading item:', err);
        } finally {
          setLoading(false);
        }
      };
      loadItem();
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSubmitted(true);

    // Validate required fields
    if (!formData.title.trim()) {
      setError('Product/Service title is required');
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
      if (formData.type === 'product') {
        if (isEditing) {
          await productsApi.update(id, formData);
        } else {
          await productsApi.create(formData);
        }
      } else {
        // For services, ensure category matches service type
        let serviceData = { ...formData };
        if (formData.serviceType && categories.length > 0) {
          const matchingCategory = categories.find(cat => 
            cat.slug?.toLowerCase() === formData.serviceType || 
            cat.name?.toLowerCase() === formData.serviceType
          );
          if (matchingCategory) {
            serviceData.categoryId = matchingCategory.id;
          }
        }
        
        if (isEditing) {
          await servicesApi.update(id, serviceData);
        } else {
          await servicesApi.create(serviceData);
        }
      }

      const action = isEditing ? 'updated' : 'created';
      const itemType = formData.type === 'product' ? 'Product' : 'Service';
      console.log(`${itemType} ${action} successfully!`);

      // Navigate back to appropriate list
      if (formData.type === 'product') {
        navigate('/products');
      } else {
        navigate('/services');
      }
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
            ? (formData.type === 'product' ? 'Edit Product' : formData.serviceType === 'consultancy' ? 'Edit Consultancy' : 'Edit Training')
            : (formData.type === 'product' ? 'Create New Product' : formData.serviceType === 'consultancy' ? 'Create New Consultancy' : 'Create New Training')
          }
          subtitle={t('admin.form.manageInfo', 'Fill in the details to manage your product or service offering')}
        >
          <Link to={formData.type === 'product' ? '/products' : '/services'} className="btn btn-ghost btn-sm">
            <ArrowLeft size={14} /> {t('admin.form.backToList', 'Back to List')}
          </Link>
        </PageHeader>

        <form onSubmit={handleSubmit} className="editor-card service-editor-card">
            <div className="editor-heading">
              <div className="content-icon"><Save size={19} /></div>
              <div><h2>{formData.type === 'product' ? 'Product details' : formData.serviceType === 'consultancy' ? 'Consultancy details' : 'Training details'}</h2><p>{t('admin.form.manageInfo', 'Manage the information visitors will see for this offering.')}</p></div>
            </div>
            {/* Error Alert */}
            {error && (
              <div className="alert alert-error" style={{ marginBottom: 20, display: 'flex', alignItems: 'center', gap: 10 }}>
                <span>⚠️</span>
                <span>{error}</span>
              </div>
            )}

            {/* Type Selection */}
            <div className="form-group full">
              <label htmlFor="type" className="form-label">
                {t('admin.form.itemType', 'Item Type')} *
              </label>
              <select
                id="type"
                name="type"
                value={formData.type}
                onChange={handleChange}
                className="form-control"
                disabled={isEditing}
              >
                <option value="product">{t('admin.form.product', 'Product')}</option>
                <option value="service">{t('admin.form.service', 'Service')}</option>
              </select>
              <small style={{ color: '#64748b' }}>Choose whether this is a Product or Service offering</small>
            </div>

            {/* Service Type (conditional) */}
            {formData.type === 'service' && (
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
                >
                  <option value="consultancy">{t('admin.form.consultancy', 'Consultancy')}</option>
                  <option value="training">{t('admin.form.training', 'Training')}</option>
                </select>
                <small style={{ color: '#64748b' }}>Specify the type of service</small>
              </div>
            )}

            {/* Title */}
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                {t('admin.form.title', 'Title')} *
              </label>
              <input
                id="title"
                type="text"
                name="title"
                value={formData.title}
                onChange={handleChange}
                placeholder={formData.type === 'product' ? 'e.g., Custom Web Application Development' : 'e.g., Digital Strategy Consulting'}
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
                placeholder="Describe what this product/service includes..."
                rows={5}
                className={`form-control ${submitted && !formData.description ? 'is-invalid' : ''}`}
              />
              {submitted && !formData.description && (
                <small style={{ color: '#ef4444' }}>Description is required</small>
              )}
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

            {formData.type === 'product' && (
              <div className="form-group">
                <label htmlFor="imageUrl" className="form-label">{t('admin.form.imageUrl', 'Image URL')}</label>
                <input id="imageUrl" type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} placeholder="https://example.com/product-image.jpg" className="form-control" />
              </div>
            )}

            <div className="form-group">
              <label htmlFor="categoryId" className="form-label">{t('admin.form.category', 'Category')}</label>
              <select id="categoryId" name="categoryId" value={formData.categoryId} onChange={handleChange} className="form-control">
                <option value="">No category</option>
                {categories.map(category => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
            </div>

            {formData.type === 'service' && (
              <div className="form-group">
                <label htmlFor="targetAudience" className="form-label">{t('admin.form.targetAudience', 'Target Audience')}</label>
                <input id="targetAudience" type="text" name="targetAudience" value={formData.targetAudience} onChange={handleChange} placeholder="e.g., SMEs, enterprise teams, or individuals" className="form-control" />
              </div>
            )}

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
              <small style={{ color: '#64748b' }}>Help categorize your offering with relevant tags</small>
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
              <Link to={formData.type === 'product' ? '/products' : '/services'} className="btn btn-ghost" style={{ pointerEvents: saving ? 'none' : 'auto', opacity: saving ? 0.6 : 1 }}>
                {t('admin.form.cancel', 'Cancel')}
              </Link>
            </div>
        </form>
      </div>
    </div>
  );
}
