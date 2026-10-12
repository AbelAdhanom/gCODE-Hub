import { Link } from 'react-router-dom';
import { Mail, Phone, MapPin, Linkedin, Github } from 'lucide-react';
import logo from '../../assets/gcode-hub-logo.png';

const getColumns = (t) => [
  {
    title: t('footer.quickLinks', 'Quick Links'),
    links: [
      [t('nav.home', 'Home'), '/'],
      [t('nav.about', 'About'), '/about'],
      [t('nav.services', 'Services'), '/services'],
      [t('nav.products', 'Products'), '/products'],
      [t('nav.vacancies', 'Vacancies'), '/vacancies'],
      [t('nav.tenders', 'Tenders'), '/tenders'],
    ],
  },
  {
    title: t('footer.explore', 'Explore'),
    links: [
      [t('nav.courses', 'Courses'), '/courses'],
      [t('nav.internships', 'Internships'), '/internships'],
      [t('nav.events', 'Events'), '/events'],
      [t('nav.news', 'News'), '/news'],
      [t('nav.faq', 'Community FAQ'), '/faqs'],
      [t('nav.partner', 'Partner With Us'), '/partnerships/request'],
    ],
  },
];

import { useTranslation } from 'react-i18next';

export default function Footer() {
  const { t } = useTranslation();
  const columns = getColumns(t);
  
  return (
    <footer className="reference-footer">
      <div className="reference-container">
        <div className="reference-footer__grid">
          <div className="reference-footer__brand">
            <Link to="/" className="reference-footer__logo reference-footer__brand-link" aria-label="gCODE-Hub home">
              <span className="reference-footer__logo-mark"><img src={logo} alt="" /></span>
              <span className="reference-footer__logo-text">gCODE<span>-Hub</span></span>
            </Link>
            <p>{t('footer.desc', "gCODE-hub is the unified digital front door and back office...")}</p>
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
            <h3>{t('footer.getInTouch', 'Get in Touch')}</h3>
            <div><MapPin size={17}/><span dangerouslySetInnerHTML={{ __html: t('footer.address', 'gCODE Tower...') }}></span></div>
            <div><Phone size={17}/><span>+251 92 294 13 67</span></div>
            <div><Mail size={17}/><span>info@gcodetech.et</span></div>
          </div>
        </div>
        <div className="reference-footer__bottom"><span>{t('footer.rights', '© 2026 gCODE-Hub Ethiopia. All rights reserved.')}</span><span>{t('footer.builtWithCare', 'Built with care for clarity and craft.')}</span></div>
      </div>
    </footer>
  );
}