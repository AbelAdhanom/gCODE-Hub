import { useEffect, useState } from 'react';
import { ArrowLeft, CalendarDays, Save, Image as ImageIcon, CreditCard, Tag, Users, CheckCircle2, AlertCircle } from 'lucide-react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import PageHeader from '../../components/common/PageHeader';
import UploadZone from '../../components/common/UploadZone';
import { eventsApi } from '../../services/eventsApi';

const initial = {
  title: '',
  description: '',
  date: '',
  endDate: '',
  location: '',
  capacity: '100',
  pricingType: 'free', // 'free' | 'paid'
  fee: 'Free',
  feeAmount: '',
  status: 'draft',
  image: '',
  imageFile: null,
};

const unwrapOne = (r) => r?.data?.data ?? r?.data ?? r;

const normalizeEvent = (data) => {
  const parsedFeeAmount = typeof data.feeAmount === 'number'
    ? data.feeAmount
    : (data.fee && data.fee.toLowerCase().includes('etb')
      ? parseInt(data.fee.replace(/\D/g, ''), 10) || ''
      : '');
  const isPaid = (parsedFeeAmount && Number(parsedFeeAmount) > 0) || (data.fee && data.fee.toLowerCase() !== 'free' && data.fee.toLowerCase().includes('etb'));

  return {
    title: data.title ?? '',
    description: data.description ?? '',
    date: data.startsAt ?? data.date ?? '',
    endDate: data.endsAt ?? data.endDate ?? '',
    location: data.location ?? '',
    capacity: data.capacity !== null && data.capacity !== undefined ? String(data.capacity) : '100',
    pricingType: isPaid ? 'paid' : 'free',
    fee: isPaid ? (data.fee || `ETB ${parsedFeeAmount}`) : 'Free',
    feeAmount: isPaid ? (parsedFeeAmount || '') : '',
    status: data.isPublished ? 'published' : (data.status === 'cancelled' ? 'cancelled' : 'draft'),
    image: data.imageUrl ?? data.image ?? '',
    imageFile: null,
  };
};

