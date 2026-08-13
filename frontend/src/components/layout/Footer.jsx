import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Github } from 'lucide-react';
import logo from '../../assets/gcode-hub-logo.png';

export default function Footer() {
  return (
    <footer className="site-footer" style={{
      background: '#dbe8f0',
      color: '#2c4a5a',
      padding: '60px 24px 32px',
      marginTop: 'auto',
      position: 'relative',
      overflow: 'hidden',
    }}>
      {/* Top accent line */}
      <div className="footer-accent" style={{
        position: 'absolute', top: 0, left: 0, right: 0, height: 3,
        background: 'linear-gradient(90deg, #0d6e6e, #14b8a6, #7dd3c8, #14b8a6, #0d6e6e)',
        backgroundSize: '200% 100%',
        animation: 'shimmer 3s linear infinite',
      }} />

      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
          gap: 40, 
          marginBottom: 48 
        }}>

          {/* Brand */}
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{
                width: 40, height: 40, borderRadius: 8,
                overflow: 'hidden', flex: '0 0 40px',
                background: '#0b0b45',
                display: 'grid', placeItems: 'center',
                boxShadow: '0 4px 12px rgba(20,184,166,0.25)',
              }}>
                <img
                  src={logo}
                  alt="gCODE-Hub logo"
                  style={{ width: '100%', height: '100%', display: 'block', objectFit: 'cover' }}
                />
              </div>
              <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: '#0a2e40' }}>
                gCODE<span style={{ color: '#0d9488' }}>-Hub</span>
              </span>
            </div>
            <p style={{ fontSize: '0.875rem', lineHeight: 1.7, maxWidth: 240, color: '#3d6070' }}>
              gCODE-hub is the unified digital front door and back office for gCODE Technologies.
            </p>
            <div style={{ display: 'flex', gap: 12, marginTop: 20 }}>
             {[Linkedin, Github].map((Icon, i) => (
            <a 
            key={i} 
            href={
            Icon === Linkedin
             ? "https://linkedin.com/in/gCODE Technologies"
             : "https://github.com/gCODE-Technologies"
              }
             target="_blank" 
             rel="noopener noreferrer" 
              style={{
               width: 36, height: 36, borderRadius: 8,
                background: 'rgba(255,255,255,0.45)',
               border: '1px solid rgba(14,116,144,0.2)',
               display: 'flex', alignItems: 'center', justifyContent: 'center',
               color: '#2c6070', textDecoration: 'none', transition: 'all 0.2s',
              }}
               onMouseEnter={e => {
               e.currentTarget.style.background = 'rgba(20,184,166,0.2)';
               e.currentTarget.style.color = '#0a2e40';
               e.currentTarget.style.borderColor = 'rgba(20,184,166,0.5)';
               e.currentTarget.style.transform = 'translateY(-2px)';
               e.currentTarget.style.boxShadow = '0 4px 12px rgba(20,184,166,0.2)';
              }}
              onMouseLeave={e => {
               e.currentTarget.style.background = 'rgba(255,255,255,0.45)';
               e.currentTarget.style.color = '#2c6070';
               e.currentTarget.style.borderColor = 'rgba(14,116,144,0.2)';
               e.currentTarget.style.transform = 'translateY(0)';
               e.currentTarget.style.boxShadow = 'none';
              }}
            >
           <Icon size={18} />
           </a>
         ))}
        </div>
          </div>

          {/* Links */}
          {[
            { title: 'Company', links: [{ label: 'About Us', to: '/about' }, { label: 'Our Services', to: '/products' }, { label: 'Careers', to: '/vacancies' }, { label: 'Tenders', to: '/tenders' }] },
            { title: 'Learning', links: [{ label: 'Course Catalog', to: '/courses' }, { label: 'Training Enquiry', to: '/products' }] },
          ].map(col => (
            <div key={col.title}>
              <h4 style={{
                color: '#0a2e40', fontWeight: 700, fontSize: '0.8rem',
                letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16,
              }}>
                {col.title}
              </h4>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {col.links.map(link => (
                  <Link key={link.to} to={link.to} style={{
                    color: '#3d6070', textDecoration: 'none', fontSize: '0.875rem',
                    transition: 'all 0.18s ease', display: 'inline-flex', alignItems: 'center', gap: 6,
                  }}
                    onMouseEnter={e => {
                      e.currentTarget.style.color = '#0d6e6e';
                      e.currentTarget.style.paddingLeft = '6px';
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.color = '#3d6070';
                      e.currentTarget.style.paddingLeft = '0';
                    }}>
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>
          ))}

          {/* Contact */}
          <div>
            <h4 style={{
              color: '#0a2e40', fontWeight: 700, fontSize: '0.8rem',
              letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 16,
            }}>
              Contact
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 14 }}>
              {[
                { Icon: MapPin, text: 'Debre Berhan, Ethiopia' },
                { Icon: Phone, text: '+251 922 941 367' },
                { Icon: Mail, text: 'admin@gcode.com.et' },
              ].map(({ Icon, text }) => (
                <div key={text} style={{ display: 'flex', alignItems: 'flex-start', gap: 10, fontSize: '0.875rem', color: '#3d6070' }}>
                  <div style={{
                    width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                    background: 'rgba(255,255,255,0.5)',
                    border: '1px solid rgba(14,116,144,0.18)',
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                  }}>
                    <Icon size={13} style={{ color: '#0d6e6e' }} />
                  </div>
                  {text}
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom bar */}
        <div style={{
          borderTop: '1px solid rgba(14,116,144,0.2)',
          paddingTop: 24,
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          flexWrap: 'wrap', gap: 12,
          fontSize: '0.8rem', color: '#5a8090',
        }}>
          <span>© 2026 gCODE-Hub Ethiopia. All rights reserved.</span>
          <span>Built with care for clarity and craft.</span>
        </div>
      </div>

      <style>{`
        @keyframes shimmer { 
          0% { background-position: 0% 0; } 
          100% { background-position: 200% 0; } 
        }
        
        /* Responsive footer */
        @media (max-width: 768px) {
          footer > div > div:first-child {
            grid-template-columns: 1fr !important;
            gap: 30px !important;
          }
          
          footer > div > div:last-child {
            flex-direction: column !important;
            text-align: center !important;
            gap: 8px !important;
          }
        }
      `}</style>
    </footer>
  );
}
