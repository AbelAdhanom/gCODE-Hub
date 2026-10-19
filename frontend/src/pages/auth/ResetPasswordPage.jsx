import { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import { authApi } from '../../services/authApi';
import AuthLanguageSwitch from '../../components/auth/AuthLanguageSwitch';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,128}$';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const token = searchParams.get('token') || location.state?.token || '';
  const email = searchParams.get('email') || location.state?.email || '';

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError(t('auth.noResetSession'));
      return;
    }

    if (password !== confirmPassword) {
      setError(t('auth.errors.passwordMismatch') || 'Passwords do not match.');
      return;
    }

    setBusy(true);
    try {
      await authApi.resetPassword({ token, password });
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
        <AuthLanguageSwitch />
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>{t('auth.securePortal')}</p>
          </div>
        </div>

        <div className="auth-form-header">
          <h1>{t('auth.resetPassword')}</h1>
          <p>
            {email
              ? `${t('auth.chooseNewPassword')} (${email})`
              : t('auth.chooseNewPassword')}
          </p>
        </div>

        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}

        {!token ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ display: 'inline-flex', padding: 12, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', marginBottom: 12 }}>
              <ShieldAlert size={28} />
            </div>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: 16 }}>
              {t('auth.noResetSession')}
            </p>
            <Link
              to="/forgot-password"
              className="auth-submit-v2"
              style={{ display: 'inline-block', textAlign: 'center', textDecoration: 'none', lineHeight: '42px', height: 42 }}
            >
              {t('auth.requestNewCode')}
            </Link>
            <div style={{ marginTop: 14 }}>
              <Link to="/login" style={{ fontSize: '0.82rem', color: '#64748b' }}>
                {t('auth.signIn')}
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-fields">
            <div className="auth-field">
              <label htmlFor="new-password">{t('auth.password')}</label>
              <div className="auth-input-wrap-v2">
                <input
                  id="new-password"
                  className="auth-input-v2"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  pattern={passwordPattern}
                  title="Use at least 12 characters with uppercase and lowercase letters, a number, and a symbol."
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoFocus
                  required
                />
                <button
                  type="button"
                  className="auth-eye-v2"
                  onClick={() => setShowPassword((v) => !v)}
                  aria-label={showPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-new-password">{t('auth.confirmPassword')}</label>
              <div className="auth-input-wrap-v2">
                <input
                  id="confirm-new-password"
                  className="auth-input-v2"
                  type={showConfirmPassword ? 'text' : 'password'}
                  autoComplete="new-password"
                  minLength={12}
                  maxLength={128}
                  placeholder="••••••••••••"
                  value={confirmPassword}
                  onChange={(event) => setConfirmPassword(event.target.value)}
                  required
                />
                <button
                  type="button"
                  className="auth-eye-v2"
                  onClick={() => setShowConfirmPassword((v) => !v)}
                  aria-label={showConfirmPassword ? t('auth.hidePassword') : t('auth.showPassword')}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-v2"
              disabled={busy || !password || !confirmPassword}
            >
              {busy ? t('auth.savingNewPassword') : t('auth.resetPassword')}
            </button>

            <div className="auth-footer-v2" style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <Link to="/login">{t('auth.signIn')}</Link>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
