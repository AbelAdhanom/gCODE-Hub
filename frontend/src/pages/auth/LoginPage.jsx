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
    <div className="auth-page wave-bg">
      <div className="auth-card card">
        <div className="auth-brand">
          <img className="auth-brand__logo" src={gcodeLogo} alt="gCODE-Hub logo" />
          <div><strong>gCODE<span>-Hub</span></strong><small>Secure Portal</small></div>
        </div>
        <div className="page-header auth-header">
          <div className="badge badge-teal">Welcome back</div>
          <h1 className="page-title">Sign in</h1>
          <p className="page-subtitle">Access your gCODE-Hub account securely.</p>
        </div>

        {location.state?.registered && (
          <div className="alert alert-success auth-alert">
            Account created successfully. Please sign in with your new credentials.
          </div>
        )}
        {error && <div className="alert alert-error auth-alert"><ShieldCheck size={17} /> {error}</div>}

        <form onSubmit={submit} className="auth-form-new">
          <div className="form-group">
            <label htmlFor="login-email">Email address</label>
            <div className="auth-input-wrap">
              <Mail size={17} />
              <input id="login-email" className="input" type="email" value={email} onChange={e => setEmail(e.target.value)} autoComplete="email" placeholder="you@example.com" required />
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="login-password">Password</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={17} />
              <input id="login-password" className="input" type={show ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)} autoComplete="current-password" placeholder="Enter your password" required />
              <button type="button" className="auth-eye" onClick={() => setShow(v => !v)} aria-label={show ? 'Hide password' : 'Show password'}>
                {show ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          </div>

          <button className="btn btn-primary btn-lg auth-submit" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
        </form>

        <div className="auth-divider"><span>or</span></div>
        <GoogleAuthButton onSuccess={handleGoogleSuccess} onError={setError} />

        <div className="auth-footer">
          <span>Don't have an account?</span>
          <Link to="/register">Create account</Link>
        </div>

      </div>
    </div>
  );
}
