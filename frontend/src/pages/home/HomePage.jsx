import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, Users, Code, GraduationCap, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import slide1 from '../../assets/reference/slide-1.webp';
import slide2 from '../../assets/reference/slide-2.webp';
import slide3 from '../../assets/reference/slide-3.webp';
import gallery1 from '../../assets/reference/gallery-1.webp';
import gallery2 from '../../assets/reference/gallery-2.webp';
import whyChooseUsImage from '../../assets/reference/slide-1.webp';

const getHeroSlides = (t) => [
  {
    image: slide3,
    eyebrow: t('home.hero.slide1.eyebrow', 'Transform'),
    title: t('home.hero.slide1.title', 'Digital Transformation Services'),
    text: t('home.hero.slide1.text', 'Expert consultancy for modern systems.'),
    primary: t('home.hero.slide1.primary', 'Get Consultation'),
    to: '/consultations',
  },
  {
    image: slide1,
    eyebrow: t('home.hero.slide2.eyebrow', 'Develop'),
    title: t('home.hero.slide2.title', 'Custom Software Solutions'),
    text: t('home.hero.slide2.text', 'Built for your unique needs.'),
    primary: t('home.hero.slide2.primary', 'Explore Services'),
    to: '/services',
  },
  {
    image: slide2,
    eyebrow: t('home.hero.slide3.eyebrow', 'Learn'),
    title: t('home.hero.slide3.title', 'Professional Development'),
    text: t('home.hero.slide3.text', 'Career-focused training programs.'),
    primary: t('home.hero.slide3.primary', 'Browse Courses'),
    to: '/courses',
  },
];

const getNewsCards = (t) => [
  {
    image: slide3,
    tag: 'NEWS',
    date: t('home.news.card1.date', 'August 4, 2026'),
    source: t('home.news.card1.source', 'gCODE Newsroom'),
    title: t('home.news.card1.title', 'gCODE signs digital transformation partnership with three regional bureaus'),
    text: t('home.news.card1.text', 'The three-year engagement covers systems assessment, HRM rollout and continuous capacity development for over 400 staff.'),
  },
  {
    image: gallery2,
    tag: 'PRODUCT',
    date: t('home.news.card2.date', 'July 19, 2026'),
    source: t('home.news.card2.source', 'Product Team'),
    title: t('home.news.card2.title', 'Ethiopian Calendar 3.0 released with offline holidays and Amharic widgets'),
    text: t('home.news.card2.text', 'A rebuilt date engine, home-screen widgets and Ge\'ez numerals — now serving users across Ethiopia and the diaspora.'),
  },
  {
    image: gallery1,
    tag: 'EVENT',
    date: t('home.news.card3.date', 'June 28, 2026'),
    source: t('home.news.card3.source', 'Training Academy'),
    title: t('home.news.card3.title', '420 trainees graduate from the AI & Cybersecurity cohort'),
    text: t('home.news.card3.text', 'Our largest cohort yet completed twelve weeks of hands-on labs, capstone projects and industry mentorship.'),
  },
];

const getServiceCards = (t) => [
  { icon: Code, title: t('home.services.card1.title', 'Digital Products'), text: t('home.services.card1.text', 'Build modern platforms and tools'), to: '/products' },
  { icon: Briefcase, title: t('home.services.card2.title', 'Consulting Services'), text: t('home.services.card2.text', 'Strategic guidance for digital systems'), to: '/consultations' },
  { icon: GraduationCap, title: t('home.services.card3.title', 'Professional Training'), text: t('home.services.card3.text', 'Develop skills for the future'), to: '/courses' },
];

