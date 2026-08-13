import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, ChevronRight, Play, CheckCircle, Users, BookOpen, TrendingUp, Award, Globe, Star, Quote } from 'lucide-react';
import { vacancies, tenders, courses } from '../../data/mockData';
import { formatDate, daysUntil } from '../../utils';

const stats = [
  { value: '2,500+', label: 'Professionals Trained' },
  { value: '40+',    label: 'Corporate Clients' },
  { value: '10+',    label: 'Years of Excellence' },
  { value: '39',     label: 'Countries Reached' },
];

const solutions = [
  {
    icon: Users,
    color: '#030359',
    bg: 'rgba(3,3,89,0.12)',
    title: 'Enterprise Learning',
    desc: 'Workplace learning to upskill leaders and employees, powering the growth of your organisation.',
    to: '/products?cat=training',
    cta: 'Explore Enterprise',
  },
  {
    icon: TrendingUp,
    color: '#f27c22',
    bg: 'rgba(242,124,34,0.12)',
    title: 'Business Consulting',
    desc: 'Strategic consulting and IT advisory to drive digital transformation across your business.',
    to: '/products?cat=consultancy',
    cta: 'Explore Consulting',
  },
  {
    icon: BookOpen,
    color: '#030359',
    bg: 'rgba(16,185,129,0.12)',
    title: 'Professional Courses',
    desc: 'Open-enrolment programmes for entrepreneurs, managers and future workforce across Ethiopia.',
    to: '/courses',
    cta: 'Browse Courses',
  },
];

const testimonials = [
  {
    quote: 'The training sessions facilitated by gCODE Technologies were insightful and hands-on. Our staff and students gained practical digital skills in areas such as social media management, entrepreneurship, and professional readiness. Their approach bridged the gap between classroom knowledge and real-world application.',
    name: 'Getachew Mekuria',
    role: 'Academic Vice Dean, Computing College, Debre Berhan University',
    initials: 'Dr',
  },
  {
    quote: 'gCODE Technologies provided us with exceptional consultancy support during our enterprise digitization journey. Their team demonstrated deep understanding of both business processes and technology, helping us optimize our workflow and strengthen our market presence. The guidance we received was practical, data-driven, and immediately impactful.',
    name: 'Grma Deresegn.',
    role: 'General Manger, Dejeselam Trading Apartama S.C',
    initials: 'Mr',
  },
  {
    quote: 'Working with gCODE Technologies on our digital platform was a smooth and professional experience. From planning to deployment, their team maintained excellent communication and delivered a high-quality website tailored to our brand and customer needs. Their attention to detail and design thinking truly set them apart..',
    name: 'Tsegaw Hailu',
    role: 'Vice President of Directorate Board of Dejeselam Trading',
    initials: 'Mr',
  },
];

const partners = ['Debreberhan University', 'Dejeselam Training and Apatama S.C', 'TechTonic Trib', 'Canny', 'St. Yared'];

const heroSlides = [
  {
    image: 'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'gCODE-Hub • Digital Solutions',
    title: 'Technology that moves your organisation forward.',
    text: 'Discover practical technology, consulting, development and training services built for organisations in Ethiopia.',
    primary: 'Explore Services',
    to: '/services',
  },
  {
    image: 'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'gCODE-Hub • Business & Consulting',
    title: 'Build smarter. Grow with confidence.',
    text: 'Get strategic support, digital transformation and business solutions designed around your goals.',
    primary: 'View Services',
    to: '/services',
  },
  {
    image: 'https://images.unsplash.com/photo-1524178232363-1fb2b075b655?auto=format&fit=crop&w=1800&q=85',
    eyebrow: 'gCODE-Hub • Professional Learning',
    title: 'Learn practical skills for the future.',
    text: 'Explore professional courses and capacity-building programmes for individuals, teams and organisations.',
    primary: 'Browse Courses',
    to: '/courses',
  },
];


