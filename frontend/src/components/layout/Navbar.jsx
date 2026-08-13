import { useEffect, useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, LogOut } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import logo from '../../assets/gcode-hub-logo.png';

const navLinks = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  {
    label: 'Services', to: '/services',
    children: [
      { label: 'All Services', to: '/services' },
      { label: 'Consultancy', to: '/products?cat=consultancy' },
      { label: 'Development', to: '/products?cat=development' },
      { label: 'Training', to: '/products?cat=training' },
    ],
  },
  { label: 'Vacancies', to: '/vacancies' },
  { label: 'Tenders', to: '/tenders' },
  { label: 'Courses', to: '/courses' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [dropdown, setDropdown] = useState(null);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => { setOpen(false); setDropdown(null); }, [location.pathname, location.search]);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => { document.body.style.overflow = ''; };
  }, [open]);

  const handleLogout = async () => {
    setOpen(false);
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <>
      <nav className="public-navbar" style={{
        background: '#ffffff',
        boxShadow: scrolled ? '0 4px 20px rgba(3,3,89,0.08)' : '0 1px 3px rgba(0,0,0,0.05)',
        borderBottom: '1px solid #e2e8f0',
      }}>
        <div className="public-navbar__inner">
          <Link to="/" className="public-brand">
            <span className="public-brand__icon"><img src={logo} alt="gCODE-Hub logo" /></span>
            <span>gCODE<span>-Hub</span></span>
          </Link>

          <div className="public-nav-desktop">
            {navLinks.map(link => (
              <div key={link.to} className="public-nav-item"
                onMouseEnter={() => link.children && setDropdown(link.to)}
                onMouseLeave={() => setDropdown(null)}>
                <NavLink to={link.to} end={link.to === '/'} className="public-nav-link">
                  {link.label}
                  {link.children && <ChevronDown size={13} className={dropdown === link.to ? 'rotate-180' : ''} />}
                </NavLink>
                {link.children && dropdown === link.to && (
                  <div className="public-dropdown">
                    {link.children.map(child => (
                      <Link key={child.to} to={child.to} className="public-dropdown__item">
                        <span />{child.label}
                      </Link>
                    ))}
                  </div>
                )}
              </div>
            ))}

            <Link to="/vacancies" className="btn btn-primary public-apply">Apply Now</Link>
            {user && <button type="button" className="public-logout" onClick={handleLogout} title="Sign out">
              <LogOut size={15} /> <span>Sign out</span>
            </button>}
          </div>

          <button className="public-menu-btn" onClick={() => setOpen(v => !v)} aria-label="Toggle navigation">
            {open ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      {open && <div className="public-backdrop" onClick={() => setOpen(false)} />}

      <aside className={`public-drawer ${open ? 'open' : ''}`}>
        <div className="public-drawer__head">
          <strong>gCODE<span>-Hub</span></strong>
          <button onClick={() => setOpen(false)}><X size={20} /></button>
        </div>
        <div className="public-drawer__links">
          {navLinks.map(link => (
            <NavLink key={link.to} to={link.to} end={link.to === '/'} onClick={() => setOpen(false)}>{link.label}</NavLink>
          ))}
        </div>
        <Link to="/vacancies" className="btn btn-primary public-drawer__apply" onClick={() => setOpen(false)}>Apply Now</Link>
        {user && <button type="button" className="public-drawer__logout" onClick={handleLogout}>
          <LogOut size={17} /> Sign out
        </button>}
      </aside>
    </>
  );
}
