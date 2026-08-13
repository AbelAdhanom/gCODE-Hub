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
    <div className="auth-page wave-bg">
      <div className="auth-card card">
        <div className="auth-brand">
          <img className="auth-brand__logo" src={gcodeLogo} alt="gCODE-Hub logo" />
          <div><strong>gCODE<span>-Hub</span></strong><small>Create Account</small></div>
        </div>
        <div className="page-header auth-header">
          <div className="badge badge-teal">New member</div>
          <h1 className="page-title">Create account</h1>
          <p className="page-subtitle">Register once, then sign in to continue.</p>
        </div>

        {error && <div className="alert alert-error auth-alert">{error}</div>}

        <form onSubmit={submit} className="auth-form-new">
          <div className="form-group">
            <label htmlFor="reg-name">Full name</label>
            <div className="auth-input-wrap">
              <UserRound size={17} />
              <input id="reg-name" className="input" value={values.name} onChange={change('name')} placeholder="Your full name" autoComplete="name" required />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="reg-email">Email address</label>
            <div className="auth-input-wrap">
              <Mail size={17} />
              <input id="reg-email" className="input" type="email" value={values.email} onChange={change('email')} placeholder="you@example.com" autoComplete="email" required />
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="reg-password">Password</label>
            <div className="auth-input-wrap">
              <LockKeyhole size={17} />
              <input id="reg-password" className="input" type={show ? 'text' : 'password'} value={values.password} onChange={change('password')} placeholder="At least 6 characters" autoComplete="new-password" required />
              <button type="button" className="auth-eye" onClick={() => setShow(v => !v)}>{show ? <EyeOff size={17} /> : <Eye size={17} />}</button>
            </div>
          </div>
          <div className="form-group">
            <label htmlFor="reg-confirm">Confirm password</label>
            <input id="reg-confirm" className="input" type={show ? 'text' : 'password'} value={values.confirm} onChange={change('confirm')} placeholder="Repeat your password" autoComplete="new-password" required />
          </div>

          <button className="btn btn-primary btn-lg auth-submit" disabled={busy}>
            {busy ? 'Creating account…' : 'Create account'}
          </button>
        </form>

        <div className="auth-divider"><span>or</span></div>
        <GoogleAuthButton mode="signup" onSuccess={handleGoogleSuccess} onError={setError} disabled={busy} />

        <div className="auth-footer">
          <span>Already registered?</span>
          <Link to="/login">Sign in</Link>
        </div>
      </div>
    </div>
  );
}