export default function EventFormPage() {
  const { id } = useParams();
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
      .catch((e) => setError(e.message || 'Unable to load event.'))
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
      setError('Event title is required.');
      return;
    }

    if (form.pricingType === 'paid') {
      const amt = parseFloat(form.feeAmount);
      if (!amt || isNaN(amt) || amt <= 0) {
        setError('Please enter a valid ticket fee amount (greater than 0 ETB) for this paid event.');
        return;
      }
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

      const isPaid = form.pricingType === 'paid';
      const feeAmount = isPaid ? (parseFloat(form.feeAmount) || 0) : 0;
      const fee = isPaid ? (form.fee?.trim() || `ETB ${feeAmount}`) : 'Free';
      const capacity = form.capacity ? parseInt(form.capacity, 10) : 100;

      const formData = {
        title: form.title.trim(),
        description: form.description,
        date: form.date,
        endDate: form.endDate,
        location: form.location,
        status: form.status,
        capacity: capacity,
        fee: fee,
        feeAmount: feeAmount,
        pricingType: form.pricingType,
        isFree: !isPaid,
        image: finalImage,
      };

      if (edit) {
        await eventsApi.update(id, formData);
      } else {
        await eventsApi.create(formData);
      }
      navigate('/events');
    } catch (err) {
      setError(err.message || 'Unable to save event.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="admin-page admin-content-page">
      <div className="page-container">
        <PageHeader
          badge={{ label: edit ? 'EDIT EVENT' : 'NEW EVENT', className: 'badge-orange' }}
          title={edit ? 'Edit Event' : 'Create Event'}
          subtitle="Keep event information clear, accurate, and ready for publication."
        >
          <Link to="/events" className="btn btn-ghost">
            <ArrowLeft size={16} /> Back to Events
          </Link>
        </PageHeader>

        {error && <div className="admin-alert admin-alert--error">{error}</div>}

        {loading ? (
          <div className="admin-empty-state">
            <div className="spinner" />
            <p>Loading event…</p>
          </div>
        ) : (
          <form className="editor-card" onSubmit={submit}>
            <div className="editor-heading">
              <div className="content-icon"><CalendarDays size={19} /></div>
              <div>
                <h2>Event details</h2>
                <p>Information displayed to visitors on the public website.</p>
              </div>
            </div>

            <div className="form-grid">
              <div className="form-group full">
                <label>Event title *</label>
                <input
                  className="input"
                  name="title"
                  value={form.title}
                  onChange={change}
                  placeholder="e.g. Digital Transformation Workshop"
                  required
                />
              </div>

              {/* Admission & Pricing Model Selection - Free vs Paid */}
              <div className="form-group full" style={{
                background: '#f8fafc',
                border: '1.5px solid #e2e8f0',
                borderRadius: '12px',
                padding: '20px 22px',
                marginTop: '4px',
                marginBottom: '8px'
              }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '14px', flexWrap: 'wrap', gap: 10 }}>
                  <div>
                    <label style={{ fontSize: '0.98rem', fontWeight: 700, color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: 8 }}>
                      <CreditCard size={18} style={{ color: '#6366f1' }} />
                      Event Pricing & Admission Type *
                    </label>
                    <p style={{ margin: '4px 0 0 0', fontSize: '0.82rem', color: '#64748b' }}>
                      Choose whether this event is free or requires attendees to pay a registration fee.
                    </p>
                  </div>
                  <span style={{
                    fontSize: '0.78rem',
                    fontWeight: 700,
                    padding: '5px 12px',
                    borderRadius: '20px',
                    background: form.pricingType === 'paid' ? '#f5f3ff' : '#ecfdf5',
                    color: form.pricingType === 'paid' ? '#6d28d9' : '#059669',
                    border: `1px solid ${form.pricingType === 'paid' ? '#ddd6fe' : '#a7f3d0'}`
                  }}>
                    {form.pricingType === 'paid' ? '💳 Paid / Ticketed Event' : '🎟️ Free Admission'}
                  </span>
                </div>

                <div style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '14px',
                  marginBottom: form.pricingType === 'paid' ? '18px' : '0'
                }}>
                  {/* FREE ADMISSION OPTION */}
                  <div
                    onClick={() => setForm(prev => ({ ...prev, pricingType: 'free', fee: 'Free', feeAmount: '' }))}
                    style={{
                      cursor: 'pointer',
                      padding: '16px 18px',
                      borderRadius: '10px',
                      border: `2px solid ${form.pricingType === 'free' ? '#10b981' : '#cbd5e1'}`,
                      background: form.pricingType === 'free' ? '#f0fdf4' : '#ffffff',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '14px',
                      boxShadow: form.pricingType === 'free' ? '0 4px 12px rgba(16, 185, 129, 0.12)' : 'none'
                    }}
                  >
                    <input
                      type="radio"
                      name="pricingType"
                      checked={form.pricingType === 'free'}
                      onChange={() => {}}
                      style={{ marginTop: '3px', accentColor: '#10b981', cursor: 'pointer', width: '18px', height: '18px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f172a', fontSize: '0.94rem' }}>
                        <Tag size={16} color="#059669" /> Free Admission
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.4 }}>
                        No ticket fee required. Visitors can register and reserve seats immediately for free.
                      </div>
                    </div>
                  </div>

                  {/* PAID ADMISSION OPTION */}
                  <div
                    onClick={() => setForm(prev => ({
                      ...prev,
                      pricingType: 'paid',
                      feeAmount: prev.feeAmount || '500',
                      fee: prev.fee && prev.fee !== 'Free' ? prev.fee : 'ETB 500'
                    }))}
                    style={{
                      cursor: 'pointer',
                      padding: '16px 18px',
                      borderRadius: '10px',
                      border: `2px solid ${form.pricingType === 'paid' ? '#6366f1' : '#cbd5e1'}`,
                      background: form.pricingType === 'paid' ? '#f5f3ff' : '#ffffff',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      alignItems: 'flex-start',
                      gap: '14px',
                      boxShadow: form.pricingType === 'paid' ? '0 4px 12px rgba(99, 102, 241, 0.12)' : 'none'
                    }}
                  >
                    <input
                      type="radio"
                      name="pricingType"
                      checked={form.pricingType === 'paid'}
                      onChange={() => {}}
                      style={{ marginTop: '3px', accentColor: '#6366f1', cursor: 'pointer', width: '18px', height: '18px' }}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 700, color: '#0f172a', fontSize: '0.94rem' }}>
                        <CreditCard size={16} color="#6366f1" /> Paid / Ticketed Event
                      </div>
                      <div style={{ fontSize: '0.82rem', color: '#64748b', marginTop: '4px', lineHeight: 1.4 }}>
                        Requires an admission/ticket fee. Attendees must complete payment (ETB) to confirm registration.
                      </div>
                    </div>
                  </div>
                </div>

                {/* Nested Configuration for Paid Event */}
                {form.pricingType === 'paid' && (
                  <div style={{
                    marginTop: '16px',
                    padding: '18px 20px',
                    background: '#ffffff',
                    borderRadius: '8px',
                    border: '1.5px solid #ddd6fe',
                    boxShadow: '0 2px 8px rgba(99, 102, 241, 0.06)'
                  }}>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                          Ticket Fee (ETB) *
                        </label>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                          <span style={{
                            position: 'absolute',
                            left: '12px',
                            fontWeight: 700,
                            fontSize: '0.85rem',
                            color: '#6366f1',
                            letterSpacing: '0.5px'
                          }}>ETB</span>
                          <input
                            type="number"
                            min="1"
                            step="1"
                            name="feeAmount"
                            value={form.feeAmount}
                            onChange={(e) => {
                              const val = e.target.value;
                              setForm(prev => ({
                                ...prev,
                                feeAmount: val,
                                fee: val ? `ETB ${val}` : ''
                              }));
                            }}
                            placeholder="e.g. 500"
                            required={form.pricingType === 'paid'}
                            style={{
                              width: '100%',
                              padding: '9px 12px 9px 52px',
                              borderRadius: '6px',
                              border: '1.5px solid #cbd5e1',
                              fontSize: '0.94rem',
                              fontWeight: 600,
                              color: '#0f172a'
                            }}
                          />
                        </div>
                        <small style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                          Fee charged per booked attendee seat.
                        </small>
                      </div>

                      <div>
                        <label style={{ display: 'block', fontSize: '0.84rem', fontWeight: 700, color: '#1e293b', marginBottom: '6px' }}>
                          Custom Badge / Tier Label (Optional)
                        </label>
                        <input
                          type="text"
                          name="fee"
                          value={form.fee}
                          onChange={change}
                          placeholder="e.g. Standard Pass / ETB 500"
                          style={{
                            width: '100%',
                            padding: '9px 12px',
                            borderRadius: '6px',
                            border: '1.5px solid #cbd5e1',
                            fontSize: '0.92rem',
                            color: '#0f172a'
                          }}
                        />
                        <small style={{ color: '#64748b', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>
                          Display text shown on public event cards (defaults to ETB {form.feeAmount || 0}).
                        </small>
                      </div>
                    </div>

                    <div style={{
                      marginTop: '14px',
                      padding: '10px 14px',
                      background: '#f8fafc',
                      borderRadius: '6px',
                      fontSize: '0.84rem',
                      color: '#4338ca',
                      display: 'flex',
                      alignItems: 'center',
                      gap: 8,
                      border: '1px solid #e0e7ff'
                    }}>
                      <CheckCircle2 size={16} />
                      <span>
                        Attendees booking this event will be charged <strong>ETB {form.feeAmount || 0}</strong> and provided payment instructions (Telebirr & CBE Birr).
                      </span>
                    </div>
                  </div>
                )}

                {/* Indicator for Free Event */}
                {form.pricingType === 'free' && (
                  <div style={{
                    marginTop: '12px',
                    padding: '10px 14px',
                    background: '#f0fdf4',
                    borderRadius: '6px',
                    fontSize: '0.83rem',
                    color: '#166534',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 8,
                    border: '1px solid #bbf7d0'
                  }}>
                    <CheckCircle2 size={16} />
                    <span>Free Admission: Attendees can RSVP or book tickets instantly without payment.</span>
                  </div>
                )}
              </div>

              <div className="form-group">
                <label>Start date</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="date"
                  value={form.date?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group">
                <label>End date</label>
                <input
                  className="input"
                  type="datetime-local"
                  name="endDate"
                  value={form.endDate?.slice?.(0, 16) || ''}
                  onChange={change}
                />
              </div>

              <div className="form-group">
                <label>Location / venue</label>
                <input
                  className="input"
                  name="location"
                  value={form.location}
                  onChange={change}
                  placeholder="Add venue or online location"
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Users size={16} style={{ color: '#6366f1' }} />
                  Total Capacity (Seats)
                </label>
                <input
                  className="input"
                  type="number"
                  min="1"
                  name="capacity"
                  value={form.capacity}
                  onChange={change}
                  placeholder="e.g. 100"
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
                  <option value="cancelled">Cancelled</option>
                </select>
              </div>

              {/* Image Upload Section */}
              <div className="form-group full" style={{ background: '#f8fafc', padding: '20px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontWeight: 600, color: '#030359' }}>
                  <ImageIcon size={18} />
                  Event Image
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
                      placeholder="https://example.com/event-image.jpg"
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
                <label>Description</label>
                <textarea
                  className="textarea editor-textarea"
                  name="description"
                  value={form.description}
                  onChange={change}
                  placeholder="Describe the event, agenda, audience, or other useful details…"
                />
              </div>
            </div>

            <div className="editor-actions">
              <Link to="/events" className="btn btn-ghost">Cancel</Link>
              <button className="btn btn-primary" disabled={saving}>
                <Save size={16} /> {saving ? 'Saving…' : 'Save Event'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}