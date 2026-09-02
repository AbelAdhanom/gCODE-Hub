import { useState, useEffect } from 'react';
import { useParams, Link, Navigate } from 'react-router-dom';
import { ArrowLeft, CheckCircle, Clock, Tag } from 'lucide-react';
import { productsApi } from '../../services/productsApi';
import { servicesApi } from '../../services/servicesApi';
import ConfirmScreen from '../../components/common/ConfirmScreen';
import { generateRef } from '../../utils';
import { useAuth } from '../../hooks/useAuth';

const formTitles = { consultancy: 'Request a Consultation', development: 'Submit a Dev Enquiry', training: 'Training Enquiry' };
const categoryLabels = { consultancy: 'Consultancy', development: 'Development', training: 'Training' };

function formatPrice(item) {
  if (item.price != null) {
    const amount = Number(item.price).toLocaleString();
    return `From ${amount} ${item.currency === 'ETB' ? 'Birr' : item.currency || 'Birr'}`;
  }
  return 'Contact us';
}

function mapApiItem(item, kind) {
  const categorySlug = kind === 'product'
    ? (item.category?.slug || 'development')
    : ((item.category?.slug || '').includes('training') ? 'training' : 'consultancy');

  return {
    id: item.id,
    slug: item.slug,
    category: categorySlug,
    title: item.name,
    description: item.description || '',
    price: kind === 'product' ? formatPrice(item) : 'Contact us',
    duration: '—',
    tags: item.tags || [],
  };
}

export default function ProductDetailPage() {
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
            setProduct(mapApiItem(response.data, 'product'));
            return;
          }
        } catch {
          // Try services next
        }

        const response = await servicesApi.getServiceBySlug(slug);
        if (response?.data) {
          setProduct(mapApiItem(response.data, 'service'));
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
  }, [slug]);

  if (loading) {
    return (
      <div className="wave-bg" style={{ paddingTop: 32 }}>
        <div className="page-container" style={{ textAlign: 'center', padding: '60px 0', color: '#64748b' }}>
          <p>Loading...</p>
        </div>
      </div>
    );
  }

  if (notFound || !product) return <Navigate to="/products" replace />;

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.message.trim()) e.message = 'Please describe your needs';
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
      alert('Failed to submit enquiry: ' + (err.message || 'Please try again'));
    } finally {
      setSubmitting(false);
    }
  };

  const backLink = product.category === 'development' ? '/products' : '/services';
  const backLabel = product.category === 'development' ? 'Back to Products' : 'Back to Services';

  if (refNumber) return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        <ConfirmScreen
          title="Enquiry Submitted"
          message={`Thank you for your interest in "${product.title}". Our team will review your enquiry and respond within 1–2 business days.`}
          refNumber={refNumber}
          links={[{ label: `← ${backLabel}`, to: backLink, primary: false }, { label: 'View More', to: backLink, primary: true }]}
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
                {categoryLabels[product.category] || product.category}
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
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>About This Service</h3>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8, marginBottom: 24 }}>{product.description}</p>
              <p style={{ color: '#cbd5e1', lineHeight: 1.8 }}>
                Our team brings deep domain experience to every engagement. We work closely with your stakeholders to ensure outcomes are practical, measurable, and aligned with your business goals.
              </p>
            </div>

            <div className="card" style={{ padding: '28px', marginTop: 20 }}>
              <h3 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 14 }}>What's Included</h3>
              {[
                'Initial scoping and requirements workshop',
                'Dedicated project lead and point of contact',
                'Regular progress updates and status reports',
                'Final deliverables with comprehensive documentation',
                '30-day post-delivery support window',
              ].map(item => (
                <div key={item} style={{ display: 'flex', gap: 10, alignItems: 'flex-start', marginBottom: 12 }}>
                  <CheckCircle size={15} color="var(--teal-500)" style={{ marginTop: 3, flexShrink: 0 }} />
                  <span style={{ color: '#cbd5e1', fontSize: '0.9rem' }}>{item}</span>
                </div>
              ))}
            </div>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, marginTop: 20 }}>
              {product.tags.map(t => (
                <span key={t} style={{
                  padding: '5px 14px', background: 'rgba(124,58,237,0.08)',
                  borderRadius: 100, fontSize: '0.8rem', color: '#a78bfa', fontWeight: 500,
                  border: '1px solid rgba(124,58,237,0.2)',
                }}>{t}</span>
              ))}
            </div>
          </div>

          <div className="card" style={{ padding: '32px', position: 'sticky', top: 96 }}>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', color: 'var(--purple-300)', marginBottom: 24 }}>
              {formTitles[product.category] || 'Submit an Enquiry'}
            </h3>
            <form onSubmit={handleSubmit} noValidate>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                {[
                  { key: 'name', label: 'Full Name *', placeholder: 'Abel Adhanom', type: 'text' },
                  { key: 'email', label: 'Email Address *', placeholder: 'abela@gmail.com', type: 'email' },
                  { key: 'company', label: 'Company / Organisation', placeholder: 'Acme Corp', type: 'text' },
                  { key: 'phone', label: 'Phone Number', placeholder: '+251 9XX XXX XXX', type: 'tel' },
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
                    <label>Budget Range</label>
                    <select className="select" value={form.budget} onChange={e => setForm(p => ({ ...p, budget: e.target.value }))}>
                      <option value="">Select…</option>
                      <option>Under 5,000 Birr</option>
                      <option>5,000 – 20,000 Birr</option>
                      <option>20,000 – 50,000 Birr</option>
                      <option>Over 50,000 Birr</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Timeline</label>
                    <select className="select" value={form.timeline} onChange={e => setForm(p => ({ ...p, timeline: e.target.value }))}>
                      <option value="">Select…</option>
                      <option>ASAP</option>
                      <option>Within 1 month</option>
                      <option>1–3 months</option>
                      <option>3–6 months</option>
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label>What do you need? *</label>
                  <textarea className={`textarea ${errors.message ? 'error' : ''}`} rows={4} placeholder="Describe your project or requirements…"
                    value={form.message} onChange={e => setForm(p => ({ ...p, message: e.target.value }))} />
                  {errors.message && <p className="error-msg mt-4">{errors.message}</p>}
                </div>

                <button type="submit" className="btn btn-primary w-full" style={{ justifyContent: 'center', marginTop: 8 }} disabled={submitting}>
                  {submitting ? 'Submitting…' : 'Submit Enquiry'}
                </button>
                <p style={{ fontSize: '0.75rem', color: '#64748b', textAlign: 'center' }}>
                  We respond within 1–2 business days
                </p>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
