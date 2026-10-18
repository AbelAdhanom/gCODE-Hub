import { useState, useEffect } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Eye, EyeOff } from 'lucide-react';
import gcodeLogo from '../../assets/gcode-hub-logo.png';
import { authApi } from '../../services/authApi';
import AuthLanguageSwitch from '../../components/auth/AuthLanguageSwitch';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,128}$';

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const tokenFromUrl = searchParams.get('token') || '';
  const emailFromUrl = searchParams.get('email') || location.state?.email || '';

  const [email, setEmail] = useState(emailFromUrl);
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState(location.state?.message || '');
  const [busy, setBusy] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(0);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown(c => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  const handleOtpChange = (e) => {
    const numericOnly = e.target.value.replace(/\D/g, '').slice(0, 6);
    setOtp(numericOnly);
  };

  const handleResendOtp = async () => {
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address to resend the code.');
      return;
    }
    setResending(true);
    setError('');
    try {
      const response = await authApi.requestPasswordReset(email);
      setInfoMessage(response.message || 'A new 6-digit code has been sent to your email.');
      setResendCooldown(45);
    } catch (err) {
      setError(err.message || 'Could not resend the verification code.');
    } finally {
      setResending(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    if (!tokenFromUrl && otp.length !== 6) {
      setError('Please enter the full 6-digit verification code.');
      return;
    }

    setBusy(true);
    try {
      if (tokenFromUrl) {
        await authApi.resetPassword({ token: tokenFromUrl, password });
      } else {
        await authApi.resetPassword({ email, otp, password });
      }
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
          <h1>Reset Password</h1>
          <p>
            {tokenFromUrl
              ? 'Choose a new secure password for your account.'
              : 'Enter the 6-digit code sent to your email and your new password.'}
          </p>
        </div>

        {infoMessage && <div className="alert alert-success auth-alert-v2" role="status">{infoMessage}</div>}
        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}

        <form onSubmit={submit} className="auth-fields">
          {!tokenFromUrl && (
            <>
              <div className="auth-field">
                <label htmlFor="reset-email">{t('auth.email')}</label>
                <input
                  id="reset-email"
                  className="auth-input-v2"
                  type="email"
                  autoComplete="email"
                  value={email}
                  onChange={event => setEmail(event.target.value)}
                  placeholder="name@example.com"
                  required
                />
              </div>

              <div className="auth-field">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label htmlFor="reset-otp">6-Digit Verification Code</label>
                  <button
                    type="button"
                    className="auth-resend-btn"
                    onClick={handleResendOtp}
                    disabled={resending || resendCooldown > 0}
                  >
                    {resendCooldown > 0 ? `Resend code in ${resendCooldown}s` : (resending ? 'Sending…' : 'Resend code')}
                  </button>
                </div>
                <input
                  id="reset-otp"
                  className="auth-input-v2 auth-otp-input"
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  placeholder="------"
                  value={otp}
                  onChange={handleOtpChange}
                  autoFocus={Boolean(emailFromUrl)}
                  required
                />
              </div>
            </>
          )}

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
                onChange={event => setPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye-v2"
                onClick={() => setShowPassword(v => !v)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <div className="auth-field">
            <label htmlFor="confirm-new-password">Confirm password</label>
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
                onChange={event => setConfirmPassword(event.target.value)}
                required
              />
              <button
                type="button"
                className="auth-eye-v2"
                onClick={() => setShowConfirmPassword(v => !v)}
                aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
              >
                {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-v2"
            disabled={busy || (!tokenFromUrl && otp.length !== 6)}
          >
            {busy ? 'Saving…' : 'Reset password'}
          </button>
        </form>

        <div className="auth-footer-v2" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <Link to="/forgot-password">Need a new code?</Link>
          <Link to="/login">{t('auth.signIn')}</Link>
        </div>
      </section>
    </div>
  );
}
