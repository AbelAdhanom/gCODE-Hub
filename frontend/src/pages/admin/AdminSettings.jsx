import { useState } from 'react';
import { KeyRound, Mail, Save, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import { authApi } from '../../services/authApi';

export default function AdminSettings() {
  const { user, updateAdminCredentials } = useAuth();
  const current = authApi.getAdminCredentials();
  const [email, setEmail] = useState(current.email);
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setMessage('');
    setError('');
    if (password !== confirm) return setError('New passwords do not match.');

    setSaving(true);
    try {
      await updateAdminCredentials({ email, password });
      setPassword('');
      setConfirm('');
      setMessage('Admin credentials updated successfully. Your new email and password will be required at the next login.');
    } catch (err) {
      setError(err.message || 'Could not update credentials.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="wave-bg admin-page">
      <div className="page-container">
        <div className="page-header">
          <div className="badge badge-teal">Security</div>
          <h1 className="page-title">Account Settings</h1>
          <p className="page-subtitle">Manage the administrator email address and password used for future sign-ins.</p>
        </div>

        <div className="settings-grid">
          <section className="card settings-card">
            <div className="settings-heading"><ShieldCheck size={22} /><div><h2>Admin credentials</h2><p>Currently signed in as <strong>{user?.email}</strong></p></div></div>

            {message && <div className="alert alert-success">{message}</div>}
            {error && <div className="alert alert-error">{error}</div>}

            <form onSubmit={submit} className="settings-form">
              <div className="form-group">
                <label htmlFor="admin-email">Admin email</label>
                <div className="auth-input-wrap"><Mail size={17} /><input id="admin-email" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} required /></div>
              </div>
              <div className="form-group">
                <label htmlFor="admin-password">New password</label>
                <div className="auth-input-wrap"><KeyRound size={17} /><input id="admin-password" className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} minLength={6} required /></div>
              </div>
              <div className="form-group">
                <label htmlFor="admin-confirm">Confirm new password</label>
                <input id="admin-confirm" className="input" type="password" value={confirm} onChange={e => setConfirm(e.target.value)} minLength={6} required /></div>
              <button className="btn btn-primary" disabled={saving}><Save size={16} /> {saving ? 'Saving…' : 'Save changes'}</button>
            </form>
          </section>

          <aside className="card settings-note">
            <div className="settings-note__icon"><KeyRound size={22} /></div>
            <h2>Important</h2>
            <p>Credentials are stored in this frontend's localStorage because this project currently uses mock authentication.</p>
            <ul>
              <li>Your old password stops working immediately.</li>
              <li>Logging out requires the newly saved credentials.</li>
              <li>For production, move credential verification to a secure backend and never store plaintext passwords in localStorage.</li>
            </ul>
          </aside>
        </div>
      </div>
    </div>
  );
}
