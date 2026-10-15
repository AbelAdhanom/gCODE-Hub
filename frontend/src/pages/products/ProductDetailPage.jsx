import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowLeft, CheckCircle, Clock, Tag } from 'lucide-react';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { generateRef } from '../../utils';
import { useAuth } from '../../hooks/useAuth';

function formatPrice(item, t) {
  if (item.price != null) {
    const amount = Number(item.price).toLocaleString();
    return t('productDetail.fromPrice', { amount, currency: item.currency === 'ETB' ? t('productDetail.birr') : item.currency || t('productDetail.birr') });
  }
  return t('productDetail.contactUs');
}

function mapApiItem(item, kind, t) {
  const categorySlug = kind === 'product'
    ? (item.category?.slug || 'development')
    : ((item.category?.slug || '').includes('training') ? 'training' : 'consultancy');

  return {
    id: item.id,
    slug: item.slug,
    category: categorySlug,
    title: item.name,
    description: item.description || '',
    price: kind === 'product' ? formatPrice(item, t) : t('productDetail.contactUs'),
    duration: '—',
    tags: item.tags || [],
  };
}

export default function ProductDetailPage() {
  const { t } = useTranslation();
  const { id: slug } = useParams();
  const { user } = useAuth();
  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', company: '', phone: '', budget: '', timeline: '', message: '' });
  const [errors, setErrors] = useState({});
  const [refNumber, setRefNumber] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const loadItem = async () => {
      try {
        setLoading(true);
        setNotFound(false);

        try {
          const response = await productsApi.getProductBySlug(slug);
          if (response?.data) {
            setProduct(mapApiItem(response.data, 'product', t));
            return;
          }
        } catch {
          // Try services next
        }

        const response = await servicesApi.getServiceBySlug(slug);
        if (response?.data) {
          setProduct(mapApiItem(response.data, 'service', t));
          return;
        }

        setNotFound(true);
      } catch (err) {
        console.error('Failed to load item:', err);
        setNotFound(true);
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadItem();
  }, [slug, t]);

  if (loading) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <p>{t('common.loading')}</p>
        </div>
      </div>
    );
  }

  if (notFound || !product) return <Navigate to="/products" replace />;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = t('productDetail.errors.required');
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = t('productDetail.errors.email');
    if (!form.message.trim()) e.message = t('productDetail.errors.message');
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }

    try {
      setSubmitting(true);
      
      // Parse budget from string to number
      let budgetValue = undefined;
      if (form.budget) {
        const match = form.budget.match(/[\d,]+/);
        if (match) {
          budgetValue = parseFloat(match[0].replace(/,/g, ''));
        }
      }

      const inquiryData = {
        projectName: product.title,
        scope: form.message,
        budget: budgetValue,
        timeline: form.timeline,
        contactPhone: form.phone,
        company: form.company,
        contactName: form.name,
        contactEmail: form.email,
      };

      await productsApi.submitInquiry(inquiryData);
      setRefNumber(generateRef(product.category === 'consultancy' ? 'CON' : product.category === 'development' ? 'DEV' : 'TRN'));
    } catch (err) {
      console.error('Failed to submit inquiry:', err);
      setErrors(prev => ({ ...prev, submit: err.message || t('productDetail.errors.submit') || 'Failed to submit inquiry' }));
    } finally {
      setSubmitting(false);
    }
  };

  const backLink = product.category === 'development' ? '/products' : '/services';
  const backLabel = product.category === 'development' ? t('productDetail.backProducts') : t('productDetail.backServices');

  if (refNumber) return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <ConfirmScreen
          title={t('productDetail.confirmTitle')}
          message={t('productDetail.confirmMessage', { title: product.title })}
          refNumber={refNumber}
          links={[{ label: `← ${backLabel}`, to: backLink, primary: false }, { label: t('productDetail.viewMore'), to: backLink, primary: true }]}
        />
      </div>
    </div>
  );

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <Link to={backLink} className="btn btn-ghost btn-sm mb-24">
          <ArrowLeft size={15} /> {backLabel}
        </Link>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 420px', gap: 40, alignItems: 'start', overflow: 'visible' }}>
          <div>
            <div style={{ marginBottom: 12 }}>
              <span className={`badge ${product.category === 'consultancy' ? 'badge-teal' : product.category === 'development' ? 'badge-sky' : 'badge-slate'}`}>
                {t(`productDetail.categories.${product.category}`, { defaultValue: product.category })}
              </span>
            </div>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 16, lineHeight: 1.2 }}>
              {product.title}
            </h1>
            <div style={{ display: 'flex', gap: 20, marginBottom: 28, flexWrap: 'wrap' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#a78bfa', fontWeight: 600 }}>
                <Tag size={14} /> {product.price}
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#94a3b8' }}>
                <Clock size={14} /> {product.duration}
              </div>
            </div>

            <div className="card" style={{ padding: '28px' }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>{t('productDetail.about')}</h3>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8, marginBottom: 24 }}>{product.description}</p>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>{t('productDetail.description')}</p>
            </div>

            <div className="card" style={{ padding: '28px', marginTop: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>{t('productDetail.included')}</h3>
              {[
                t('productDetail.features.scoping'),
                t('productDetail.features.lead'),
                t('productDetail.features.updates'),
                t('productDetail.features.deliverables'),
                t('productDetail.features.support'),
              ].map(item => (
                <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <CheckCircle size={15} color="var(--teal-500)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{item}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
              {product.tags.map(tag => (
                <span key={tag} style={{
                  padding: '5px 14px', background: 'rgba(124,58,237,0.08)',
                  borderRadius: 100, fontSize: '0.8rem', color: '#a78bfa', fontWeight: 500,
                  border: '1px solid rgba(124,58,237,0.2)',
                }}>{tag}</span>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '32px', position: 'sticky', top: 96 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--purple-300)', marginBottom: 24 }}>
              {t(`productDetail.formTitles.${product.category}`, { defaultValue: t('productDetail.formTitles.default') })}
            </h3>
            <form onSubmit={handleSubmit} noValidate>
              {errors.submit && (
                <div style={{ padding: '12px 16px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 8, color: '#dc2626', fontSize: '0.88rem', marginBottom: 16 }}>
                  {errors.submit}
                </div>
              )}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'name', label: `${t('productDetail.fullName')} *`, placeholder: t('productDetail.namePlaceholder'), type: 'text' },
                  { key: 'email', label: `${t('productDetail.email')} *`, placeholder: t('productDetail.emailPlaceholder'), type: 'email' },
                  { key: 'company', label: t('productDetail.company'), placeholder: t('productDetail.companyPlaceholder'), type: 'text' },
                  { key: 'phone', label: t('productDetail.phone'), placeholder: '+251 9XX XXX XXX', type: 'tel' },
                ].map(({ key, label, placeholder, type }) => (
                  <div key={key} className="form-group">
                    <label>{label}</label>
                    <input className={`input ${errors[key] ? 'error' : ''}`} type={type} placeholder={placeholder}
                      value={form[key]} onChange={e => setForm(p => ({ ...p, [key]: e.target.value }))} />
                    {errors[key] && <p className="error-msg mt-4">{errors[key]}</p>}
                  </div>
                ))}

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div className="form-group">
                    <label>{t('productDetail.budget')}</label>
                    <select className="select" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))}>
                      <option value="">{t('productDetail.select')}</option>
                      <option>{t('productDetail.budgetOptions.under')}</option>
                      <option>{t('productDetail.budgetOptions.mid')}</option>
                      <option>{t('productDetail.budgetOptions.high')}</option>
                      <option>{t('productDetail.budgetOptions.over')}</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>{t('productDetail.timeline')}</label>
                    <select className="select" value={form.timeline} onChange={e => setForm(p => ({ ...p, timeline: e.target.value }))}>
                      <option value="">{t('productDetail.select')}</option>
                      <option>{t('productDetail.timelineOptions.asap')}</option>
                      <option>{t('productDetail.timelineOptions.month')}</option>
                      <option>{t('productDetail.timelineOptions.oneToThree')}</option>
                      <option>{t('productDetail.timelineOptions.threeToSix')}</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>{t('productDetail.needs')} *</label>
                  <textarea className={`textarea ${errors.message ? 'error' : ''}`} rows={4} placeholder={t('productDetail.needsPlaceholder')}
                    value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
                  {errors.message && <p className="error-msg mt-4">{errors.message}</p>}
                </div>

                <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center', marginTop: 8 }} disabled={submitting}>
                  {submitting ? t('productDetail.submitting') : t('productDetail.submit')}
                </button>
                <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
                  {t('productDetail.responseTime')}
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
