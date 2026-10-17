import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import { authApi } from '../../services/authApi';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,128}$';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const token = searchParams.get('token') || '';

  const submit = async event => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }
    setBusy(true);
    try {
      await authApi.resetPassword(token, password);
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (requestError) {
      setError(requestError.message || 'Could not reset your password.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <section className="auth-card-v2">
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2"><h2>gCODE-<span>Hub</span></h2><p>{t('auth.securePortal')}</p></div>
        </div>
        <div className="auth-form-header"><h1>Set a new password</h1><p>Use 12 or more characters with uppercase and lowercase letters, a number, and a symbol.</p></div>
        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}
        {!token ? (
          <div className="auth-footer-v2">This reset link is missing or invalid. <Link to="/forgot-password">Request a new link</Link></div>
        ) : (
          <form onSubmit={submit} className="auth-fields">
            <div className="auth-field">
              <label htmlFor="new-password">{t('auth.password')}</label>
              <input id="new-password" className="auth-input-v2" type="password" autoComplete="new-password" minLength={12} maxLength={128} pattern={passwordPattern} title="Use at least 12 characters with uppercase and lowercase letters, a number, and a symbol." value={password} onChange={event => setPassword(event.target.value)} required />
            </div>
            <div className="auth-field">
              <label htmlFor="confirm-new-password">Confirm password</label>
              <input id="confirm-new-password" className="auth-input-v2" type="password" autoComplete="new-password" minLength={12} maxLength={128} value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} required />
            </div>
            <button type="submit" className="auth-submit-v2" disabled={busy}>{busy ? 'Saving…' : 'Reset password'}</button>
          </form>
        )}
      </section>
    </div>
  );
}
