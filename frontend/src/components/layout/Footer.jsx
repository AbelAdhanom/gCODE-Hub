import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Github } from 'lucide-react';
import logo from '../../assets/gcode-hub-logo.png';

const columns = [
  {
    title: 'Quick Links',
    links: [
      ['Home', '/'],
      ['About', '/about'],
      ['Services', '/services'],
      ['Products', '/products'],
      ['Vacancies', '/vacancies'],
      ['Tenders', '/tenders'],
    ],
  },
  {
    title: 'Explore',
    links: [
      ['Courses', '/courses'],
      ['Internships', '/internships'],
      ['Events', '/events'],
      ['News', '/news'],
    ],
  },
];

export default function Footer() {
  return (
    <footer className="reference-footer">
      <div className="reference-container">
        <div className="reference-footer__grid">
          <div className="reference-footer__brand">
            <Link to="/" className="reference-footer__logo reference-footer__brand-link" aria-label="gCODE-Hub home">
              <span className="reference-footer__logo-mark"><img src={logo} alt="" /></span>
              <span className="reference-footer__logo-text">gCODE<span>-Hub</span></span>
            </Link>
            <p>gCODE-hub is the unified digital front door and back office for gCODE Technologies. It combines a public-facing website with a Learning Management System (LMS) integration, so that the same platform used to discover and request gCODE's services.</p>
            <div className="reference-footer__socials">
              <a href="https://et.linkedin.com/company/gcode-technologies-2024" target="_blank" rel="noreferrer" aria-label="LinkedIn"><Linkedin size={18}/></a>
              <a href="https://github.com/gcode-technologies" target="_blank" rel="noreferrer" aria-label="GitHub"><Github size={18}/></a>
              <a href="https://t.me/gcodetechnologies" target="_blank" rel="noreferrer" aria-label="Telegram">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="m22 2-7 20-4-9-9-4Z"/>
                  <path d="M22 2 11 13"/>
                </svg>
              </a>
            </div>
          </div>
          {columns.map(column => <div key={column.title}><h3>{column.title}</h3><div className="reference-footer__links">{column.links.map(([label,to])=><Link key={label} to={to}>{label}</Link>)}</div></div>)}
          <div className="reference-footer__contact">
            <h3>Get in Touch</h3>
            <div><MapPin size={17}/><span>gCODE Tower, 4th Floor<br/>Africa Avenue, Bole<br/>Addis Ababa, Ethiopia</span></div>
            <div><Phone size={17}/><span>+251 92 294 13 67</span></div>
            <div><Mail size={17}/><span>info@gcodetech.et</span></div>
          </div>
        </div>
        <div className="reference-footer__bottom"><span>© 2026 gCODE-Hub Ethiopia. All rights reserved.</span><span>Built with care for clarity and craft.</span></div>
      </div>
    </footer>
  );
}