export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveSlide(current => (current + 1) % heroSlides.length);
    }, 5500);
    return () => window.clearInterval(timer);
  }, []);

  const goToSlide = index => setActiveSlide(index);
  const nextSlide = () => setActiveSlide(current => (current + 1) % heroSlides.length);
  const prevSlide = () => setActiveSlide(current => (current - 1 + heroSlides.length) % heroSlides.length);

  const featuredCourses = courses.filter(c => c.status === 'active').slice(0, 3);
  const recentVacancies = vacancies.slice(0, 3);

  return (
    <div className="home-page" style={{ background: '#fff', color: '#1f2937', fontFamily: 'var(--font-body)' }}>

      {/* ── HERO SLIDER ───────────────────────────────────────────── */}
      <section className="gcode-hero" style={{
        minHeight: 'calc(100vh - 68px)',
        padding: 0,
        background: '#030359',
        display: 'flex',
        alignItems: 'stretch',
      }}>
          <div
            className="gcode-hero-slider"
            style={{
              position: 'relative',
              minHeight: 'calc(100vh - 68px)',
              width: '100%',
              borderRadius: 0,
              overflow: 'hidden',
              background: '#030359',
            }}
          >
            {heroSlides.map((slide, index) => (
              <div
                key={slide.title}
                aria-hidden={index !== activeSlide}
                style={{
                  position: 'absolute',
                  inset: 0,
                  opacity: index === activeSlide ? 1 : 0,
                  transition: 'opacity .65s ease',
                  pointerEvents: index === activeSlide ? 'auto' : 'none',
                }}
              >
                <img
                  src={slide.image}
                  alt=""
                  style={{
                    position: 'absolute',
                    inset: 0,
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    transform: index === activeSlide ? 'scale(1.03)' : 'scale(1)',
                    transition: 'transform 6s ease',
                  }}
                  onError={e => { e.currentTarget.style.display = 'none'; }}
                />
                <div style={{
                  position: 'absolute',
                  inset: 0,
                  background: 'linear-gradient(90deg, rgba(3,3,89,.98) 0%, rgba(3,3,89,.86) 43%, rgba(3,3,89,.30) 100%)',
                }} />

                <div className="gcode-hero-content"
                  style={{
                  position: 'relative',
                  zIndex: 2,
                  minHeight: '100%',
                  maxWidth: 760,
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  padding: 'clamp(48px, 6vw, 72px) clamp(40px, 6vw, 100px) 110px',
                  color: '#fff',
                }}>
                  <div style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    width: 'fit-content',
                    gap: 8,
                    padding: '7px 14px',
                    marginBottom: 20,
                    borderRadius: 100,
                    background: 'rgba(242,124,34,.16)',
                    border: '1px solid rgba(242,124,34,.48)',
                    color: '#ffad6e',
                    fontSize: '.78rem',
                    fontWeight: 700,
                  }}>
                    <span style={{ width: 7, height: 7, borderRadius: '50%', background: '#f27c22' }} />
                    {slide.eyebrow}
                  </div>

                  <h1 style={{
                    fontFamily: 'var(--font-display)',
                    fontSize: 'clamp(2rem, 4.5vw, 3.5rem)',
                    lineHeight: 1.08,
                    color: '#fff',
                    marginBottom: 20,
                    maxWidth: 700,
                  }}>
                    {slide.title}
                  </h1>

                  <p style={{
                    maxWidth: 620,
                    color: 'rgba(255,255,255,.86)',
                    fontSize: 'clamp(.92rem, 1.8vw, 1.12rem)',
                    lineHeight: 1.75,
                    marginBottom: 32,
                  }}>
                    {slide.text}
                  </p>

                  <div style={{ display: 'flex', gap: 14, flexWrap: 'wrap' }}>
                    <Link
                      to={slide.to}
                      className="btn btn-primary"
                      style={{ padding: '14px 28px', fontSize: '0.95rem' }}
                    >
                      {slide.primary} <ArrowRight size={16} />
                    </Link>
                    <Link
                      to="/about"
                      style={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 8,
                        padding: '14px 28px',
                        borderRadius: 12,
                        border: '1px solid rgba(255,255,255,.30)',
                        color: '#fff',
                        textDecoration: 'none',
                        fontWeight: 600,
                        fontSize: '0.95rem',
                        background: 'rgba(255,255,255,.08)',
                        transition: 'background 0.2s',
                      }}
                    >
                      About gCODE
                    </Link>
                  </div>
                </div>
              </div>
            ))}

            {/* Slider controls */}
            <button
              type="button"
              onClick={prevSlide}
              aria-label="Previous slide"
              style={{
                position: 'absolute',
                zIndex: 4,
                left: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 48,
                height: 48,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,.28)',
                background: 'rgba(3,3,89,.55)',
                backdropFilter: 'blur(8px)',
                color: '#fff',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.2rem',
                transition: 'all 0.2s',
              }}
            >
              ‹
            </button>
            <button
              type="button"
              onClick={nextSlide}
              aria-label="Next slide"
              style={{
                position: 'absolute',
                zIndex: 4,
                right: 24,
                top: '50%',
                transform: 'translateY(-50%)',
                width: 48,
                height: 48,
                borderRadius: '50%',
                border: '1px solid rgba(255,255,255,.28)',
                background: 'rgba(3,3,89,.55)',
                backdropFilter: 'blur(8px)',
                color: '#fff',
                cursor: 'pointer',
                display: 'grid',
                placeItems: 'center',
                fontSize: '1.2rem',
                transition: 'all 0.2s',
              }}
            >
              ›
            </button>

            <div style={{
              position: 'absolute',
              zIndex: 5,
              left: '50%',
              bottom: 28,
              transform: 'translateX(-50%)',
              display: 'flex',
              gap: 8,
              padding: '8px 14px',
              borderRadius: 100,
              background: 'rgba(3,3,89,.55)',
              backdropFilter: 'blur(8px)',
            }}>
              {heroSlides.map((slide, index) => (
                <button
                  key={slide.title}
                  type="button"
                  onClick={() => goToSlide(index)}
                  aria-label={`Go to slide ${index + 1}`}
                  style={{
                    width: index === activeSlide ? 28 : 10,
                    height: 10,
                    padding: 0,
                    border: 0,
                    borderRadius: 100,
                    background: index === activeSlide ? '#f27c22' : 'rgba(255,255,255,.55)',
                    cursor: 'pointer',
                    transition: 'all .3s ease',
                  }}
                />
              ))}
            </div>
          </div>

        <style>{`
          @media (max-width: 700px) {
            .gcode-hero { padding: 0 !important; }
            .gcode-hero-slider { min-height: calc(100vh - 68px) !important; border-radius: 0 !important; }
            .gcode-hero-content { padding: 34px 24px 92px !important; justify-content: center !important; }
            .gcode-hero-content h1 { font-size: clamp(2rem, 10vw, 3rem) !important; }
            .gcode-hero-content p { font-size: .95rem !important; line-height: 1.6 !important; }
          }
        `}</style>
      </section>

      {/* ── PARTNER LOGOS STRIP ──────────────────────────────────── */}
      <section style={{ background: 'rgba(255,255,255,0.02)', borderTop: '1px solid rgba(255,255,255,0.06)', borderBottom: '1px solid rgba(255,255,255,0.06)', padding: '28px 24px' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <p style={{ textAlign: 'center', fontSize: '0.75rem', fontWeight: 700, letterSpacing: '0.12em', textTransform: 'uppercase', color: '#475569', marginBottom: 20 }}>
            Trusted by Ethiopia's leading organisations
          </p>
          <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '12px 32px' }}>
            {partners.map(p => (
              <span key={p} style={{
                fontSize: '0.875rem', fontWeight: 600, color: '#475569',
                padding: '6px 18px', borderRadius: 100,
                border: '1px solid rgba(255,255,255,0.07)',
                background: 'rgba(255,255,255,0.03)',
                transition: 'all 0.2s',
                cursor: 'default',
              }}
                onMouseEnter={e => { e.currentTarget.style.color = '#030359'; e.currentTarget.style.borderColor = 'rgba(3,3,89,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#475569'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
              >{p}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOLUTIONS ────────────────────────────────────────────── */}
      <section style={{ padding: '100px 24px', background: '#ffffff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(3,3,89,0.12)', border: '1px solid rgba(3,3,89,0.25)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#030359', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              What We Do
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: '#ffffff', marginBottom: 16, lineHeight: 1.2 }}>
              Learning Solutions Built for Africa
            </h2>
            <p style={{ fontSize: '1.05rem', color: '#64748b', maxWidth: 560, margin: '0 auto' }}>
              We deliver business learning programmes and technology solutions designed specifically for the Ethiopian and African context.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 28 }}>
            {solutions.map(({ icon: Icon, color, bg, title, desc, to, cta }) => (
              <div key={title} style={{
                background: '#fff', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 20, padding: 36, transition: 'all 0.3s ease',
                cursor: 'pointer', position: 'relative', overflow: 'hidden',
              }}
                onMouseEnter={e => {
                  e.currentTarget.style.borderColor = `${color}50`;
                  e.currentTarget.style.transform = 'translateY(-6px)';
                  e.currentTarget.style.boxShadow = `0 20px 60px rgba(0,0,0,0.4), 0 0 0 1px ${color}30`;
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)';
                  e.currentTarget.style.transform = 'translateY(0)';
                  e.currentTarget.style.boxShadow = 'none';
                }}
              >
                <div style={{ width: 56, height: 56, borderRadius: 16, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 24 }}>
                  <Icon size={26} color={color} />
                </div>
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: 'var(--purple-300)', marginBottom: 12 }}>{title}</h3>
                <p style={{ color: '#64748b', lineHeight: 1.7, marginBottom: 28, fontSize: '0.9rem' }}>{desc}</p>
                <Link to={to} style={{
                  display: 'inline-flex', alignItems: 'center', gap: 6,
                  color, fontWeight: 600, fontSize: '0.875rem', textDecoration: 'none',
                  transition: 'gap 0.2s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.gap = '10px'; }}
                  onMouseLeave={e => { e.currentTarget.style.gap = '6px'; }}
                >
                  {cta} <ChevronRight size={15} />
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── IMPACT NUMBERS ───────────────────────────────────────── */}
      <section style={{
        padding: '80px 24px',
        background: 'linear-gradient(135deg, rgba(3,3,89,0.12) 0%, rgba(242,124,34,0.08) 100%)',
        borderTop: '1px solid rgba(3,3,89,0.15)',
        borderBottom: '1px solid rgba(3,3,89,0.15)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 40, textAlign: 'center' }}>
            {[
              { n: '2,500+', l: 'Learners Trained', icon: '🎓' },
              { n: '40+',    l: 'Corporate Clients', icon: '🏢' },
              { n: '120+',   l: 'Projects Delivered', icon: '🚀' },
              { n: '98%',    l: 'Client Satisfaction', icon: '⭐' },
              { n: '10+',    l: 'Years in Ethiopia', icon: '📅' },
              { n: '6',      l: 'Service Categories', icon: '📚' },
            ].map(({ n, l, icon }) => (
              <div key={l}>
                <div style={{ fontSize: '1.8rem', marginBottom: 4 }}>{icon}</div>
                <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#030359', lineHeight: 1, marginBottom: 8 }}>{n}</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED COURSES ─────────────────────────────────────── */}
      <section style={{ padding: '100px 24px', background: '#ffffff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(242,124,34,0.1)', border: '1px solid rgba(242,124,34,0.2)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#f27c22', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
                Now Enrolling
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: 'var(--purple-300)', marginBottom: 8 }}>Featured Programmes</h2>
              <p style={{ color: '#64748b' }}>Open-enrolment courses starting soon across Ethiopia.</p>
            </div>
            <Link to="/courses" style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px',
              borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
              color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(3,3,89,0.4)'; e.currentTarget.style.color = '#030359'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8'; }}
            >
              View all programmes <ArrowRight size={14} />
            </Link>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: 24 }}>
            {featuredCourses.map(course => {
              const spots = course.capacity - course.enrolled;
              return (
                <Link key={course.id} to={`/courses/${course.id}`} style={{ textDecoration: 'none' }}>
                  <div style={{
                    background: 'rgba(26,21,53,0.7)', borderRadius: 20,
                    border: '1px solid rgba(255,255,255,0.07)', overflow: 'hidden',
                    transition: 'all 0.3s ease',
                  }}
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = 'rgba(3,3,89,0.4)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.4)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {/* Colour top bar */}
                    <div style={{ height: 4, background: 'linear-gradient(90deg, #030359, #f27c22)' }} />
                    <div style={{ padding: 28 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#030359', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{course.category}</span>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100,
                          background: spots > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                          color: spots > 0 ? '#6ee7b7' : '#fca5a5',
                        }}>
                          {spots > 0 ? `${spots} spots left` : 'Full'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: 'var(--purple-300)', marginBottom: 10, lineHeight: 1.3 }}>{course.title}</h3>
                      <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>{course.description.substring(0, 90)}…</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #030359, #030359)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                          {course.trainer.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{course.trainer}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <div>
                          <div style={{ fontWeight: 800, color: '#030359', fontSize: '1rem' }}>{course.price}</div>
                          <div style={{ fontSize: '0.72rem', color: '#475569' }}>{course.duration}</div>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#030359', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
                          Enroll Now <ArrowRight size={13} />
                        </span>
                      </div>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ─────────────────────────────────────────── */}
      <section style={{
        padding: '100px 24px',
        background: 'linear-gradient(180deg, #ffffff 0%, #ffffff 100%)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(3,3,89,0.12)', border: '1px solid rgba(3,3,89,0.25)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#030359', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              Impact Stories
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', 
            fontSize: 'clamp(1.8rem, 4vw, 2.4rem)',
               color: 'var(--purple-300)', 
               marginBottom: 12 }}>
              What Our Partners Say
            </h2>
            <p style={{ color: '#64748b', maxWidth: 480, margin: '0 auto' }}>
              Real results from real Ethiopian professionals and businesses.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {testimonials.map(({ quote, name, role, initials }) => (
              <div key={name} style={{
                background: '#fff', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 20, padding: 32, position: 'relative',
                transition: 'all 0.3s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(3,3,89,0.35)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <Quote size={28} color="rgba(3,3,89,0.4)" style={{ marginBottom: 16 }} />
                <p style={{ color: '#475569', lineHeight: 1.8, marginBottom: 24, fontSize: '0.9rem', fontStyle: 'italic' }}>"{quote}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, #030359, #030359)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, color: 'white', fontSize: '0.85rem',
                    boxShadow: '0 4px 14px rgba(3,3,89,0.4)',
                  }}>
                    {initials}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#030359', fontSize: '0.9rem' }}>{name}</p>
                    <p style={{ fontSize: '0.78rem', color: '#64748b' }}>{role}</p>
                  </div>
                </div>
                {/* Stars */}
                <div style={{ position: 'absolute', top: 24, right: 24, display: 'flex', gap: 2 }}>
                  {[...Array(5)].map((_, i) => <Star key={i} size={12} color="#f27c22" fill="#f27c22" />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPEN VACANCIES STRIP ──────────────────────────────────── */}
      <section style={{ padding: '80px 24px', background: '#ffffff' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 36, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#6ee7b7', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
                We're Hiring
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: 'var(--purple-300)', marginBottom: 6 }}>Open Positions</h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Join Ethiopia's leading technology and learning company.</p>
            </div>
            <Link to="/vacancies" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(3,3,89,0.4)'; e.currentTarget.style.color = '#030359'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8'; }}
            >All positions <ArrowRight size={14} /></Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {recentVacancies.map(v => (
              <Link key={v.id} to={`/vacancies/${v.id}`} style={{ textDecoration: 'none' }}>
                <div className="home-position-card" style={{
                  background: '#fff', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 14, padding: '20px 24px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: 12,
                  transition: 'all 0.25s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = '#f27c22'; e.currentTarget.style.background = '#f27c22'; e.currentTarget.style.transform = 'translateX(6px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = '#e2e2f2'; e.currentTarget.style.background = '#ffffff'; e.currentTarget.style.transform = 'translateX(0)'; }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px', borderRadius: 100, background: 'rgba(3,3,89,0.15)', color: '#030359' }}>{v.department}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px', borderRadius: 100, background: 'rgba(255,255,255,0.05)', color: '#64748b' }}>{v.type}</span>
                    </div>
                    <p style={{ fontWeight: 700, color: '#030359', fontSize: '0.95rem' }}>{v.title}</p>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{v.location} · {v.salary}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: '0.78rem', color: '#475569' }}>Closes {formatDate(v.deadline)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#030359', fontWeight: 600, fontSize: '0.82rem' }}>
                      Apply <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA BANNER ───────────────────────────────────────────── */}
      <section style={{ padding: 'clamp(48px,8vw,80px) clamp(16px,4vw,24px)' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{
            background: '#030359',
            border: '1px solid rgba(3,3,89,0.3)',
            borderRadius: 'clamp(16px,3vw,28px)', padding: 'clamp(36px,6vw,72px) clamp(20px,5vw,48px)',
            textAlign: 'center', position: 'relative', overflow: 'hidden',
            boxShadow: '0 24px 60px rgba(3,3,89,0.22)',
          }}>
            <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(3,3,89,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(242,124,34,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div
              style={{
                position: 'relative',
                zIndex: 10,
                color: '#ffffff',
                isolation: 'isolate',
              }}
            >
              <style>{`
                .home-cta-title {
                  display: block !important;
                  visibility: visible !important;
                  opacity: 1 !important;
                  color: #ffffff !important;
                  -webkit-text-fill-color: #ffffff !important;
                  text-shadow: 0 2px 12px rgba(0,0,0,0.25) !important;
                  position: relative !important;
                  z-index: 20 !important;
                }

                .home-cta-copy {
                  display: block !important;
                  visibility: visible !important;
                  opacity: 1 !important;
                  color: rgba(255,255,255,0.92) !important;
                  position: relative !important;
                  z-index: 20 !important;
                }
              `}</style>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '7px 16px', background: 'rgba(242,124,34,0.14)', border: '1px solid rgba(242,124,34,0.45)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#f27c22', marginBottom: 24, position: 'relative', zIndex: 2 }}>
                <Globe size={13} /> Available Across Ethiopia
              </div>
              <h2
                className="home-cta-title"
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 'clamp(2rem, 4.5vw, 3rem)',
                  display: 'block',
                  color: '#ffffff',
                  margin: '0 0 1rem',
                  lineHeight: 1.2,
                  fontWeight: 800,
                  opacity: 1,
                  visibility: 'visible',
                  position: 'relative',
                  zIndex: 20,
                  textAlign: 'center',
                  WebkitTextFillColor: '#ffffff',
                  textShadow: '0 2px 12px rgba(0,0,0,0.25)',
                }}
              >
                Ready to grow your business<br />
                or upskill your team?
              </h2>
              <p className="home-cta-copy" style={{ color: 'rgba(255,255,255,.92)', 
                fontSize: 'clamp(1.08rem, 2vw, 1.32rem)', 
                fontWeight: 600, lineHeight: 1.6, 
                marginBottom: 40, maxWidth: 760, 
                margin: '0 auto 40px', 
                opacity: 1, 
                visibility: 'visible', 
                position: 'relative', zIndex: 2 }}>
                Whether you're an entrepreneur, a corporate team, or an impact organisation — gCODE has the right programme for you.
              </p>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/courses" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px',
                  borderRadius: 12, background: '#f27c22',
                  color: '#ffffff', fontWeight: 700, fontSize: '0.95rem', textDecoration: 'none',
                  boxShadow: '0 8px 24px rgba(242,124,34,0.32)', transition: 'all 0.25s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 32px rgba(242,124,34,0.45)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(242,124,34,0.32)'; }}
                >
                  Get Started Today <ArrowRight size={16} />
                </Link>
                <Link to="/about" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px',
                  borderRadius: 12, background: 'transparent',
                  border: '1.5px solid rgba(255,255,255,0.45)',
                  color: '#ffffff', fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none',
                  transition: 'all 0.25s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.12)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.08)'; }}
                >
                  Talk to Us
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}