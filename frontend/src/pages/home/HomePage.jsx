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
    color: '#8b5cf6',
    bg: 'rgba(139,92,246,0.12)',
    title: 'Enterprise Learning',
    desc: 'Workplace learning to upskill leaders and employees, powering the growth of your organisation.',
    to: '/products?cat=training',
    cta: 'Explore Enterprise',
  },
  {
    icon: TrendingUp,
    color: '#0ea5e9',
    bg: 'rgba(14,165,233,0.12)',
    title: 'Business Consulting',
    desc: 'Strategic consulting and IT advisory to drive digital transformation across your business.',
    to: '/products?cat=consultancy',
    cta: 'Explore Consulting',
  },
  {
    icon: BookOpen,
    color: '#10b981',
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

export default function HomePage() {
  const featuredCourses = courses.filter(c => c.status === 'active').slice(0, 3);
  const recentVacancies = vacancies.slice(0, 3);

  return (
    <div style={{ background: '#0d0b1e', color: '#e2e8f0', fontFamily: 'var(--font-body)' }}>

      {/* ── HERO ─────────────────────────────────────────────────── */}
      <section style={{
        minHeight: 'calc(100vh - 68px)', paddingTop: 40, position: 'relative', overflow: 'hidden',
        display: 'flex', alignItems: 'center',
        background: 'linear-gradient(135deg, #0d0b1e 0%, #120f2d 50%, #1a1535 100%)',
      }}>
        {/* Animated blobs */}
        <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
          <div style={{ position: 'absolute', top: '10%', left: '60%', width: 600, height: 600, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.15) 0%, transparent 70%)', animation: 'float 8s ease-in-out infinite' }} />
          <div style={{ position: 'absolute', bottom: '5%', left: '5%', width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.1) 0%, transparent 70%)', animation: 'float 10s ease-in-out infinite reverse' }} />
          <div style={{ position: 'absolute', top: '40%', right: '5%', width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(139,92,246,0.08) 0%, transparent 70%)', animation: 'float 6s ease-in-out infinite' }} />
        </div>

        <div style={{ maxWidth: 1200, margin: '0 auto', padding: 'clamp(40px,8vw,80px) clamp(16px,4vw,24px)', position: 'relative', zIndex: 1, width: '100%' }}>
          <div className="hero-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 64, alignItems: 'center' }}>

            {/* Left */}
            <div>
              <div style={{
                display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 16px',
                background: 'rgba(124,58,237,0.15)', border: '1px solid rgba(124,58,237,0.3)',
                borderRadius: 100, fontSize: '0.8rem', fontWeight: 600, color: '#a78bfa',
                marginBottom: 28, letterSpacing: '0.05em', flexWrap: 'wrap',
              }}>
                <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#8b5cf6', animation: 'pulse 2s infinite', flexShrink: 0 }} />
                Ethiopia's Leading Business Learning Platform
              </div>

              <h1 style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(1.8rem, 5vw, 3.6rem)',
                fontWeight: 700, lineHeight: 1.15,
                color: '#ffffff', marginBottom: 20,
              }}>
                Empowering{' '}
                <span style={{
                  background: 'linear-gradient(135deg, #a78bfa, #7c3aed, #0ea5e9)',
                  WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
                }}>
                  Ethiopian
                </span>{' '}
                Businesses & Leaders
              </h1>

              <p style={{ fontSize: 'clamp(0.9rem,2.5vw,1.1rem)', color: '#94a3b8', lineHeight: 1.8, marginBottom: 28, maxWidth: 520 }}>
                gCODE-hub is the unified digital front door and back office for gCODE Technologies — discover and request gCODE's services all in one place.
              </p>

              <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', marginBottom: 36 }}>
                <Link to="/courses" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: 'clamp(10px,2vw,14px) clamp(18px,3vw,28px)', borderRadius: 12,
                  background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                  color: 'white', fontWeight: 700, fontSize: 'clamp(0.85rem,2vw,0.95rem)',
                  textDecoration: 'none',
                  boxShadow: '0 8px 32px rgba(124,58,237,0.45)',
                  transition: 'all 0.25s ease', whiteSpace: 'nowrap',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(124,58,237,0.6)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(124,58,237,0.45)'; }}
                >
                  Explore Programmes <ArrowRight size={16} />
                </Link>
                <Link to="/about" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8,
                  padding: 'clamp(10px,2vw,14px) clamp(18px,3vw,28px)', borderRadius: 12,
                  background: 'rgba(255,255,255,0.06)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  color: '#e2e8f0', fontWeight: 600, fontSize: 'clamp(0.85rem,2vw,0.95rem)',
                  textDecoration: 'none', transition: 'all 0.25s ease', whiteSpace: 'nowrap',
                }}
                  onMouseEnter={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.1)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; }}
                  onMouseLeave={e => { e.currentTarget.style.background = 'rgba(255,255,255,0.06)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.15)'; }}
                >
                  <Play size={15} /> Our Story
                </Link>
              </div>

              {/* Checklist */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {['Practical, action-based learning programmes', 'Technology & consulting for growing businesses', 'Trusted by 40+ leading Ethiopian organisations'].map(item => (
                  <div key={item} style={{ display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                    <CheckCircle size={16} color="#8b5cf6" style={{ flexShrink: 0, marginTop: 2 }} />
                    <span style={{ fontSize: 'clamp(0.82rem,2vw,0.9rem)', color: '#cbd5e1' }}>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Right — stats + image card */}
            <div style={{ position: 'relative' }}>
              {/* Hero card */}
              <div style={{
                background: 'rgba(26,21,53,0.8)',
                backdropFilter: 'blur(20px)',
                border: '1px solid rgba(124,58,237,0.25)',
                borderRadius: 24,
                padding: 'clamp(20px,4vw,32px)',
                boxShadow: '0 32px 80px rgba(0,0,0,0.5)',
              }}>
                {/* Unsplash team/learning image */}
                <div style={{
                  width: '100%', height: 'clamp(160px,25vw,220px)', borderRadius: 16,
                  overflow: 'hidden', marginBottom: 24,
                  background: 'linear-gradient(135deg, #1a1535, #2d2560)',
                  position: 'relative',
                }}>
                  <img
                    src="https://images.unsplash.com/photo-1531482615713-2afd69097998?w=600&q=80"
                    alt="African professionals in a learning session"
                    style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.85 }}
                    onError={e => { e.target.style.display = 'none'; }}
                  />
                  <div style={{
                    position: 'absolute', bottom: 12, left: 12,
                    background: 'rgba(13,11,30,0.85)', backdropFilter: 'blur(8px)',
                    borderRadius: 10, padding: '8px 14px',
                    border: '1px solid rgba(124,58,237,0.3)',
                  }}>
                    <p style={{ fontSize: '0.72rem', color: '#a78bfa', fontWeight: 600 }}>🎓 Live Programme</p>
                    <p style={{ fontSize: '0.82rem', color: 'white', fontWeight: 700 }}>Next cohort: Sep 2026</p>
                  </div>
                </div>

                {/* Stat grid */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {stats.map(({ value, label }) => (
                    <div key={label} style={{
                      padding: 'clamp(10px,2vw,16px)', background: 'rgba(124,58,237,0.08)',
                      borderRadius: 12, border: '1px solid rgba(124,58,237,0.15)',
                      textAlign: 'center',
                    }}>
                      <div style={{ fontSize: 'clamp(1.2rem,3vw,1.6rem)', fontWeight: 800, color: '#a78bfa', lineHeight: 1 }}>{value}</div>
                      <div style={{ fontSize: '0.72rem', color: '#64748b', marginTop: 4, fontWeight: 500 }}>{label}</div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Floating badge */}
              <div className="hero-badge" style={{
                position: 'absolute', top: -16, right: -16,
                background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                borderRadius: 14, padding: '12px 18px',
                boxShadow: '0 8px 32px rgba(124,58,237,0.5)',
                border: '2px solid rgba(255,255,255,0.1)',
              }}>
                <div style={{ fontSize: '1.4rem', fontWeight: 800, color: 'white', lineHeight: 1 }}>98%</div>
                <div style={{ fontSize: '0.7rem', color: 'rgba(255,255,255,0.75)', marginTop: 2 }}>Satisfaction Rate</div>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          @keyframes float { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-20px)} }
          @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.4} }

          /* ── Hero responsive ── */
          @media (max-width: 768px) {
            .hero-grid { grid-template-columns: 1fr !important; gap: 36px !important; }
            .hero-badge { display: none !important; }
          }
          @media (max-width: 480px) {
            .hero-grid { gap: 28px !important; }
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
                onMouseEnter={e => { e.currentTarget.style.color = '#a78bfa'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.3)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = '#475569'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; }}
              >{p}</span>
            ))}
          </div>
        </div>
      </section>

      {/* ── SOLUTIONS ────────────────────────────────────────────── */}
      <section style={{ padding: '100px 24px', background: '#0d0b1e' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#a78bfa', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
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
                background: 'rgba(26,21,53,0.6)', border: '1px solid rgba(255,255,255,0.07)',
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
                <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#ffffff', marginBottom: 12 }}>{title}</h3>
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
        background: 'linear-gradient(135deg, rgba(124,58,237,0.12) 0%, rgba(14,165,233,0.08) 100%)',
        borderTop: '1px solid rgba(124,58,237,0.15)',
        borderBottom: '1px solid rgba(124,58,237,0.15)',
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
                <div style={{ fontSize: '2.4rem', fontWeight: 800, color: '#a78bfa', lineHeight: 1, marginBottom: 8 }}>{n}</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', fontWeight: 500 }}>{l}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURED COURSES ─────────────────────────────────────── */}
      <section style={{ padding: '100px 24px', background: '#0d0b1e' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 48, flexWrap: 'wrap', gap: 16 }}>
            <div>
              <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(14,165,233,0.1)', border: '1px solid rgba(14,165,233,0.2)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#7dd3fc', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
                Now Enrolling
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '2rem', color: '#ffffff', marginBottom: 8 }}>Featured Programmes</h2>
              <p style={{ color: '#64748b' }}>Open-enrolment courses starting soon across Ethiopia.</p>
            </div>
            <Link to="/courses" style={{
              display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px',
              borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)',
              color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', fontWeight: 500,
              transition: 'all 0.2s',
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.color = '#a78bfa'; }}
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
                    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-6px)'; e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.boxShadow = '0 20px 60px rgba(0,0,0,0.4)'; }}
                    onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.boxShadow = 'none'; }}
                  >
                    {/* Colour top bar */}
                    <div style={{ height: 4, background: 'linear-gradient(90deg, #7c3aed, #0ea5e9)' }} />
                    <div style={{ padding: 28 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
                        <span style={{ fontSize: '0.72rem', fontWeight: 700, color: '#a78bfa', textTransform: 'uppercase', letterSpacing: '0.08em' }}>{course.category}</span>
                        <span style={{
                          fontSize: '0.72rem', fontWeight: 700, padding: '3px 10px', borderRadius: 100,
                          background: spots > 0 ? 'rgba(16,185,129,0.15)' : 'rgba(239,68,68,0.15)',
                          color: spots > 0 ? '#6ee7b7' : '#fca5a5',
                        }}>
                          {spots > 0 ? `${spots} spots left` : 'Full'}
                        </span>
                      </div>
                      <h3 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#ffffff', marginBottom: 10, lineHeight: 1.3 }}>{course.title}</h3>
                      <p style={{ fontSize: '0.82rem', color: '#64748b', lineHeight: 1.6, marginBottom: 20 }}>{course.description.substring(0, 90)}…</p>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 20 }}>
                        <div style={{ width: 30, height: 30, borderRadius: '50%', background: 'linear-gradient(135deg, #7c3aed, #a78bfa)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.65rem', fontWeight: 700, color: 'white', flexShrink: 0 }}>
                          {course.trainer.split(' ').map(n => n[0]).join('').substring(0, 2)}
                        </div>
                        <span style={{ fontSize: '0.82rem', color: '#94a3b8' }}>{course.trainer}</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                        <div>
                          <div style={{ fontWeight: 800, color: '#a78bfa', fontSize: '1rem' }}>{course.price}</div>
                          <div style={{ fontSize: '0.72rem', color: '#475569' }}>{course.duration}</div>
                        </div>
                        <span style={{ fontSize: '0.8rem', color: '#8b5cf6', fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4 }}>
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
        background: 'linear-gradient(180deg, #0d0b1e 0%, #120f2d 100%)',
        borderTop: '1px solid rgba(255,255,255,0.05)',
      }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ textAlign: 'center', marginBottom: 60 }}>
            <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(124,58,237,0.12)', border: '1px solid rgba(124,58,237,0.25)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#a78bfa', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 16 }}>
              Impact Stories
            </div>
            <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.4rem)', color: '#ffffff', marginBottom: 12 }}>
              What Our Partners Say
            </h2>
            <p style={{ color: '#64748b', maxWidth: 480, margin: '0 auto' }}>
              Real results from real Ethiopian professionals and businesses.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 24 }}>
            {testimonials.map(({ quote, name, role, initials }) => (
              <div key={name} style={{
                background: 'rgba(26,21,53,0.6)', border: '1px solid rgba(255,255,255,0.07)',
                borderRadius: 20, padding: 32, position: 'relative',
                transition: 'all 0.3s ease',
              }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.35)'; e.currentTarget.style.transform = 'translateY(-4px)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.transform = 'translateY(0)'; }}
              >
                <Quote size={28} color="rgba(124,58,237,0.4)" style={{ marginBottom: 16 }} />
                <p style={{ color: '#cbd5e1', lineHeight: 1.8, marginBottom: 24, fontSize: '0.9rem', fontStyle: 'italic' }}>"{quote}"</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{
                    width: 44, height: 44, borderRadius: '50%', flexShrink: 0,
                    background: 'linear-gradient(135deg, #7c3aed, #a78bfa)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontWeight: 700, color: 'white', fontSize: '0.85rem',
                    boxShadow: '0 4px 14px rgba(124,58,237,0.4)',
                  }}>
                    {initials}
                  </div>
                  <div>
                    <p style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.9rem' }}>{name}</p>
                    <p style={{ fontSize: '0.78rem', color: '#64748b' }}>{role}</p>
                  </div>
                </div>
                {/* Stars */}
                <div style={{ position: 'absolute', top: 24, right: 24, display: 'flex', gap: 2 }}>
                  {[...Array(5)].map((_, i) => <Star key={i} size={12} color="#f59e0b" fill="#f59e0b" />)}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── OPEN VACANCIES STRIP ──────────────────────────────────── */}
      <section style={{ padding: '80px 24px', background: '#0d0b1e' }}>
        <div style={{ maxWidth: 1200, margin: '0 auto' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: 36, flexWrap: 'wrap', gap: 12 }}>
            <div>
              <div style={{ display: 'inline-block', padding: '4px 16px', background: 'rgba(16,185,129,0.1)', border: '1px solid rgba(16,185,129,0.2)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#6ee7b7', letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 14 }}>
                We're Hiring
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: '1.8rem', color: '#ffffff', marginBottom: 6 }}>Open Positions</h2>
              <p style={{ color: '#64748b', fontSize: '0.9rem' }}>Join Ethiopia's leading technology and learning company.</p>
            </div>
            <Link to="/vacancies" style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '10px 20px', borderRadius: 10, border: '1px solid rgba(255,255,255,0.1)', color: '#94a3b8', textDecoration: 'none', fontSize: '0.875rem', transition: 'all 0.2s' }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.color = '#a78bfa'; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.1)'; e.currentTarget.style.color = '#94a3b8'; }}
            >All positions <ArrowRight size={14} /></Link>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
            {recentVacancies.map(v => (
              <Link key={v.id} to={`/vacancies/${v.id}`} style={{ textDecoration: 'none' }}>
                <div style={{
                  background: 'rgba(26,21,53,0.6)', border: '1px solid rgba(255,255,255,0.07)',
                  borderRadius: 14, padding: '20px 24px',
                  display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                  flexWrap: 'wrap', gap: 12,
                  transition: 'all 0.25s ease',
                }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'rgba(124,58,237,0.4)'; e.currentTarget.style.background = 'rgba(124,58,237,0.08)'; e.currentTarget.style.transform = 'translateX(6px)'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.07)'; e.currentTarget.style.background = 'rgba(26,21,53,0.6)'; e.currentTarget.style.transform = 'translateX(0)'; }}
                >
                  <div>
                    <div style={{ display: 'flex', gap: 8, marginBottom: 6 }}>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px', borderRadius: 100, background: 'rgba(124,58,237,0.15)', color: '#a78bfa' }}>{v.department}</span>
                      <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '2px 10px', borderRadius: 100, background: 'rgba(255,255,255,0.05)', color: '#64748b' }}>{v.type}</span>
                    </div>
                    <p style={{ fontWeight: 700, color: '#ffffff', fontSize: '0.95rem' }}>{v.title}</p>
                    <p style={{ fontSize: '0.8rem', color: '#64748b', marginTop: 2 }}>{v.location} · {v.salary}</p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <span style={{ fontSize: '0.78rem', color: '#475569' }}>Closes {formatDate(v.deadline)}</span>
                    <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#8b5cf6', fontWeight: 600, fontSize: '0.82rem' }}>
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
            background: 'linear-gradient(135deg, #1a1535 0%, #2d2560 50%, #1a1535 100%)',
            border: '1px solid rgba(124,58,237,0.3)',
            borderRadius: 'clamp(16px,3vw,28px)', padding: 'clamp(36px,6vw,72px) clamp(20px,5vw,48px)',
            textAlign: 'center', position: 'relative', overflow: 'hidden',
            boxShadow: '0 32px 80px rgba(0,0,0,0.4)',
          }}>
            <div style={{ position: 'absolute', top: -100, left: -100, width: 400, height: 400, borderRadius: '50%', background: 'radial-gradient(circle, rgba(124,58,237,0.2) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'absolute', bottom: -80, right: -80, width: 300, height: 300, borderRadius: '50%', background: 'radial-gradient(circle, rgba(14,165,233,0.15) 0%, transparent 70%)', pointerEvents: 'none' }} />
            <div style={{ position: 'relative' }}>
              <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, padding: '6px 16px', background: 'rgba(124,58,237,0.2)', border: '1px solid rgba(124,58,237,0.4)', borderRadius: 100, fontSize: '0.78rem', fontWeight: 700, color: '#a78bfa', marginBottom: 24 }}>
                <Globe size={13} /> Available Across Ethiopia
              </div>
              <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(1.8rem, 4vw, 2.8rem)', color: '#ffffff', marginBottom: 16, lineHeight: 1.2 }}>
                Ready to grow your business<br />or upskill your team?
              </h2>
              <p style={{ color: '#94a3b8', fontSize: '1rem', marginBottom: 40, maxWidth: 500, margin: '0 auto 40px' }}>
                Whether you're an entrepreneur, a corporate team, or an impact organisation — gCODE has the right programme for you.
              </p>
              <div style={{ display: 'flex', gap: 14, justifyContent: 'center', flexWrap: 'wrap' }}>
                <Link to="/courses" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px',
                  borderRadius: 12, background: 'linear-gradient(135deg, #7c3aed, #8b5cf6)',
                  color: 'white', fontWeight: 700, fontSize: '0.95rem', textDecoration: 'none',
                  boxShadow: '0 8px 32px rgba(124,58,237,0.5)', transition: 'all 0.25s',
                }}
                  onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 12px 40px rgba(124,58,237,0.65)'; }}
                  onMouseLeave={e => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 8px 32px rgba(124,58,237,0.5)'; }}
                >
                  Get Started Today <ArrowRight size={16} />
                </Link>
                <Link to="/about" style={{
                  display: 'inline-flex', alignItems: 'center', gap: 8, padding: '14px 32px',
                  borderRadius: 12, background: 'rgba(255,255,255,0.08)',
                  border: '1.5px solid rgba(255,255,255,0.15)',
                  color: '#e2e8f0', fontWeight: 600, fontSize: '0.95rem', textDecoration: 'none',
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
