import { useState } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Eye, EyeOff, ShieldAlert } from 'lucide-react';
import { authApi } from '../../services/authApi';
import AuthLanguageSwitch from '../../components/auth/AuthLanguageSwitch';

const passwordPattern = '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[^A-Za-z0-9\\s]).{12,128}$';

export default function ResetPasswordPage() {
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
  const [loading, setLoading] = useState(false);

  const submit = async (event) => {
    event.preventDefault();
    setError('');

    if (!token) {
      setError('Password reset token is missing. Please request a new code.');
      return;
    }

    if (password !== confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await authApi.resetPassword({ token, password });
      navigate('/login', { replace: true, state: { passwordReset: true } });
    } catch (requestError) {
      setError(requestError.message || 'Could not reset your password.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page-v2">
      <section className="auth-card-v2">
        <AuthLanguageSwitch />
        <div className="auth-brand-v2">
          <img src="/gcode-hub-logo.png" alt="gCODE-Hub" className="auth-brand-logo-v2" />
          <div className="auth-brand-text-v2">
            <h2>gCODE-<span>Hub</span></h2>
            <p>Secure Portal</p>
          </div>
        </div>

        <div className="auth-form-header">
          <h1>Reset Password</h1>
          <p>
            {email
              ? `Choose a new secure password for ${email}.`
              : 'Choose a new secure password for your account.'}
          </p>
        </div>

        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}

        {!token ? (
          <div style={{ textAlign: 'center', padding: '16px 0' }}>
            <div style={{ display: 'inline-flex', padding: 12, borderRadius: '50%', background: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', marginBottom: 12 }}>
              <ShieldAlert size={28} />
            </div>
            <p style={{ fontSize: '0.88rem', color: '#64748b', marginBottom: 16 }}>
              No active password reset session was found. Please request a verification code first.
            </p>
            <Link
              to="/forgot-password"
              className="auth-submit-v2"
              style={{ display: 'inline-block', textAlign: 'center', textDecoration: 'none', lineHeight: '42px', height: 42 }}
            >
              Request verification code
            </Link>
            <div style={{ marginTop: 14 }}>
              <Link to="/login" style={{ fontSize: '0.82rem', color: '#64748b' }}>
                Back to sign in
              </Link>
            </div>
          </div>
        ) : (
          <form onSubmit={submit} className="auth-fields">
            <div className="auth-field">
              <label htmlFor="new-password">New password</label>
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
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <div className="auth-field">
              <label htmlFor="confirm-new-password">Confirm new password</label>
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
                  aria-label={showConfirmPassword ? 'Hide password' : 'Show password'}
                >
                  {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="auth-submit-v2"
              disabled={loading || !password || !confirmPassword}
            >
              {loading ? 'Saving new password…' : 'Reset password'}
            </button>

            <div className="auth-footer-v2" style={{ display: 'flex', justifyContent: 'center', marginTop: 14 }}>
              <Link to="/login">Back to sign in</Link>
            </div>
          </form>
        )}
      </section>
    </div>
  );
}
