import Card from '../components/common/Card';
import ChangePasswordForm from '../components/forms/ChangePasswordForm';

export default function ChangePassword() {
  return (
    <div className="profile-page">
      <h1 className="page-title">Change Password</h1>
      <Card>
        <ChangePasswordForm />
      </Card>
    </div>
  );
}
