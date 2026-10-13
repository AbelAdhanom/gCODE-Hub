import { useState, useEffect } from 'react';
import { CheckCircle, Target, Eye, Heart } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { publicApi } from '../../services/publicApi';
import aboutImage from '../../assets/reference/about.webp';
import gallery1 from '../../assets/reference/gallery-1.webp';
import gallery2 from '../../assets/reference/gallery-2.webp';

export default function AboutPage() {
  const { t, i18n } = useTranslation();
  const pillars = [
    { icon: Target, title: t('about.mission', 'Our Mission'), color: '#8b5cf6', text: t('about.missionText', 'Offer cutting-edge training for individuals and organizations, Develop innovative software solutions, Bridge the digital divide through access and empowerment, Support holistic development through tech & personal growth.') },
    { icon: Eye, title: t('about.vision', 'Our Vision'), color: 'var(--sky-500)', text: t('about.visionText', 'To be the premier provider of technology-driven solutions for business and personal development within the nation.') },
    { icon: Heart, title: t('about.motto', 'Motto'), color: '#8b5cf6', text: t('about.mottoText', '" Pioneering the path to tomorrow "') },
  ];
  const [form, setForm] = useState({ name: '', email: '', organisation: '', message: '', type: '' });
  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);
  const [teamMembers, setTeamMembers] = useState([]);

  useEffect(() => {
    async function loadTeamMembers() {
      try {
        const members = await publicApi.getTeam();
        if (Array.isArray(members)) {
          setTeamMembers(members);
        }
      } catch (err) {
        console.error('Failed to load team members:', err);
        setTeamMembers([]);
      }
    }
    loadTeamMembers();
  }, [i18n.language]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Name is required';
    if (!form.email.match(/^[^\s@]+@[^\s@]+\.[^\s@]+$/)) e.email = 'Valid email required';
    if (!form.message.trim() || form.message.length < 20) e.message = 'Please share a bit more (20+ characters)';
    return e;
  };

  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const e2 = validate();
    if (Object.keys(e2).length) { setErrors(e2); return; }
    
    setSubmitting(true);
    try {
      const finalMessage = `From: ${form.name} (${form.email})\nOrganisation: ${form.organisation || 'N/A'}\n\n${form.message}`;
      
      await publicApi.sendCommunication({
        subject: `${form.type ? form.type.toUpperCase() : 'GENERAL'} Enquiry from ${form.name}`,
        category: form.type || 'general',
        message: finalMessage
      });
      setSubmitted(true);
      setErrors({});
    } catch (err) {
      console.error('Failed to submit message:', err);
      setErrors({ submit: 'Failed to send message. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="wave-bg" style={{ paddingTop: 32 }}>
      <div className="page-container">
        {/* Header */}
        <div className="page-header text-center" style={{ maxWidth: 640, margin: '0 auto 40px' }}>
          <div className="badge badge-teal mb-16">{t('about.badge', 'About Us')}</div>
          <h1 className="page-title">{t('about.title', 'Built on expertise, powered by purpose')}</h1>
          <p className="page-subtitle" style={{ margin: '0 auto' }}>
            {t('about.subtitle', 'We are a technology, consultancy, and learning company founded to close the gap between ambition and execution for organisations across Ethiopia and the wider region.')}
          </p>
        </div>

        {/* Mission / Vision / Values */}
        <div className="grid-3 stagger mb-32">
          {pillars.map(({ icon: Icon, title, color, text }) => (
            <div key={title} className="card" style={{ padding: '32px 28px' }}>
              <div style={{
                width: 52, height: 52, borderRadius: 16,
                background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 20,
              }}>
                <Icon size={24} color={color} />
              </div>
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.15rem', color: 'var(--purple-300)', marginBottom: 12 }}>{title}</h3>
              <p style={{ color: '#94a3b8', lineHeight: 1.75, fontSize: '0.9rem' }}>{text}</p>
            </div>
          ))}
        </div>

        {/* Story Section */}
        <div className="divider" />
        <div className="about-story" style={{ display: 'grid', gridTemplateColumns: 'minmax(0, 1fr) minmax(0, 1fr)', gap: 40, alignItems: 'stretch', margin: '48px 0' }}>
          <div className="about-story-copy" style={{ background: '#ffffff', border: '1px solid #e5e7eb', borderRadius: 'var(--radius-xl)', padding: 'clamp(24px, 4vw, 40px)', boxShadow: '0 8px 24px rgba(3,3,89,0.06)' }}>
            <div className="badge badge-sky mb-16">{t('about.storyBadge', 'Our Story')}</div>
            <h2 style={{ fontFamily: 'var(--font-body, Inter, system-ui, sans-serif)', fontSize: 'clamp(1.5rem, 3vw, 1.9rem)', fontWeight: 800, color: '#03035b', marginBottom: 20, lineHeight: 1.3 }}>
              {t('about.storyTitle', 'A decade of building what matters')}
            </h2>
            <p style={{ color: '#334155', lineHeight: 1.8, marginBottom: 16 }}>
              {t('about.storyP1', 'gCODE Technologies is a legally registered technology company based in Debre Birhan, Ethiopia, on January 2024 specializing in software development, digital transformation, and innovation-based consultancy services. gCODE Technologies was founded with a vision to bridge the gap between technology, academia, and industry through an integrated organizational structure that delivers practical digital solutions, skill-building programs, and enterprise support initiatives aimed at fostering innovation and sustainable development. Since its establishment, gCODE Technologies has worked with governmental and private organizations, enterprises, and public offices, providing solutions that like software systems, digital market strategies, and business process improvement frameworks')}
            </p>
            <p style={{ color: '#334155', lineHeight: 1.8, marginBottom: 0 }}>
              {t('about.storyP2', 'It is dedicated to delivering cutting-edge digital solutions, training, and consultancy services. The company focuses on driving digital transformation through software development, system integration, IT consultancy, and capacity-building programs tailored to public, private, and development sectors.')}
            </p>
          </div>
          <div className="about-story-image-wrap">
            <img
              src={aboutImage}
              alt="gCODE Technologies team in the workplace"
              className="about-story-image"
              loading="lazy"
            />
          </div>
        </div>

        {/* Visual Story */}
        <section className="about-photo-gallery" aria-labelledby="about-gallery-title">
          <div className="about-photo-gallery__head">
            <div>
              <div className="badge badge-teal mb-16">{t('about.galleryBadge', 'Our Work & Community')}</div>
              <h2 id="about-gallery-title" className="section-title">{t('about.galleryTitle', 'People, products and progress')}</h2>
              <p className="page-subtitle">{t('about.gallerySubtitle', 'A closer look at the people and work behind gCODE Technologies.')}</p>
            </div>
          </div>
          <div className="about-photo-gallery__grid">
            <figure className="about-photo-gallery__item">
              <img src={gallery1} alt="gCODE Technologies team meeting" loading="lazy" />
              <figcaption>{t('about.galleryFig1', 'Collaboration that turns ideas into systems.')}</figcaption>
            </figure>
            <figure className="about-photo-gallery__item">
              <img src={gallery2} alt="gCODE Technologies training and community event" loading="lazy" />
              <figcaption>{t('about.galleryFig2', 'Learning, community and digital growth.')}</figcaption>
            </figure>
          </div>
        </section>

        {/* Team */}
        <div className="divider" />
        <div style={{ margin: '48px 0' }}>
          <div className="text-center mb-32">
            <div className="badge badge-teal mb-16">{t('about.teamBadge', 'The Team')}</div>
            <h2 className="section-title">{t('about.teamTitle', 'Our Team')}</h2>
          </div>
          <div className="grid-4 stagger">
            {teamMembers.map(member => (
              <div key={member.id} className="card" style={{ padding: '28px 24px', textAlign: 'center' }}>
                <div style={{
                  width: 64, height: 64, borderRadius: '50%',
                  background: 'linear-gradient(135deg, var(--purple-500), var(--purple-400))',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  margin: '0 auto 16px',
                  fontSize: '1.1rem', fontWeight: 700, color: 'white',
                  boxShadow: '0 4px 16px rgba(124,58,237,0.25)',
                }}>
                  {member.initials}
                </div>
                <h4 style={{ fontWeight: 700, color: 'var(--purple-300)', marginBottom: 4, fontSize: '0.95rem' }}>{member.name}</h4>
                <p style={{ fontSize: '0.78rem', color: '#a78bfa', fontWeight: 600, marginBottom: 12 }}>{member.role}</p>
                <p style={{ fontSize: '0.82rem', color: '#94a3b8', lineHeight: 1.6 }}>{member.bio}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Contact / Feedback Form */}
        <div className="divider" />
        <div style={{ maxWidth: 640, margin: '48px auto 0' }}>
          <div className="text-center mb-32">
            <div className="badge badge-sky mb-16">Get in Touch</div>
            <h2 className="section-title">We'd love to hear from you</h2>
            <p className="page-subtitle" style={{ margin: '8px auto 0', fontSize: '0.95rem' }}>
              Whether it's a question, a partnership enquiry, or feedback on our work — drop us a note.
            </p>
          </div>

          {submitted ? (
            <div className="card" style={{ padding: '40px', textAlign: 'center' }}>
              <CheckCircle size={48} color="var(--teal-500)" style={{ margin: '0 auto 16px' }} />
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: '1.4rem', color: 'var(--purple-300)', marginBottom: 8 }}>Message received!</h3>
              <p style={{ color: '#94a3b8' }}>Thank you for reaching out. A member of our team will get back to you within 1–2 business days.</p>
              <button className="btn btn-primary mt-24" onClick={() => { setSubmitted(false); setForm({ name: '', email: '', organisation: '', message: '', type: '' }); }}>
                Submit
              </button>
            </div>
          ) : (
            <form className="card" style={{ padding: 'clamp(20px,5vw,40px)' }} onSubmit={handleSubmit} noValidate>
              <div className="about-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
                <div className="form-group">
                  <label>{t('about.form.fullName', 'Full Name *')}</label>
                  <input className={`input ${errors.name ? 'error' : ''}`} value={form.name}
                    onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="Abel Adhanom" />
                  {errors.name && <p className="error-msg mt-4">{errors.name}</p>}
                </div>
                <div className="form-group">
                  <label>{t('about.form.email', 'Email Address *')}</label>
                  <input className={`input ${errors.email ? 'error' : ''}`} type="email" value={form.email}
                    onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="abel@gmail.com" />
                  {errors.email && <p className="error-msg mt-4">{errors.email}</p>}
                </div>
              </div>
              <div className="about-form-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20, marginTop: 20 }}>
                <div className="form-group">
                  <label>{t('about.form.org', 'Organisation')}</label>
                  <input className="input" value={form.organisation}
                    onChange={e => setForm(p => ({ ...p, organisation: e.target.value }))} placeholder="Your company" />
                </div>
                <div className="form-group">
                  <label>{t('about.form.enquiry', 'Enquiry Type')}</label>
                  <select className="select" value={form.type}
                    onChange={e => setForm(p => ({ ...p, type: e.target.value }))}>
                    <option value="">Select…</option>
                    <option value="general">General Enquiry</option>
                    <option value="services">Services</option>
                    <option value="partnership">Partnership</option>
                    <option value="feedback">Feedback</option>
                    <option value="media">Media</option>
                  </select>
                </div>
              </div>
              <div className="form-group mt-20">
                <label>{t('about.form.message', 'Message *')}</label>
                <textarea className={`textarea ${errors.message ? 'error' : ''}`} rows={5} value={form.message}
                  onChange={e => setForm(p => ({ ...p, message: e.target.value }))}
                  placeholder="Tell us what's on your mind…" style={{ minHeight: 130 }} />
                {errors.message && <p className="error-msg mt-4">{errors.message}</p>}
              </div>
              {errors.submit && <div style={{ color: '#ef4444', padding: '12px', background: '#fef2f2', borderRadius: '6px', marginTop: '16px', fontSize: '0.9rem' }}>{errors.submit}</div>}
              <button type="submit" className="btn btn-primary w-full mt-24" style={{ justifyContent: 'center' }} disabled={submitting}>
                {submitting ? 'Submitting...' : t('about.form.submit', 'Submit')}
              </button>
            </form>
          )}
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .about-story {
            grid-template-columns: 1fr !important;
            gap: 32px !important;
            margin: 32px 0 !important;
          }
          .about-story-image-wrap,
          .about-story-image {
            min-height: 320px;
          }
          .about-form-grid {
            grid-template-columns: 1fr !important;
          }
        }
        @media (max-width: 480px) {
          .about-story {
            margin: 24px 0 !important;
          }
        }
      `}</style>
    </div>
  );
}
