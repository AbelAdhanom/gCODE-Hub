import { useState, useEffect } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { Menu, X, ChevronDown, Zap } from 'lucide-react';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  {
    label: 'Services', to: '/products',
    children: [
      { label: 'All Services', to: '/products' },
      { label: 'Consultancy', to: '/products?cat=consultancy' },
      { label: 'Development', to: '/products?cat=development' },
      { label: 'Training', to: '/products?cat=training' },
    ],
  },
  { label: 'Vacancies', to: '/vacancies' },
  { label: 'Tenders', to: '/tenders' },
  { label: 'Courses', to: '/courses' },
  { label: 'Admin', to: '/admin' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); setDropdown(null); }, [location]);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  return (
    <>
    <nav style={{
      position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999,
      background: scrolled ? '#cddce6' : '#dbe8f0',
      backdropFilter: 'blur(16px)', WebkitBackdropFilter: 'blur(16px)',
      borderBottom: scrolled ? '1px solid rgba(20,184,166,0.25)' : '1px solid rgba(180,210,225,0.6)',
      boxShadow: scrolled ? '0 2px 24px rgba(0,0,0,0.1)' : 'none',
      transition: 'all 0.3s ease',
    }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '0 24px', display: 'flex', alignItems: 'center', height: 68 }}>

        {/* Logo */}
        <Link to="/" style={{ display: 'flex', alignItems: 'center', gap: 10, textDecoration: 'none' }}>
          <div style={{
            width: 36, height: 36, borderRadius: 10,
            background: 'linear-gradient(135deg, #0d6e6e, #14b8a6)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            boxShadow: '0 4px 12px rgba(20,184,166,0.35)',
          }}>
            <Zap size={18} color="white" fill="white" />
          </div>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.2rem', fontWeight: 700, color: '#0d6e6e', letterSpacing: '-0.02em' }}>
            gCODE<span style={{ color: '#14b8a6' }}>-Hub</span>
          </span>
        </Link>

        {/* Desktop Nav */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 2, marginLeft: 'auto' }} className="desktop-nav">
          {navLinks.map(link => (
            <div
              key={link.to}
              style={{ position: 'relative' }}
              onMouseEnter={() => link.children && setDropdown(link.to)}
              onMouseLeave={() => setDropdown(null)}
            >
              <NavLink
                to={link.to}
                end={link.to === '/'}
                className="nav-link"
                style={() => ({
                  display: 'flex', alignItems: 'center', gap: 4,
                  padding: '8px 15px', borderRadius: 6,
                  textDecoration: 'none', fontSize: '0.88rem', fontWeight: 600,
                  color: '#2c4a5a',
                  background: 'transparent',
                  transition: 'all 0.22s cubic-bezier(0.4,0,0.2,1)',
                  letterSpacing: '0.025em',
                  position: 'relative',
                })}
              >
                {link.label}
                {link.children && (
                  <ChevronDown
                    size={13}
                    style={{
                      opacity: 0.6,
                      transition: 'transform 0.22s ease',
                      transform: dropdown === link.to ? 'rotate(180deg)' : 'none',
                    }}
                  />
                )}
              </NavLink>

              {/* Dropdown */}
              {link.children && dropdown === link.to && (
                <div style={{
                  position: 'absolute', top: 'calc(100% + 6px)', left: '50%',
                  transform: 'translateX(-50%)',
                  minWidth: 200,
                  background: '#f0f7fb',
                  border: '1px solid rgba(14,116,144,0.18)',
                  borderRadius: 10,
                  boxShadow: '0 12px 36px rgba(0,60,90,0.14), 0 2px 8px rgba(0,0,0,0.06)',
                  padding: '6px',
                  animation: 'dropdownIn 0.18s cubic-bezier(0.4,0,0.2,1)',
                  zIndex: 200,
                }}>
                  {/* little arrow pointer */}
                  <div style={{
                    position: 'absolute', top: -6, left: '50%',
                    width: 12, height: 12,
                    background: '#f0f7fb',
                    border: '1px solid rgba(14,116,144,0.18)',
                    borderBottom: 'none', borderRight: 'none',
                    transform: 'translateX(-50%) rotate(45deg)',
                  }} />
                  {link.children.map(child => (
                    <Link
                      key={child.to}
                      to={child.to}
                      className="dropdown-item"
                      style={{
                        display: 'flex', alignItems: 'center', gap: 8,
                        padding: '9px 14px', borderRadius: 7,
                        textDecoration: 'none', fontSize: '0.855rem',
                        fontWeight: 500, color: '#2c4a5a',
                        transition: 'all 0.16s ease',
                        position: 'relative',
                      }}
                    >
                      <span style={{
                        width: 6, height: 6, borderRadius: '50%',
                        background: 'linear-gradient(135deg, #0d6e6e, #14b8a6)',
                        flexShrink: 0,
                        boxShadow: '0 0 4px rgba(20,184,166,0.4)',
                      }} />
                      {child.label}
                    </Link>
                  ))}
                </div>
              )}
            </div>
          ))}

          <Link to="/vacancies" className="btn-primary" style={{ 
            marginLeft: 10,
            display: 'inline-flex',
            alignItems: 'center',
            gap: 8,
            padding: '8px 20px',
            borderRadius: 6,
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 600,
            background: 'linear-gradient(135deg, #0d6e6e, #14b8a6)',
            color: 'white',
            boxShadow: '0 4px 14px rgba(20,184,166,0.45)',
            transition: 'all 0.22s ease',
          }}>
            Apply Now
          </Link>
        </div>

        {/* Mobile hamburger */}
        <button onClick={() => setOpen(!open)} style={{
          marginLeft: 'auto', background: 'none', border: 'none', cursor: 'pointer',
          color: '#2c4a5a', padding: 8, borderRadius: 8, display: 'none',
        }} className="mobile-menu-btn">
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </div>
    </nav>

      {/* Mobile Menu Backdrop */}
      <div
        onClick={() => setOpen(false)}
        style={{
          position: 'fixed', inset: 0, zIndex: 9998,
          background: 'rgba(0,0,0,0.35)',
          backdropFilter: 'blur(2px)',
          opacity: open ? 1 : 0,
          pointerEvents: open ? 'auto' : 'none',
          transition: 'opacity 0.3s ease',
        }}
        aria-hidden="true"
      />

      {/* Mobile Side Drawer */}
      <div style={{
        position: 'fixed', top: 0, right: 0, bottom: 0,
        width: 'min(300px, 85vw)',
        background: '#dbe8f0',
        backdropFilter: 'blur(20px)',
        borderLeft: '1px solid rgba(180,210,225,0.6)',
        boxShadow: '-8px 0 32px rgba(0,0,0,0.15)',
        zIndex: 9999,
        display: 'flex', flexDirection: 'column',
        transform: open ? 'translateX(0)' : 'translateX(100%)',
        transition: 'transform 0.32s cubic-bezier(0.4,0,0.2,1)',
        overflowY: 'auto',
      }}>
        {/* Drawer Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '18px 20px',
          borderBottom: '1px solid rgba(180,210,225,0.5)',
        }}>
          <span style={{ fontFamily: 'var(--font-display)', fontSize: '1.1rem', fontWeight: 700, color: '#0d6e6e' }}>
            gCODE<span style={{ color: '#14b8a6' }}>-Hub</span>
          </span>
          <button
            onClick={() => setOpen(false)}
            style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#2c4a5a', padding: 6, borderRadius: 6 }}
            aria-label="Close menu"
          >
            <X size={20} />
          </button>
        </div>

        {/* Drawer Links */}
        <div style={{ flex: 1, padding: '12px 0' }}>
          {navLinks.map((link, i) => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'}
              style={({ isActive }) => ({
                display: 'flex', alignItems: 'center', gap: 10,
                padding: '13px 24px',
                textDecoration: 'none',
                fontSize: '0.95rem', fontWeight: 500,
                color: isActive ? '#0a2e40' : '#2c4a5a',
                background: isActive ? 'rgba(20,184,166,0.1)' : 'transparent',
                borderLeft: isActive ? '3px solid #14b8a6' : '3px solid transparent',
                transition: 'all 0.18s ease',
              })}>
              {link.label}
            </NavLink>
          ))}
        </div>

        {/* Drawer CTA */}
        <div style={{ padding: '16px 20px 28px', borderTop: '1px solid rgba(180,210,225,0.5)' }}>
          <Link to="/vacancies" onClick={() => setOpen(false)} style={{
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            gap: 8, width: '100%',
            padding: '13px 20px',
            borderRadius: 8,
            textDecoration: 'none',
            fontSize: '0.92rem', fontWeight: 600,
            background: 'linear-gradient(135deg, #0d6e6e, #14b8a6)',
            color: 'white',
            boxShadow: '0 4px 14px rgba(20,184,166,0.45)',
          }}>
            Apply Now
          </Link>
        </div>
      </div>

      <style>{`
        @media (max-width: 768px) {
          .desktop-nav { display: none !important; }
          .mobile-menu-btn { display: flex !important; }
        }

        @keyframes dropdownIn {
          from { opacity: 0; transform: translateX(-50%) translateY(-6px); }
          to   { opacity: 1; transform: translateX(-50%) translateY(0); }
        }

        @keyframes drawerLinkIn {
          from { opacity: 0; transform: translateX(16px); }
          to   { opacity: 1; transform: translateX(0); }
        }

        /* Clean smooth fill hover - only one item at a time */
        .nav-link:hover:not([aria-current="page"]) {
          background: rgba(255,255,255,0.55) !important;
          color: #0a2e40 !important;
          box-shadow: 0 2px 10px rgba(0,60,90,0.12), inset 0 1px 0 rgba(255,255,255,0.8) !important;
          transform: translateY(-1px);
        }

        .nav-link[aria-current="page"] {
          background: rgba(255,255,255,0.55) !important;
          color: #0a2e40 !important;
          box-shadow: 0 2px 8px rgba(0,60,90,0.10), inset 0 1px 0 rgba(255,255,255,0.7) !important;
        }

        .desktop-nav:hover .nav-link[aria-current="page"]:not(:hover) {
          background: rgba(255,255,255,0.25) !important;
          box-shadow: none !important;
        }

        /* Dropdown item hover */
        .dropdown-item:hover {
          background: rgba(20,184,166,0.1) !important;
          color: #0a4f60 !important;
          padding-left: 18px !important;
        }

        /* Apply Now button hover */
        .btn-primary:hover {
          transform: translateY(-2px) !important;
          box-shadow: 0 6px 24px rgba(20,184,166,0.55) !important;
        }
      `}</style>
    </>
  );
}
