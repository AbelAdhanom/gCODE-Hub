import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff, LockKeyhole, Mail, UserRound } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import GoogleAuthButton from '../../components/auth/GoogleAuthButton';
import { useAuth } from '../../hooks/useAuth';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,128}$';

export default function RegisterPage() {
  const { t, i18n } = useTranslation();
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
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message || t('auth.errors.googleRegister'));
    } finally {
      setBusy(false);
    }
  };

  const submit = async e => {
    e.preventDefault();
    setError('');
    if (!new RegExp(passwordPattern).test(values.password)) {
      return setError('Use at least 12 characters, including uppercase and lowercase letters, a number, and a symbol.');
    }
    if (values.password !== values.confirm) return setError(t('auth.errors.passwordMismatch'));

    setBusy(true);
    try {
      await register({ name: values.name, email: values.email, password: values.password });
      navigate('/login', { replace: true, state: { registered: true } });
    } catch (err) {
      setError(err.message || t('auth.errors.register'));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <div className="auth-card-v2">
        <div className="auth-language-switch" aria-label={t('common.language')}>
          <button type="button" onClick={() => { i18n.changeLanguage('en'); localStorage.setItem('language', 'en'); }} aria-pressed={i18n.language === 'en'}>English</button>
          <button type="button" onClick={() => { i18n.changeLanguage('am'); localStorage.setItem('language', 'am'); }} aria-pressed={i18n.language === 'am'}>አማርኛ</button>
        </div>
        <div className="auth-brand-v2">
          <img src={gcodeLogo} alt="gCODE-Hub Logo" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>{t('auth.securePortal')}</p>
          </div>
        </div>

        <span className="auth-greeting-badge">{t('auth.getStarted')}</span>
        
        <div className="auth-form-header">
          <h1>{t('auth.register')}</h1>
          <p>{t('auth.registerSubtitle')}</p>
        </div>

        {error && (
          <div className="alert alert-error auth-alert-v2">{error}</div>
        )}

        <form onSubmit={submit} className="auth-fields">
          <div className="auth-field">
            <label htmlFor="reg-name">{t('auth.fullName')}</label>
            <div className="auth-input-wrap-v2">
              <UserRound size={18} className="auth-input-icon" />
              <input
                id="reg-name"
                className="auth-input-v2 auth-input-email"
                value={values.name}
                onChange={change('name')}
                placeholder={t('auth.namePlaceholder')}
                autoComplete="name"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-email">{t('auth.email')}</label>
            <div className="auth-input-wrap-v2">
              <Mail size={18} className="auth-input-icon" />
              <input
                id="reg-email"
                className="auth-input-v2 auth-input-email"
                type="email"
                value={values.email}
                onChange={change('email')}
                placeholder={t('auth.emailPlaceholder')}
                autoComplete="email"
                required
              />
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-password">{t('auth.password')}</label>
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
                minLength={12}
                maxLength={128}
                pattern={passwordPattern}
                title="Use at least 12 characters, including uppercase and lowercase letters, a number, and a symbol."
                required
              />
              <button type="button" className="auth-eye-v2" onClick={() => setShow(v => !v)} aria-label={show ? t('auth.hidePassword') : t('auth.showPassword')}>
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="reg-confirm">{t('auth.confirmPassword')}</label>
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
            {busy ? t('auth.creatingAccount') : t('auth.createAccount')}
          </button>
        </form>

        <div className="auth-divider-v2"><span>{t('auth.or')}</span></div>
        <GoogleAuthButton mode="signup" onSuccess={handleGoogleSuccess} onError={setError} disabled={busy} />

        <div className="auth-footer-v2">
          {t('auth.haveAccount')} <Link to="/login">{t('auth.signIn')}</Link>
        </div>
      </div>
    </div>
  );
}
