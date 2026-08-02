import Card from '../components/common/Card';
import Spinner from '../components/common/Spinner';
import ProfileCard from '../components/ui/ProfileCard';
import ProfileInfo from '../components/ui/ProfileInfo';
import { useAuth } from '../hooks/useAuth';

export default function Profile() {
  const { user, initializing } = useAuth();

  if (initializing) {
    return <Spinner label="Loading your profile..." />;
  }

  return (
    <div className="profile-page">
      <h1 className="page-title">My Profile</h1>

      <Card className="profile-page__summary">
        <ProfileCard user={user} />
      </Card>

      <Card>
        <h2 className="section-title">Account details</h2>
        <ProfileInfo user={user} />
      </Card>
    </div>
  );
}
