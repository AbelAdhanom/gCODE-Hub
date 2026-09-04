import { useEffect, useState } from 'react';
import { ArrowRight, ChevronLeft, ChevronRight, Calendar, Users, Code, GraduationCap, Briefcase } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useLanguage } from '../../context/LanguageContext';
import slide1 from '../../assets/reference/slide-1.webp';
import slide2 from '../../assets/reference/slide-2.webp';
import slide3 from '../../assets/reference/slide-3.webp';
import gallery1 from '../../assets/reference/gallery-1.webp';
import gallery2 from '../../assets/reference/gallery-2.webp';
import whyChooseUsImage from '../../assets/reference/slide-1.webp';

const heroSlides = [
  {
    image: slide3,
    eyebrowKey: 'hero.slide1.eyebrow',
    titleKey: 'hero.slide1.title',
    textKey: 'hero.slide1.text',
    primaryKey: 'hero.slide1.primary',
    to: '/consultations',
  },
  {
    image: slide1,
    eyebrowKey: 'hero.slide2.eyebrow',
    titleKey: 'hero.slide2.title',
    textKey: 'hero.slide2.text',
    primaryKey: 'hero.slide2.primary',
    to: '/services',
  },
  {
    image: slide2,
    eyebrowKey: 'hero.slide3.eyebrow',
    titleKey: 'hero.slide3.title',
    textKey: 'hero.slide3.text',
    primaryKey: 'hero.slide3.primary',
    to: '/courses',
  },
];

const newsCards = [
  {
    image: slide3,
    tag: 'NEWS',
    date: 'August 4, 2026',
    source: 'gCODE Newsroom',
    title: 'gCODE signs digital transformation partnership with three regional bureaus',
    text: 'The three-year engagement covers systems assessment, HRM rollout and continuous capacity development for over 400 staff.',
  },
  {
    image: gallery2,
    tag: 'PRODUCT',
    date: 'July 19, 2026',
    source: 'Product Team',
    title: 'Ethiopian Calendar 3.0 released with offline holidays and Amharic widgets',
    text: 'A rebuilt date engine, home-screen widgets and Ge’ez numerals — now serving users across Ethiopia and the diaspora.',
  },
  {
    image: gallery1,
    tag: 'EVENT',
    date: 'June 28, 2026',
    source: 'Training Academy',
    title: '420 trainees graduate from the AI & Cybersecurity cohort',
    text: 'Our largest cohort yet completed twelve weeks of hands-on labs, capstone projects and industry mentorship.',
  },
];

const serviceCards = [
  { icon: Code, titleKey: 'serviceCards.digital.title', textKey: 'serviceCards.digital.text', to: '/products' },
  { icon: Briefcase, titleKey: 'serviceCards.consultancy.title', textKey: 'serviceCards.consultancy.text', to: '/consultations' },
  { icon: GraduationCap, titleKey: 'serviceCards.training.title', textKey: 'serviceCards.training.text', to: '/courses' },
];

