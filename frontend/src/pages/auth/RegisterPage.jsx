import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../hooks/useAuth';

export default function RegisterPage() {
  const { register, registerWithGoogle } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [show, setShow] = useState(false);

  const change = field => e => setValues(v => ({ ...v, [field]: e.target.value }));

  const handleGoogleSuccess = async (profile) => {
    setError('');
    setBusy(true);
    try {
      await registerWithGoogle(profile);
      navigate('/login', { replace: true, state: { registered: true, google: true } });
    } catch (err) {
      setError(err.message || 'Unable to create the Google account.');
    } finally {
      setBusy(false);
    }
  };

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (values.password.length < 6) return setError('Password must be at least 6 characters.');
    if (values.password !== values.confirm) return setError('Passwords do not match.');

    setBusy(true);
    try {
      await register({ name: values.name, email: values.email, password: values.password });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message || 'Unable to create the account.');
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

        <span className="auth-greeting-badge">Get started</span>
        
        <div className="auth-form-header">
          <h1>Register</h1>
          <p>Create your gCODE-Hub account.</p>
        </div>

        {error && (
          <div className="alert alert-error auth-alert-v2">{error}</div>
        )}

        <form onSubmit={submit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="reg-name">Full name</label>
            <div className="auth-input-wrap-v2">
              <UserRound size={18} className="auth-input-icon" />
              <input
                id="reg-name"
                className="auth-input-v2 auth-input-email"
                value={values.name}
                onChange={change('name')}
                placeholder="John Doe"
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-email">Email address</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="reg-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={values.email}
                onChange={change('email')}
                placeholder="you@example.com"
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-password">Password</label>
            <div className="auth-input-wrap-v2">
              <LockKeyhole size={18} className="auth-input-icon" />
              <input
                id="reg-password"
                className="auth-input-v2 auth-input-password"
                type={show ? 'text' : 'password'}
                value={values.password}
                onChange={change('password')}
                placeholder="••••••"
                autoComplete="new-password"
                required
              />
              <button type="button" className="auth-eye-v2" onClick={() => setShow(v => !v)}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-confirm">Confirm password</label>
            <div className="auth-input-wrap-v2">
              <LockKeyhole size={18} className="auth-input-icon" />
              <input
                id="reg-confirm"
                className="auth-input-v2 auth-input-password"
                type={show ? 'text' : 'password'}
                value={values.confirm}
                onChange={change('confirm')}
                placeholder="••••••"
                autoComplete="new-password"
                required
              />
            </div>
          </div>

          <button type="submit" className="auth-submit-v2" disabled={busy}>
            {busy ? 'Creating account...' : 'Create account'}
          </button>
        </form>

        <div className="auth-divider-v2"><span>or</span></div>
        <GoogleAuthButton mode="signup" onSuccess={handleGoogleSuccess} onError={setError} disabled={busy} />

        <div className="auth-footer-v2">
          Already have an account? <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
