import { useState, useEffect, useRef } from 'react';
import { Link, useNavigate, useSearchParams, useLocation } from 'react-router-dom';
import { Mail } from 'lucide-react';
import { authApi } from '../../services/authApi';
import AuthLanguageSwitch from '../../components/auth/AuthLanguageSwitch';

export default function VerifyOtpPage() {
  const [searchParams] = useSearchParams();
  const location = useLocation();
  const navigate = useNavigate();

  const emailFromUrl = searchParams.get('email') || location.state?.email || '';
  const [email, setEmail] = useState(emailFromUrl);
  const [isEditingEmail, setIsEditingEmail] = useState(!emailFromUrl);
  const [otpDigits, setOtpDigits] = useState(['', '', '', '', '', '']);
  const [error, setError] = useState('');
  const [infoMessage, setInfoMessage] = useState(location.state?.message || '');
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [resendCooldown, setResendCooldown] = useState(45);

  const inputRefs = useRef([]);

  useEffect(() => {
    let timer;
    if (resendCooldown > 0) {
      timer = setTimeout(() => setResendCooldown((c) => c - 1), 1000);
    }
    return () => clearTimeout(timer);
  }, [resendCooldown]);

  useEffect(() => {
    if (!isEditingEmail) {
      inputRefs.current[0]?.focus();
    }
  }, [isEditingEmail]);

  const otp = otpDigits.join('');

  const handleDigitChange = (index, value) => {
    const numeric = value.replace(/\D/g, '');
    if (!numeric) {
      const next = [...otpDigits];
      next[index] = '';
      setOtpDigits(next);
      return;
    }

    if (numeric.length > 1) {
      const chars = numeric.slice(0, 6).split('');
      const next = [...otpDigits];
      chars.forEach((c, i) => {
        if (index + i < 6) next[index + i] = c;
      });
      setOtpDigits(next);
      const nextIndex = Math.min(index + chars.length, 5);
      inputRefs.current[nextIndex]?.focus();
      return;
    }

    const next = [...otpDigits];
    next[index] = numeric;
    setOtpDigits(next);

    if (index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otpDigits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowLeft' && index > 0) {
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
    if (!pasted) return;
    const chars = pasted.split('');
    const next = ['', '', '', '', '', ''];
    chars.forEach((c, i) => {
      next[i] = c;
    });
    setOtpDigits(next);
    const focusTarget = Math.min(chars.length, 5);
    inputRefs.current[focusTarget]?.focus();
  };

  const handleResendOtp = async () => {
    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      setIsEditingEmail(true);
      return;
    }
    setResending(true);
    setError('');
    try {
      const response = await authApi.requestPasswordReset(email);
      setInfoMessage(response.message || 'A new 6-digit verification code has been sent.');
      setResendCooldown(45);
      setOtpDigits(['', '', '', '', '', '']);
      inputRefs.current[0]?.focus();
    } catch (err) {
      setError(err.message || 'Could not resend the verification code.');
    } finally {
      setResending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email || !email.includes('@')) {
      setError('Please provide a valid email address.');
      setIsEditingEmail(true);
      return;
    }

    if (otp.length !== 6) {
      setError('Please enter the complete 6-digit verification code.');
      return;
    }

    setVerifying(true);
    try {
      const res = await authApi.verifyOtp(email, otp);
      if (res.resetToken) {
        navigate(`/reset-password?token=${encodeURIComponent(res.resetToken)}`, {
          state: { token: res.resetToken, email },
          replace: true,
        });
      } else {
        throw new Error('Failed to obtain a reset session token.');
      }
    } catch (err) {
      setError(err.message || 'Invalid or expired verification code.');
    } finally {
      setVerifying(false);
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
          <h1>Verification Code</h1>
          <p>
            {email
              ? 'Enter the 6-digit code sent to your email to continue.'
              : 'Enter your email and the 6-digit verification code.'}
          </p>
        </div>

        {infoMessage && <div className="alert alert-success auth-alert-v2" role="status">{infoMessage}</div>}
        {error && <div className="alert alert-error auth-alert-v2" role="alert">{error}</div>}

        <form onSubmit={handleSubmit} className="auth-fields">
          {email && !isEditingEmail ? (
            <div className="auth-email-badge">
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, overflow: 'hidden' }}>
                <Mail size={14} style={{ color: '#ff8a00', flexShrink: 0 }} />
                <span style={{ fontSize: '0.8rem', color: '#64748b' }}>Sent to:</span>
                <strong style={{ fontSize: '0.82rem', overflow: 'hidden', textOverflow: 'ellipsis' }}>{email}</strong>
              </div>
              <button
                type="button"
                className="auth-email-change-btn"
                onClick={() => setIsEditingEmail(true)}
              >
                Change
              </button>
            </div>
          ) : (
            <div className="auth-field">
              <label htmlFor="otp-email">Account Email</label>
              <input
                id="otp-email"
                className="auth-input-v2"
                type="email"
                autoComplete="email"
                placeholder="admin@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
              />
            </div>
          )}

          <div className="auth-field">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
              <label style={{ margin: 0 }}>6-Digit Verification Code</label>
              <button
                type="button"
                className="auth-resend-btn"
                onClick={handleResendOtp}
                disabled={resending || resendCooldown > 0 || !email}
              >
                {resendCooldown > 0
                  ? `Resend in ${resendCooldown}s`
                  : resending
                  ? 'Sending…'
                  : 'Resend code'}
              </button>
            </div>

            <div className="otp-boxes-group" onPaste={handlePaste}>
              {otpDigits.map((digit, idx) => (
                <input
                  key={idx}
                  ref={(el) => (inputRefs.current[idx] = el)}
                  type="text"
                  inputMode="numeric"
                  maxLength={1}
                  className={`otp-box-input ${digit ? 'filled' : ''}`}
                  value={digit}
                  onChange={(e) => handleDigitChange(idx, e.target.value)}
                  onKeyDown={(e) => handleKeyDown(idx, e)}
                  aria-label={`Digit ${idx + 1}`}
                  autoComplete={idx === 0 ? 'one-time-code' : 'off'}
                />
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="auth-submit-v2"
            disabled={verifying || otp.length !== 6 || !email}
          >
            {verifying ? 'Verifying code…' : 'Verify Code'}
          </button>
        </form>

        <div className="auth-footer-v2" style={{ display: 'flex', justifyContent: 'space-between', marginTop: 14 }}>
          <Link to="/forgot-password">Need a new code?</Link>
          <Link to="/login">Back to sign in</Link>
        </div>
      </section>
    </div>
  );
}
