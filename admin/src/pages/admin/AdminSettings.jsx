import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Save, AlertCircle } from 'lucide-react';
import PageHeader from '../../components/common/PageHeader';

export default function AdminSettings() {
  const { user, updateAdminCredentials } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    name: user?.name || '',
    email: user?.email || '',
    newPassword: '',
    confirmPassword: '',
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.newPassword !== formData.confirmPassword) {
      alert('Passwords do not match');
      return;
    }
    setIsLoading(true);
    try {
      await updateAdminCredentials({
        name: formData.name,
        email: formData.email,
        password: formData.newPassword || undefined,
      });
      alert('Settings updated successfully');
    } catch (err) {
      alert('Failed to update settings');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div style={{ paddingTop: 32, paddingBottom: 48 }}>
      <div className="page-container">
        <PageHeader 
          badge={{ label: 'SECURITY', className: 'badge-orange' }}
          title="Account Settings"
          subtitle="Manage the administrator email address and password used for future sign-ins."
        />

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 32, marginTop: 32 }}>
          {/* Left Column - Form */}
          <div>
            <form className="card settings-card" onSubmit={handleSubmit}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: '#f3e8ff',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center'
                }}>
                  <span style={{ fontSize: '1.2rem' }}>🔐</span>
                </div>
                <div>
                  <h3 style={{ margin: 0, color: '#030359', fontWeight: 600, fontSize: '1rem' }}>Admin credentials</h3>
                  <p style={{ margin: 0, marginTop: 2, color: '#cbd5e1', fontSize: '0.85rem' }}>Currently signed in as {user?.email}</p>
                </div>
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '1rem' }}>📧</span>
                  Admin email
                </label>
                <input className="input" type="email"
                  value={formData.email}
                  onChange={e => setFormData(p => ({ ...p, email: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ fontSize: '1rem' }}>🔑</span>
                  New password
                </label>
                <input className="input" type="password" placeholder="••••••••"
                  value={formData.newPassword}
                  onChange={e => setFormData(p => ({ ...p, newPassword: e.target.value }))}
                />
              </div>

              <div className="form-group">
                <label>Confirm new password</label>
                <input className="input" type="password"
                  value={formData.confirmPassword}
                  onChange={e => setFormData(p => ({ ...p, confirmPassword: e.target.value }))}
                />
              </div>

              <button type="submit" className="btn btn-primary" style={{ width: '100%', marginTop: 8 }} disabled={isLoading}>
                <Save size={18} />
                Save changes
              </button>
            </form>
          </div>

          {/* Right Column - Important Info */}
          <div>
            <div className="card settings-card info-card">
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 16 }}>
                <div style={{
                  width: 40,
                  height: 40,
                  borderRadius: 8,
                  background: 'rgba(255, 138, 0, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: '#ff8a00'
                }}>
                  <AlertCircle size={20} />
                </div>
                <h3 style={{ margin: 0, color: '#030359', fontWeight: 600, fontSize: '1rem' }}>Important</h3>
              </div>
              
              <p style={{ color: '#64748b', fontSize: '0.9rem', lineHeight: 1.6, marginBottom: 16 }}>
                Credentials are stored in this frontend's localStorage because this project currently uses mock authentication.
              </p>

              <ul style={{ margin: 0, paddingLeft: 20, color: '#64748b', fontSize: '0.9rem', lineHeight: 1.8 }}>
                <li>Your old password stops working immediately.</li>
                <li>Logging out requires the newly saved credentials.</li>
                <li>For production, move credential verification to a secure backend and never store plaintext passwords in localStorage.</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
