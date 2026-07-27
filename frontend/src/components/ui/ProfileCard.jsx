import { Link } from 'react-router-dom';
import RoleBadge from './RoleBadge';
import Button from '../common/Button';
import { getInitials } from '../../utils/helpers';
import { ROUTES } from '../../constants/routes';

export default function ProfileCard({ user }) {
  if (!user) return null;
  return (
    <div className="profile-card">
      <div className="profile-card__avatar" aria-hidden="true">
        {getInitials(user.name)}
      </div>
      <div className="profile-card__details">
        <h2 className="profile-card__name">{user.name}</h2>
        <p className="profile-card__email">{user.email}</p>
        <RoleBadge role={user.role} />
      </div>
      <div className="profile-card__actions">
        <Link to={ROUTES.EDIT_PROFILE}>
          <Button variant="secondary">Edit Profile</Button>
        </Link>
        <Link to={ROUTES.CHANGE_PASSWORD}>
          <Button variant="ghost">Change Password</Button>
        </Link>
      </div>
    </div>
  );
}
