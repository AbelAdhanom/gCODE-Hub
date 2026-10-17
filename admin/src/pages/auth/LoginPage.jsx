import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth';
import GoogleSignInButton from './GoogleSignInButton';

const logo = '/gcode-hub-logo.png';

export default function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const navigate = useNavigate();
  const location = useLocation();
  const { login, loginWithGoogle } = useAuth();
  const { t, i18n } = useTranslation();
  const isAmharic = i18n.language.startsWith('am');

  const finishSignIn = (user) => {
    const destination = location.state?.from || '/dashboard';
    navigate(destination, { replace: true });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const { user } = await login(email, password);
      finishSignIn(user);
    } catch (err) {
      const message = err.message || '';
      setError(/invalid email or password/i.test(message) ? t('auth.errors.invalidCredentials') : message || t('auth.errors.invalidCredentials'));
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleSuccess = async (credential) => {
    setLoading(true);
    setError('');
    try {
      const { user } = await loginWithGoogle(credential);
      finishSignIn(user);
    } catch (err) {
      const message = err.message || '';
      setError(/google sign-in failed/i.test(message) ? t('auth.errors.googleSignIn') : message || t('auth.errors.googleSignIn'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <div className="auth-card-v2">
        <div className="auth-language-switch" role="group" aria-label={t('auth.language')}>
          <button type="button" onClick={() => { i18n.changeLanguage('en'); localStorage.setItem('language', 'en'); }} aria-pressed={!isAmharic}>English</button>
          <button type="button" onClick={() => { i18n.changeLanguage('am'); localStorage.setItem('language', 'am'); }} aria-pressed={isAmharic}>አማርኛ</button>
        </div>
        <div className="auth-brand-v2">
          <img src={logo} alt="gCODE-Hub" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>{t('auth.securePortal')}</p>
          </div>
        </div>

        <span className="auth-greeting-badge">{t('auth.welcomeBack')}</span>

        <div className="auth-form-header">
          <h1>{t('auth.signIn')}</h1>
          <p>{t('auth.signInSubtitle')}</p>
        </div>

        {error && (
          <div className="alert alert-error auth-alert-v2">
            <ShieldCheck size={17} /> {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="admin-login-email">{t('auth.email')}</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="admin-login-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="email"
                placeholder={t('auth.emailPlaceholder')}
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="admin-login-password">{t('auth.password')}</label>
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
                aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <Link to="/forgot-password" style={{ color: '#030359', fontSize: '0.85rem', fontWeight: 600 }}>
              {t('auth.forgotPassword')}
            </Link>
          </div>

          <button type="submit" className="auth-submit-v2" disabled={loading}>
            {loading ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>

        <div className="auth-divider-v2"><span>{t('auth.or')}</span></div>
        <GoogleSignInButton key={i18n.language} locale={i18n.language} onSuccess={handleGoogleSuccess} onError={setError} disabled={loading} />
        <div className="auth-footer-v2">{t('auth.administratorOnly')}</div>
      </div>
    </div>
  );
}
