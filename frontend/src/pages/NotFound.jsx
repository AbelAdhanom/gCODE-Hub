import { Link } from 'react-router-dom';
import Button from '../components/common/Button';
import { ROUTES } from '../constants/routes';

export default function NotFound() {
  return (
    <div className="not-found">
      <h1>404</h1>
      <p>The page you're looking for doesn't exist.</p>
      <Link to={ROUTES.LANDING}>
        <Button variant="primary">Back to home</Button>
      </Link>
    </div>
  );
}
