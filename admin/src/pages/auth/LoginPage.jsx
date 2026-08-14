import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';

const logo = '/gcode-hub-logo.png';

export default function LoginPage() {
  const [email, setEmail] = useState('admin@example.com');
  const [password, setPassword] = useState('admin123');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const { login } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <div className="auth-card-v2">
        <div className="auth-brand-v2">
          <img src={logo} alt="gCODE-Hub" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>Secure Portal</p>
          </div>
        </div>

        <span className="auth-greeting-badge">Welcome back</span>

        <div className="auth-form-header">
          <h1>Sign in</h1>
          <p>Access your admin dashboard securely.</p>
        </div>

        {error && (
          <div className="alert alert-error auth-alert-v2">
            <ShieldCheck size={17} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="admin-login-email">Email address</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="admin-login-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="admin-login-password">Password</label>
            <div className="auth-input-wrap-v2">
              <LockKeyhole size={18} className="auth-input-icon" />
              <input
                id="admin-login-password"
                className="auth-input-v2 auth-input-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••"
                required
              />
              <button
                type="button"
                className="auth-eye-v2"
                onClick={() => setShow((v) => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-v2" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider-v2"><span>demo</span></div>

        <div className="demo-credential-box">
          Demo credentials: <strong>admin@example.com</strong> / <strong>admin123</strong>
        </div>

        <div className="auth-footer-v2">
          Need an account? <Link to="/register">Create admin account</Link>
        </div>
      </div>
    </div>
  );
}
