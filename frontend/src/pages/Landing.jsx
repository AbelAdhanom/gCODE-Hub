import { Link } from 'react-router-dom';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';
import { useAuth } from '../hooks/useAuth';

const FEATURES = [
  {
    icon: '🔐',
    title: 'Secure Login',
    description: 'Sign in with an email and password, protected session tokens.',
  },
  {
    icon: '🧑\u200d💼',
    title: 'Editable Profile',
    description: 'Keep your contact details current with a simple edit form.',
  },
  {
    icon: '✉️',
    title: 'Password Recovery',
    description: 'Forgot your password? Reset it in a few clicks with a secure link.',
  },
  {
    icon: '🛡️',
    title: 'Role-based Access',
    description: 'See your role and permissions right from your profile page.',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="landing">
      <section className="landing__hero">
        <span className="landing__eyebrow">Account Portal</span>
        <h1 className="landing__title">Welcome to My app</h1>
        <p className="landing__subtitle">
          A clean, modern account portal to manage your profile, security, and access
          &mdash; all in one place.
        </p>
        <div className="landing__cta">
          <Link to={isAuthenticated ? ROUTES.PROFILE : ROUTES.LOGIN}>
            <Button variant="primary">
              {isAuthenticated ? 'Go to my profile' : 'Get started'}
            </Button>
          </Link>
          {!isAuthenticated && (
            <Link to={ROUTES.FORGOT_PASSWORD}>
              <Button variant="ghost">Forgot password?</Button>
            </Link>
          )}
        </div>
      </section>

      <section className="landing__grid">
        {FEATURES.map((feature) => (
          <Card key={feature.title} className="landing__feature">
            <div className="landing__feature-icon" aria-hidden="true">
              {feature.icon}
            </div>
            <h3>{feature.title}</h3>
            <p>{feature.description}</p>
          </Card>
        ))}
      </section>
    </div>
  );
}
