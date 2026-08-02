import { useState } from 'react';
import { publicApi } from '../services/publicApi';
import Button from '../components/common/Button';
import Alert from '../components/common/Alert';

const CATEGORIES = [
  { value: '', label: 'Select a topic (optional)' },
  { value: 'general', label: 'General enquiry' },
  { value: 'training', label: 'Training programmes' },
  { value: 'consultancy', label: 'IT Consultancy' },
  { value: 'software', label: 'Software development' },
  { value: 'partnership', label: 'Partnership' },
  { value: 'other', label: 'Other' },
];

const INITIAL_FORM = { fullName: '', email: '', subject: '', category: '', message: '' };

export default function Contact() {
  const [form, setForm] = useState(INITIAL_FORM);
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(null);
  const [error, setError] = useState(null);

  function handleChange(e) {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    setSuccess(null);

    try {
      const result = await publicApi.submitContact(form);
      setSuccess(result.message);
      setForm(INITIAL_FORM);
    } catch (err) {
      setError(err.message || 'Something went wrong. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="page page--contact">
      <header className="page__hero">
        <h1>Contact us</h1>
        <p>Have a question or project in mind? Fill in the form and we'll get back to you within 1–2 business days.</p>
      </header>

      <div className="contact__layout">
        {/* Contact form */}
        <section className="contact__form-section">
          {success && (
            <Alert variant="success" role="status">
              {success}
            </Alert>
          )}
          {error && (
            <Alert variant="error" role="alert">
              {error}
            </Alert>
          )}

          <form onSubmit={handleSubmit} className="form" noValidate>
            <div className="form__row">
              <div className="form__group">
                <label htmlFor="contact-fullName" className="form__label">
                  Full name <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-fullName"
                  name="fullName"
                  type="text"
                  className="form__input"
                  value={form.fullName}
                  onChange={handleChange}
                  required
                  autoComplete="name"
                  aria-required="true"
                />
              </div>

              <div className="form__group">
                <label htmlFor="contact-email" className="form__label">
                  Email address <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  className="form__input"
                  value={form.email}
                  onChange={handleChange}
                  required
                  autoComplete="email"
                  aria-required="true"
                />
              </div>
            </div>

            <div className="form__row">
              <div className="form__group">
                <label htmlFor="contact-subject" className="form__label">
                  Subject <span aria-hidden="true">*</span>
                </label>
                <input
                  id="contact-subject"
                  name="subject"
                  type="text"
                  className="form__input"
                  value={form.subject}
                  onChange={handleChange}
                  required
                  aria-required="true"
                />
              </div>

              <div className="form__group">
                <label htmlFor="contact-category" className="form__label">Topic</label>
                <select
                  id="contact-category"
                  name="category"
                  className="form__input"
                  value={form.category}
                  onChange={handleChange}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.value} value={c.value}>{c.label}</option>
                  ))}
                </select>
              </div>
            </div>

            <div className="form__group">
              <label htmlFor="contact-message" className="form__label">
                Message <span aria-hidden="true">*</span>
              </label>
              <textarea
                id="contact-message"
                name="message"
                className="form__input form__textarea"
                value={form.message}
                onChange={handleChange}
                required
                rows={6}
                aria-required="true"
              />
            </div>

            <Button type="submit" variant="primary" disabled={submitting}>
              {submitting ? 'Sending…' : 'Send message'}
            </Button>
          </form>
        </section>

        {/* Contact info */}
        <aside className="contact__info">
          <h2>Get in touch</h2>
          <dl className="contact__details">
            <dt>📍 Address</dt>
            <dd>Bole Road, Addis Ababa, Ethiopia</dd>
            <dt>📞 Phone</dt>
            <dd><a href="tel:+251900000000">+251 900 000 000</a></dd>
            <dt>✉️ Email</dt>
            <dd><a href="mailto:info@gcodehub.et">info@gcodehub.et</a></dd>
            <dt>🕐 Hours</dt>
            <dd>Mon – Fri, 8:30 am – 5:30 pm EAT</dd>
          </dl>
        </aside>
      </div>
    </div>
  );
}
