import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { publicApi } from '../services/publicApi';
import { ROUTES, courseDetailPath } from '../constants/routes';
import Button from '../components/common/Button';
import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import {
  Icon,
  faGraduationCap,
  faLightbulb,
  faScrewdriverWrench,
} from '../components/common/Icon';

export default function Home() {
  const [testimonials, setTestimonials] = useState([]);
  const [courses, setCourses] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      publicApi.getTestimonials(),
      publicApi.getCourses(),
    ])
      .then(([t, c]) => {
        setTestimonials(t.slice(0, 3));
        setCourses(c.slice(0, 3));
      })
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="page page--home">
      {/* Hero */}
      <section className="hero">
        <span className="hero__eyebrow">Ethiopia's Tech Training &amp; Services Hub</span>
        <h1 className="hero__title">Build the skills that move Ethiopia forward</h1>
        <p className="hero__subtitle">
          Professional training, software consultancy, and technology services — delivered
          by practitioners with real-world experience.
        </p>
        <div className="hero__cta">
          <Link to={ROUTES.COURSES}>
            <Button variant="primary">Browse courses</Button>
          </Link>
          <Link to={ROUTES.CONTACT}>
            <Button variant="ghost">Get in touch</Button>
          </Link>
        </div>
      </section>

      {/* Featured courses */}
      <section className="section">
        <div className="section__header">
          <h2 className="section__title">Featured courses</h2>
          <Link to={ROUTES.COURSES} className="section__link">View all →</Link>
        </div>

        {loading ? (
          <Spinner label="Loading courses…" />
        ) : (
          <div className="card-grid">
            {courses.map((course) => (
              <Card key={course.id} className="course-card">
                <span className="course-card__badge">{course.category}</span>
                <h3 className="course-card__title">{course.title}</h3>
                <p className="course-card__meta">
                  {course.level} · {course.deliveryMode}
                  {course.branch ? ` · ${course.branch.city}` : ''}
                </p>
                <p className="course-card__desc">{course.description}</p>
                <Link to={courseDetailPath(course.slug)}>
                  <Button variant="secondary" size="sm">Learn more</Button>
                </Link>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Testimonials */}
      {testimonials.length > 0 && (
        <section className="section section--muted">
          <h2 className="section__title">What our community says</h2>
          <div className="card-grid">
            {testimonials.map((t) => (
              <Card key={t.id} className="testimonial-card">
                <p className="testimonial-card__content">"{t.content}"</p>
                <p className="testimonial-card__author">
                  <strong>{t.authorName}</strong>
                  {t.authorRole && `, ${t.authorRole}`}
                  {t.organization && ` — ${t.organization}`}
                </p>
                {t.rating && (
                  <p className="testimonial-card__rating" aria-label={`Rating: ${t.rating} out of 5`}>
                    {'★'.repeat(t.rating)}{'☆'.repeat(5 - t.rating)}
                  </p>
                )}
              </Card>
            ))}
          </div>
        </section>
      )}

      {/* Services strip */}
      <section className="section">
        <h2 className="section__title">What we offer</h2>
        <div className="card-grid card-grid--three">
          {[
            { icon: faGraduationCap, title: 'Training programs', desc: 'Hands-on courses led by industry practitioners.', to: ROUTES.COURSES },
            { icon: faLightbulb, title: 'IT Consultancy', desc: 'Strategy, architecture, and system design for your organisation.', to: ROUTES.SERVICES },
            { icon: faScrewdriverWrench, title: 'Software development', desc: 'Custom solutions built and maintained by our expert team.', to: ROUTES.SERVICES },
          ].map((item) => (
            <Card key={item.title} className="offer-card">
              <span className="offer-card__icon" aria-hidden="true">
                <Icon icon={item.icon} />
              </span>
              <h3>{item.title}</h3>
              <p>{item.desc}</p>
              <Link to={item.to}><Button variant="ghost" size="sm">Find out more</Button></Link>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
