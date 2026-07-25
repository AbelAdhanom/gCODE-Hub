import Card from '../components/common/Card';
import ProfileForm from '../components/forms/ProfileForm';

export default function EditProfile() {
  return (
    <div className="profile-page">
      <h1 className="page-title">Edit Profile</h1>
      <Card>
        <ProfileForm />
      </Card>
    </div>
  );
}