export default function HomePage() {
  const [activeSlide, setActiveSlide] = useState(0);
  const { t } = useLanguage();
  useEffect(() => {
    const timer = window.setInterval(() => setActiveSlide(v => (v + 1) % heroSlides.length), 6000);
    return () => window.clearInterval(timer);
  }, []);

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
          <div className="reference-eyebrow"><span />{t(slide.eyebrowKey)}</div>
          <h1>{t(slide.titleKey)}</h1>
          <p>{t(slide.textKey)}</p>
          <div className="reference-hero__actions">
            <Link to={slide.to} className="reference-btn reference-btn--orange">{t(slide.primaryKey)}<ArrowRight size={18} /></Link>
            <Link to="/about" className="reference-btn reference-btn--outline">{t('hero.aboutBtn')}</Link>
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
          ['120+', 'PROJECTS DELIVERED'],
          ['45+', 'INSTITUTIONAL CLIENTS'],
          ['3,200+', 'TRAINEES CERTIFIED'],
          ['4', 'BRANCHES NATIONWIDE'],
        ].map(([value, label]) => <div key={label}><strong>{value.replace('+', '')}<em>+</em></strong><span>{label}</span></div>)}
      </section>

      <section className="reference-section reference-news">
        <div className="reference-container">
          <div className="reference-section-head">
            <div>
              <h2>{t('homepage.newsSection.title')}</h2>
              <p>{t('homepage.newsSection.subtitle')}</p>
            </div>
            <Link to="/news" className="reference-text-link">{t('homepage.newsSection.readAll')} <ArrowRight size={17} /></Link>
          </div>
          <div className="reference-news-grid">
            {newsCards.map(card => (
              <article className="reference-news-card" key={card.title}>
                <div className="reference-news-card__image"><img src={card.image} alt="" /><span>{card.tag}</span></div>
                <div className="reference-news-card__body">
                  <div className="reference-news-card__meta"><Calendar size={15} /> {card.date} <i>·</i> {card.source}</div>
                  <h3>{card.title}</h3>
                  <p>{card.text}</p>
                  <Link to="/news">{t('homepage.newsSection.readMore')} <ArrowRight size={15} /></Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="reference-section reference-services">
        <div className="reference-container">
          <div className="reference-section-head centered">
            <div><span className="reference-kicker">{t('homepage.servicesSection.kicker')}</span><h2>{t('homepage.servicesSection.title')}</h2><p>{t('homepage.servicesSection.subtitle')}</p></div>
          </div>
          <div className="reference-service-grid">
            {serviceCards.map(({ icon: Icon, titleKey, textKey, to }) => <Link className="reference-service-card" to={to} key={titleKey}><span className="reference-service-card__icon"><Icon size={24} /></span><h3>{t(titleKey)}</h3><p>{t(textKey)}</p><span className="reference-service-card__link">{t('homepage.servicesSection.explore')} <ArrowRight size={15} /></span></Link>)}
          </div>
        </div>
      </section>

      <section className="reference-section reference-why-choose" aria-label="Why choose gCODE">
        <div className="reference-container reference-why-choose__grid">
          <div className="reference-why-choose__copy">
            <span className="reference-kicker">{t('homepage.whyChoose.kicker')}</span>
            <h2>{t('homepage.whyChoose.title')}</h2>
            <p className="reference-why-choose__intro">{t('homepage.whyChoose.intro')}</p>
            <div className="reference-why-choose__points">
              <div className="reference-why-choose__point"><span>01</span><div><h3>Built for local realities</h3><p>Offline-first design, Amharic and Ge’ez support, and low-bandwidth performance are defaults, not add-ons.</p></div></div>
              <div className="reference-why-choose__point"><span>02</span><div><h3>One team, end to end</h3><p>Advisory, engineering, training and support sit under one roof, so accountability never gets handed off.</p></div></div>
              <div className="reference-why-choose__point"><span>03</span><div><h3>Knowledge transfer by default</h3><p>Every delivery ships with documentation, admin training and a capacity plan for your own team.</p></div></div>
              <div className="reference-why-choose__point"><span>04</span><div><h3>Secure and standards-aligned</h3><p>Secure development practices, role-based access control and audit trails across every platform we build.</p></div></div>
            </div>
          </div>
          <div className="reference-why-choose__visual">
            <div className="reference-why-choose__image"><img src={whyChooseUsImage} alt="gCODE Technologies team working together on digital systems" /></div>
            <div className="reference-why-choose__badge"><strong>98.5%</strong><span>Practical delivery with knowledge transfer and support built into every engagement.</span></div>
          </div>
        </div>
      </section>

      <section className="reference-section reference-opportunities">
        <div className="reference-container">
          <div className="reference-section-head"><div><span className="reference-kicker">OPPORTUNITIES</span><h2>Grow with gCODE</h2><p>Explore professional courses and open roles currently available.</p></div><Link to="/vacancies" className="reference-text-link">View vacancies <ArrowRight size={17} /></Link></div>
          <div className="reference-opportunity-grid">
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><GraduationCap size={25} /></div><h3>Professional courses</h3><p>Practical, career-focused learning with clear outcomes.</p><Link to="/courses" className="reference-btn reference-btn--orange">Browse courses</Link></div>
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><Users size={25} /></div><h3>Internships</h3><p>Build experience through real projects and mentorship.</p><Link to="/internships" className="reference-btn reference-btn--orange">Explore internships</Link></div>
            <div className="reference-opportunity-card"><div className="reference-opportunity-icon"><Briefcase size={25} /></div><h3>Open positions</h3><p>{openVacanciesCount} current opportunities are available.</p><Link to="/vacancies" className="reference-btn reference-btn--orange">See vacancies</Link></div>
          </div>
        </div>
      </section>

      <section className="reference-contact-cta">
        <div className="reference-container">
          <div className="reference-contact-cta__inner">
            <div className="reference-contact-cta__copy">
              <h2 className="reference-contact-cta__title">Let's build something that lasts</h2>
              <p>Tell us about your system, your team or the skills you want to grow. We reply within one working day.</p>
            </div>
            <div className="reference-contact-cta__actions">
              <a href="mailto:info@gcodetech.et" className="reference-btn reference-btn--orange">Email info@gcodetech.et <ArrowRight size={17} /></a>
              <a href="tel:+251922941367" className="reference-btn reference-btn--outline">Call +251 92 294 13 67</a>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
