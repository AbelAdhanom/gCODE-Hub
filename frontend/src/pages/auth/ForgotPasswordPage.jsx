import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import { authApi } from '../../services/authApi';
import AuthLanguageSwitch from '../../components/auth/AuthLanguageSwitch';

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async event => {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    setError('');
    try {
      const response = await authApi.requestPasswordReset(email);
      setMessage(response.message);
      setTimeout(() => {
        navigate(`/reset-password?email=${encodeURIComponent(email)}`, {
          state: { email, message: response.message },
        });
      }, 700);
    } catch (requestError) {
      setError(requestError.message || 'Could not request a password reset.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <section className="auth-card-v2">
        <AuthLanguageSwitch />
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>{t('auth.securePortal')}</p>
          </div>
        </div>
        <div className="auth-form-header">
          <h1>Forgot password?</h1>
          <p>Enter your account email to receive a 6-digit verification code.</p>
        </div>
        {message && <div className="alert alert-success auth-alert-v2" role="status">{message}</div>}
        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}
        <form onSubmit={submit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="forgot-email">{t('auth.email')}</label>
            <input
              id="forgot-email"
              className="auth-input-v2"
              type="email"
              autoComplete="email"
              placeholder="name@example.com"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
            />
          </div>
          <button type="submit" className="auth-submit-v2" disabled={busy}>
            {busy ? 'Sending code…' : 'Send 6-digit code'}
          </button>
        </form>
        <div className="auth-footer-v2" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <Link to="/reset-password">Already have a code?</Link>
          <Link to="/login">{t('auth.signIn')}</Link>
        </div>
      </section>
    </div>
  );
}
