import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';
import {
  Icon,
  faLaptopCode,
  faGraduationCap,
  faCompass,
  faGlobe,
} from '../components/common/Icon';

const SERVICES = [
  {
    icon: faLaptopCode,
    title: 'Software Development',
    description: 'Custom platforms, mobile apps and enterprise systems built to scale.',
  },
  {
    icon: faGraduationCap,
    title: 'Training & LMS',
    description: 'Hands-on courses with live progress tracking and certificates.',
  },
  {
    icon: faCompass,
    title: 'Consultancy',
    description: 'Technology advisory and digital-transformation guidance.',
  },
  {
    icon: faGlobe,
    title: 'Business Solutions',
    description: 'Web presence, integrations and back-office tools for growth.',
  },
];

const COURSES = [
  {
    tag: 'Software',
    title: 'Full-Stack Development',
    level: 'Intermediate',
    duration: '12 weeks',
    description: 'Build modern web apps with React, NestJS and PostgreSQL.',
  },
  {
    tag: 'Data',
    title: 'Data & Analytics',
    level: 'Beginner',
    duration: '8 weeks',
    description: 'Turn raw data into clear, decision-ready dashboards.',
  },
  {
    tag: 'Careers',
    title: 'Career Launch',
    level: 'All levels',
    duration: '6 weeks',
    description: 'Portfolio, CV and interview preparation for tech roles.',
  },
  {
    tag: 'Design',
    title: 'UI/UX Foundations',
    level: 'Beginner',
    duration: '6 weeks',
    description: 'Learn design thinking and craft interfaces people love.',
  },
];

const TESTIMONIALS = [
  {
    quote: 'The training program changed how our team ships software.',
    name: 'Meron Girma',
    role: 'Product Lead',
  },
  {
    quote: 'Clear, practical and genuinely useful. Highly recommended.',
    name: 'Yonas Ayele',
    role: 'Software Engineer',
  },
  {
    quote: 'Professional delivery from scoping all the way to launch.',
    name: 'Sara Kebede',
    role: 'Founder, local startup',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="home container">
      {/* Hero */}
      <section id="home" className="home__hero">
        <span className="home__eyebrow eyebrow">gCODE Technologies</span>
        <h1 className="home__title">
          Your digital front door to skills, services &amp; opportunity
        </h1>
        <p className="home__subtitle">
          Discover gCODE&apos;s services, enroll in training, apply for jobs and submit
          tenders — all from one unified platform with a built-in learning environment.
        </p>
        <div className="home__cta">
          <Link to={isAuthenticated ? ROUTES.PROFILE : ROUTES.LOGIN}>
            <Button variant="primary">
              {isAuthenticated ? 'Go to my profile' : 'Get started'}
            </Button>
          </Link>
          <a href="#courses">
            <Button variant="ghost">Explore courses</Button>
          </a>
        </div>

        <dl className="home__stats">
          <div className="home__stat">
            <dt>15+</dt>
            <dd>Courses &amp; programs</dd>
          </div>
          <div className="home__stat">
            <dt>50+</dt>
            <dd>Projects delivered</dd>
          </div>
          <div className="home__stat">
            <dt>1000+</dt>
            <dd>Learners trained</dd>
          </div>
        </dl>
      </section>

      {/* Services */}
      <section id="services" className="home__section">
        <div className="home__section-head">
          <span className="home__eyebrow eyebrow">What we do</span>
          <h2 className="home__section-title">Services</h2>
          <p className="home__section-sub">Technology services built around your goals.</p>
        </div>
        <div className="home__grid home__grid--services">
          {SERVICES.map((service) => (
            <Card key={service.title} className="home__feature">
              <div className="home__feature-icon" aria-hidden="true">
                <Icon icon={service.icon} />
              </div>
              <h3>{service.title}</h3>
              <p>{service.description}</p>
            </Card>
          ))}
        </div>
      </section>

      {/* Courses */}
      <section id="courses" className="home__section">
        <div className="home__section-head">
          <span className="home__eyebrow eyebrow">Learning</span>
          <h2 className="home__section-title">Courses</h2>
          <p className="home__section-sub">
            Practical, instructor-led training with certificates on completion.
          </p>
        </div>
        <div className="home__grid home__grid--courses">
          {COURSES.map((course) => (
            <Card key={course.title} className="home__course">
              <div className="home__course-meta">
                <span className="home__course-tag">{course.tag}</span>
                <span className="home__course-level">{course.level}</span>
              </div>
              <h3>{course.title}</h3>
              <p className="home__course-duration">{course.duration}</p>
              <p className="home__course-description">{course.description}</p>
              <Link to={isAuthenticated ? ROUTES.PROFILE : ROUTES.LOGIN}>
                <Button variant="secondary" className="home__course-cta">Enroll soon</Button>
              </Link>
            </Card>
          ))}
        </div>
      </section>

      {/* Testimonials */}
      <section id="testimonials" className="home__section">
        <div className="home__section-head">
          <span className="home__eyebrow eyebrow">Trusted</span>
          <h2 className="home__section-title">Testimonials</h2>
          <p className="home__section-sub">What clients and learners say about gCODE.</p>
        </div>
        <div className="home__grid home__grid--testimonials">
          {TESTIMONIALS.map((item) => (
            <Card key={item.name} className="home__testimonial">
              <span className="home__testimonial-quote" aria-hidden="true">&ldquo;</span>
              <p className="home__testimonial-text">{item.quote}</p>
              <p className="home__testimonial-author">
                <strong>{item.name}</strong>
                <span>{item.role}</span>
              </p>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
