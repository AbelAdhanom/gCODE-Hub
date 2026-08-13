import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleSuccess = async (profile) => {
    setError('');
    try {
      const { user } = await loginWithGoogle(profile);
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Google sign-in failed.');
    }
  };

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      const { user } = await login(email, password);
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <div className="auth-card-v2">
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>Secure Portal</p>
          </div>
        </div>

        <span className="auth-greeting-badge">Welcome back</span>
        
        <div className="auth-form-header">
          <h1>Sign in</h1>
          <p>Access your gCODE-Hub account securely.</p>
        </div>

        {location.state?.registered && (
          <div className="alert alert-success auth-alert-v2">
            <ShieldCheck size={17} />
            Account created successfully. Please sign in with your new credentials.
          </div>
        )}
        {error && (
          <div className="alert alert-error auth-alert-v2">
            <ShieldCheck size={17} /> {error}
          </div>
        )}

        <form onSubmit={submit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="login-email">Email address</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="login-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                placeholder="you@example.com"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">Password</label>
            <div className="auth-input-wrap-v2">
              <LockKeyhole size={18} className="auth-input-icon" />
              <input
                id="login-password"
                className="auth-input-v2 auth-input-password"
                type={show ? 'text' : 'password'}
                value={password}
                onChange={e => setPassword(e.target.value)}
                autoComplete="current-password"
                placeholder="••••••"
                required
              />
              <button
                type="button"
                className="auth-eye-v2"
                onClick={() => setShow(v => !v)}
                aria-label={show ? 'Hide password' : 'Show password'}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-v2" disabled={busy}>
            {busy ? 'Signing in...' : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider-v2"><span>or</span></div>
        
        <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={setError} />

        <div className="auth-footer-v2">
          Don't have an account? <Link to="/register">Create account</Link>
        </div>
      </div>
    </div>
  );
}
