import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../hooks/useAuth';

export default function LoginPage() {
  const { t, i18n } = useTranslation();
  const { login, loginWithGoogle } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const isAmharic = i18n.language.startsWith('am');

  const handleGoogleSuccess = async (profile) => {
    setError('');
    try {
      const { user } = await loginWithGoogle(profile);
      navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
    } catch (err) {
      setError(err.message || t('auth.errors.googleSignIn'));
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
      setError(err.message || t('auth.errors.invalidCredentials'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <div className="auth-card-v2">
        <div className="auth-language-switch" role="group" aria-label={t('auth.language')}>
          <button type="button" onClick={() => i18n.changeLanguage('en')} aria-pressed={!isAmharic}>English</button>
          <button type="button" onClick={() => i18n.changeLanguage('am')} aria-pressed={isAmharic}>አማርኛ</button>
        </div>
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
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

        {location.state?.registered && (
          <div className="alert alert-success auth-alert-v2">
            <ShieldCheck size={17} />
            {t('auth.registered')}
          </div>
        )}
        {location.state?.passwordReset && (
          <div className="alert alert-success auth-alert-v2" role="status">
            {t('auth.passwordReset')}
          </div>
        )}
        {error && (
          <div className="alert alert-error auth-alert-v2">
            <ShieldCheck size={17} /> {error}
          </div>
        )}

        <form onSubmit={submit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="login-email">{t('auth.email')}</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="login-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                autoComplete="email"
                placeholder={t('auth.emailPlaceholder')}
                required
              />
            </div>
          </div>

          <div style={{ textAlign: 'right', marginTop: -8 }}>
            <Link to="/forgot-password" style={{ color: '#030359', fontSize: '0.85rem', fontWeight: 600 }}>
              {t('auth.forgotPassword')}
            </Link>
          </div>

          <div className="auth-field">
            <label htmlFor="login-password">{t('auth.password')}</label>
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
                aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <button type="submit" className="auth-submit-v2" disabled={busy}>
            {busy ? t('auth.signingIn') : t('auth.signIn')}
          </button>
        </form>

        <div className="auth-divider-v2"><span>{t('auth.or')}</span></div>
        
        <GoogleAuthButton key={i18n.language} locale={i18n.language} onSuccess={handleGoogleSuccess} onError={setError} />

        <div className="auth-footer-v2">
          {t('auth.noAccount')} <Link to="/register">{t('auth.createAccount')}</Link>
        </div>
      </div>
    </div>
  );
}
