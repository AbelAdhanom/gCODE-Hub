import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../../services/publicApi';
import { ROUTES } from '../../constants/routes';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Spinner from '../../components/common/Spinner';
import {
  Icon,
  faLightbulb,
  faScrewdriverWrench,
  faCloud,
  faShieldHalved,
  faChartBar,
  faGraduationCap,
} from '../../components/common/Icon';

const SERVICE_OFFERINGS = [
  {
    icon: faLightbulb,
    title: 'IT Consultancy',
    description:
      'Strategic technology advice to help your organisation plan, procure, and implement the right solutions.',
  },
  {
    icon: faScrewdriverWrench,
    title: 'Custom Software Development',
    description:
      'End-to-end design and build of web and mobile applications tailored to your business needs.',
  },
  {
    icon: faCloud,
    title: 'Cloud & Infrastructure',
    description:
      'Cloud migration, architecture reviews, and managed infrastructure on AWS, Azure, or on-premise.',
  },
  {
    icon: faShieldHalved,
    title: 'Security & Compliance',
    description:
      'Vulnerability assessments, penetration testing, and compliance readiness for Ethiopian regulations.',
  },
  {
    icon: faChartBar,
    title: 'Data & Analytics',
    description:
      'Data pipelines, dashboards, and business intelligence solutions to drive evidence-based decisions.',
  },
  {
    icon: faGraduationCap,
    title: 'Corporate Training',
    description:
      'Customised team training programmes delivered at your workplace or online.',
  },
];

export default function ServicesPage() {
  const [portfolio, setPortfolio] = useState([]);
  const [testimonials, setTestimonials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([publicApi.getPortfolio(), publicApi.getTestimonials()])
      .then(([p, t]) => {
        setPortfolio(p);
        setTestimonials(t.slice(0, 2));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page page--services">
      <header className="page__hero">
        <h1>Services</h1>
        <p>
          From consultancy to custom software — we partner with Ethiopian organisations to
          build technology that works.
        </p>
        <Link to={ROUTES.CONTACT}>
          <Button variant="primary">Request a consultation</Button>
        </Link>
      </header>

      {/* Offerings */}
      <section className="section">
        <h2 className="section__title">What we do</h2>
        <div className="card-grid card-grid--three">
          {SERVICE_OFFERINGS.map((s) => (
            <Card key={s.title} className="offer-card">
              <span className="offer-card__icon" aria-hidden="true">
                <Icon icon={s.icon} />
              </span>
              <h3>{s.title}</h3>
              <p>{s.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Portfolio */}
      {loading ? (
        <Spinner label="Loading portfolio…" />
      ) : (
        portfolio.length > 0 && (
          <section className="section">
            <h2 className="section__title">Selected work</h2>
            <div className="card-grid">
              {portfolio.map((item) => (
                <Card key={item.id} className="portfolio-card">
                  {item.imageUrl && (
                    <img
                      src={item.imageUrl}
                      alt={item.title}
                      className="portfolio-card__image"
                    />
                  )}
                  <h3 className="portfolio-card__title">{item.title}</h3>
                  {item.client && (
                    <p className="portfolio-card__client">Client: {item.client}</p>
                  )}
                  <p>{item.description}</p>
                  {item.tags?.length > 0 && (
                    <ul className="tag-list" aria-label="Technologies used">
                      {item.tags.map((tag) => (
                        <li key={tag} className="tag-list__item">{tag}</li>
                      ))}
                    </ul>
                  )}
                </Card>
              ))}
            </div>
          </section>
        )
      )}

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section section--muted">
          <h2 className="section__title">Client feedback</h2>
          <div className="card-grid">
            {testimonials.map((t) => (
              <Card key={t.id} className="testimonial-card">
                <p className="testimonial-card__content">"{t.content}"</p>
                <p className="testimonial-card__author">
                  <strong>{t.authorName}</strong>
                  {t.authorRole && `, ${t.authorRole}`}
                  {t.organization && ` — ${t.organization}`}
                </p>
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="section section--cta">
        <h2>Ready to start?</h2>
        <p>Tell us about your project and we'll get back to you within one business day.</p>
        <Link to={ROUTES.CONTACT}>
          <Button variant="primary">Get in touch</Button>
        </Link>
      </section>
    </div>
  );
}