export default function HomePage() {
  const { t } = useTranslation();
  const [activeSlide, setActiveSlide] = useState(0);
  const heroSlides = getHeroSlides(t);
  const newsCards = getNewsCards(t);
  
  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide(v => (v + 1) % heroSlides.length), 6000);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

  const slide = heroSlides[activeSlide];
  const openVacanciesCount = 3;

  return (
    <div className="reference-home">
      <section className="reference-hero" aria-label="Featured services">
        {heroSlides.map((item, index) => (
          <div className={`reference-hero__slide ${index === activeSlide ? 'is-active' : ''}`} key={item.eyebrow} aria-hidden={index !== activeSlide}>
            <img src={item.image} alt="" />
            <div className="reference-hero__overlay" />
          </div>
        ))}
        <div className="reference-hero__content">
          <div className="reference-eyebrow"><span />{slide.eyebrow || t('home.hero.featured', 'Featured')}</div>
          <h1>{slide.title || t('home.hero.welcome', 'Welcome to gCODE')}</h1>
          <p>{slide.text || t('home.hero.discover', 'Discover our services and solutions')}</p>
          <div className="reference-hero__actions">
            <Link to={slide.to} className="reference-btn reference-btn--orange">{slide.primary || t('home.hero.learnMore', 'Learn More')}<ArrowRight size={18} /></Link>
            <Link to="/about" className="reference-btn reference-btn--outline">{t('home.hero.aboutUs', 'About Us')}</Link>
          </div>
        </div>
        <button className="reference-hero__arrow reference-hero__arrow--left" onClick={() => setActiveSlide(v => (v - 1 + heroSlides.length) % heroSlides.length)} aria-label="Previous slide"><ChevronLeft size={22} /></button>
        <button className="reference-hero__arrow reference-hero__arrow--right" onClick={() => setActiveSlide(v => (v + 1) % heroSlides.length)} aria-label="Next slide"><ChevronRight size={22} /></button>
        <div className="reference-hero__dots" aria-label="Slide controls">
          {heroSlides.map((item, index) => <button key={item.eyebrow} className={index === activeSlide ? 'active' : ''} onClick={() => setActiveSlide(index)} aria-label={`Slide ${index + 1}`} />)}
        </div>
      </section>

      <section className="reference-stats" aria-label="gCODE impact">
        {[
          ['120+', t('home.stats.projects', 'PROJECTS DELIVERED')],
          ['45+', t('home.stats.clients', 'INSTITUTIONAL CLIENTS')],
          ['3,200+', t('home.stats.trainees', 'TRAINEES CERTIFIED')],
          ['4', t('home.stats.branches', 'BRANCHES NATIONWIDE')],
        ].map(([value, label]) => <div key={label}><strong>{value.replace('+', '')}<em>+</em></strong><span>{label}</span></div>)}
      </section>

      <section className="reference-section reference-news">
        <div className="reference-container">
          <div className="reference-section-head">
            <div>
              <h2>{t('home.news.title', 'Latest news from gCODE')}</h2>
              <p>{t('home.news.subtitle', 'Stay updated with our newest announcements and developments.')}</p>
            </div>
            <Link to="/news" className="reference-text-link">{t('home.news.readAll', 'Read all news')} <ArrowRight size={17} /></Link>
          </div>
          <div className="reference-news-grid">
            {newsCards.map(card => (
              <article className="reference-news-card" key={card.title}>
                <div className="reference-news-card__image"><img src={card.image} alt="" /><span>{t(`home.news.${card.tag.toLowerCase()}`, card.tag)}</span></div>
                <div className="reference-news-card__body">
                  <div className="reference-news-card__meta"><Calendar size={15} /> {card.date} <i>·</i> {card.source}</div>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <Link to="/news">{t('home.news.readMore', 'Read more')} <ArrowRight size={15} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="reference-section reference-services">
        <div className="reference-container">
          <div className="reference-section-head centered">
            <div><span className="reference-kicker">{t('home.services.kicker', 'OUR SERVICES')}</span><h2>{t('home.services.title', 'What we offer')}</h2><p>{t('home.services.subtitle', 'Comprehensive solutions for your digital transformation.')}</p></div>
          </div>
          <div className="reference-service-grid">
            {getServiceCards(t).map(({ icon: Icon, title, text, to }) => <Link className="reference-service-card" to={to} key={title}><span className="reference-service-card__icon"><Icon size={24} /></span><h3>{title}</h3><p>{text}</p><span className="reference-service-card__link">{t('home.services.learnMore', 'Learn more')} <ArrowRight size={15} /></span></Link>)}
          </div>
        </div>
      </section>

      <section className="reference-section reference-why-choose" aria-label="Why choose gCODE">
        <div className="reference-container reference-why-choose__grid">
          <div className="reference-why-choose__copy">
            <span className="reference-kicker">{t('home.whyChooseUs.kicker', 'WHY CHOOSE GCODE')}</span>
            <h2>{t('home.whyChooseUs.title', 'Built for impact')}</h2>
            <p className="reference-why-choose__intro">{t('home.whyChooseUs.intro', 'We combine technical excellence with deep understanding of local needs.')}</p>
            <div className="reference-why-choose__points">
              <div className="reference-why-choose__point"><span>01</span><div><h3>{t('home.whyChooseUs.points.p1.title', 'Built for local realities')}</h3><p>{t('home.whyChooseUs.points.p1.text', 'Offline-first design...')}</p></div></div>
              <div className="reference-why-choose__point"><span>02</span><div><h3>{t('home.whyChooseUs.points.p2.title', 'One team, end to end')}</h3><p>{t('home.whyChooseUs.points.p2.text', 'Advisory, engineering...')}</p></div></div>
              <div className="reference-why-choose__point"><span>03</span><div><h3>{t('home.whyChooseUs.points.p3.title', 'Knowledge transfer by default')}</h3><p>{t('home.whyChooseUs.points.p3.text', 'Every delivery ships...')}</p></div></div>
              <div className="reference-why-choose__point"><span>04</span><div><h3>{t('home.whyChooseUs.points.p4.title', 'Secure and standards-aligned')}</h3><p>{t('home.whyChooseUs.points.p4.text', 'Secure development...')}</p></div></div>
            </div>
          </div>
          <div className="reference-why-choose__visual">
            <div className="reference-why-choose__image"><img src={whyChooseUsImage} alt="gCODE Technologies team" /></div>
            <div className="reference-why-choose__badge"><strong>98.5%</strong><span>{t('home.whyChooseUs.badge', 'Practical delivery...')}</span></div>
          </div>
        </div>
      </section>

      <section className="reference-section reference-opportunities">
        <div className="reference-container">
          <div className="reference-section-head"><div><span className="reference-kicker">{t('home.opportunities.kicker', 'OPPORTUNITIES')}</span><h2>{t('home.opportunities.title', 'Grow with gCODE')}</h2><p>{t('home.opportunities.subtitle', 'Explore professional courses and open roles currently available.')}</p></div><Link to="/vacancies" className="reference-text-link">{t('home.opportunities.viewVacancies', 'View vacancies')} <ArrowRight size={17} /></Link></div>
          <div className="reference-opportunity-grid">
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><GraduationCap size={25} /></div><h3>{t('home.opportunities.card1.title', 'Professional courses')}</h3><p>{t('home.opportunities.card1.text', 'Practical, career-focused learning with clear outcomes.')}</p><Link to="/courses" className="reference-btn reference-btn--orange">{t('home.opportunities.card1.btn', 'Browse courses')}</Link></div>
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><Users size={25} /></div><h3>{t('home.opportunities.card2.title', 'Internships')}</h3><p>{t('home.opportunities.card2.text', 'Build experience through real projects and mentorship.')}</p><Link to="/internships" className="reference-btn reference-btn--orange">{t('home.opportunities.card2.btn', 'Explore internships')}</Link></div>
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><Briefcase size={25} /></div><h3>{t('home.opportunities.card3.title', 'Open positions')}</h3><p>{openVacanciesCount} {t('home.opportunities.card3.text', 'current opportunities are available.')}</p><Link to="/vacancies" className="reference-btn reference-btn--orange">{t('home.opportunities.card3.btn', 'See vacancies')}</Link></div>
          </div>
        </div>
      </section>

      <section className="reference-contact-cta">
        <div className="reference-container">
          <div className="reference-contact-cta__inner">
            <div className="reference-contact-cta__copy">
              <h2 className="reference-contact-cta__title">{t('home.contact.title', 'Let\'s build something that lasts')}</h2>
              <p>{t('home.contact.subtitle', 'Tell us about your system, your team or the skills you want to grow. We reply within one working day.')}</p>
            </div>
            <div className="reference-contact-cta__actions">
              <a href="mailto:info@gcodetech.et" className="reference-btn reference-btn--orange">{t('home.contact.emailBtn', 'Email info@gcodetech.et')} <ArrowRight size={17} /></a>
              <a href="tel:+251922941367" className="reference-btn reference-btn--outline">{t('home.contact.callBtn', 'Call +251 92 294 13 67')}</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
