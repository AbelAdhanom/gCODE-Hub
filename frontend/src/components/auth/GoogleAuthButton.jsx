import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const GOOGLE_SCRIPT_ID = 'google-identity-services-script';

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const existing = document.getElementById(GOOGLE_SCRIPT_ID);
    if (existing) {
      existing.addEventListener('load', resolve, { once: true });
      existing.addEventListener('error', reject, { once: true });
      return;
    }

    const script = document.createElement('script');
    script.id = GOOGLE_SCRIPT_ID;
    script.src = 'https://accounts.google.com/gsi/client';
    script.async = true;
    script.defer = true;
    script.onload = resolve;
    script.onerror = () => reject(new Error('Google Sign-In could not be loaded. Check your internet connection.'));
    document.head.appendChild(script);
  });
}

function decodeGoogleCredential(credential) {
  try {
    const payload = credential.split('.')[1];
    const base64 = payload.replace(/-/g, '+').replace(/_/g, '/');
    const json = decodeURIComponent(
      atob(base64)
        .split('')
        .map(char => `%${`00${char.charCodeAt(0).toString(16)}`.slice(-2)}`)
        .join('')
    );
    return JSON.parse(json);
  } catch {
    throw new Error('Google returned an invalid sign-in response. Please try again.');
  }
}

export default function GoogleAuthButton({ onSuccess, onError, mode = 'signin', disabled = false, locale = 'en' }) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const initializedRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();
  const isValidClientId = Boolean(clientId && clientId !== 'YOUR_GOOGLE_CLIENT_ID');

  useEffect(() => {
    let cancelled = false;

    const setup = async () => {
      if (!isValidClientId) {
        return;
      }

      try {
        await loadGoogleScript();
        if (cancelled || !containerRef.current || !window.google?.accounts?.id) return;
        if (initializedRef.current) return;

        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async response => {
            if (!response?.credential) {
              setBusy(false);
              onError?.('Google sign-in did not return an account. Please try again.');
              return;
            }

            try {
              setBusy(true);
              const profile = decodeGoogleCredential(response.credential);
              if (!profile.email) throw new Error('Google did not return an email address.');

              await onSuccess?.({
                credential: response.credential,
                googleId: profile.sub,
                name: profile.name || profile.given_name || 'Google User',
                email: profile.email,
                picture: profile.picture || '',
              });
            } catch (error) {
              onError?.(error.message || 'Google sign-in failed.');
            } finally {
              if (!cancelled) setBusy(false);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });

        containerRef.current.innerHTML = '';
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: mode === 'signup' ? 'signup_with' : 'continue_with',
          shape: 'rectangular',
          width: Math.min(360, Math.max(240, containerRef.current.clientWidth)),
          logo_alignment: 'left',
          locale,
        });

        initializedRef.current = true;
      } catch (error) {
        if (!cancelled) onError?.(error.message || 'Google sign-in failed to initialize.');
      }
    };

    setup();
    return () => { cancelled = true; };
  }, [clientId, isValidClientId, mode, onError, onSuccess]);

  const handleUnconfigured = () => {
    onError?.(t('auth.errors.googleNotConfigured'));
  };

  if (!isValidClientId) {
    return (
      <button type="button" className="google-auth-btn google-auth-btn--fallback" onClick={handleUnconfigured} disabled={disabled || busy}>
        <span className="google-auth-btn__icon google-auth-btn__icon--official" aria-hidden="true">
          <svg viewBox="0 0 48 48" role="img" aria-hidden="true">
            <path fill="#FFC107" d="M43.6 20.5H42V20H24v8h11.3C33.6 32.7 29.2 36 24 36c-6.6 0-12-5.4-12-12S17.4 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 12.9 4 4 12.9 4 24s8.9 20 20 20 20-8.9 20-20c0-1.3-.1-2.4-.4-3.5z"/>
            <path fill="#FF3D00" d="M6.3 14.7l6.6 4.8C14.7 16.1 19 12 24 12c3.1 0 5.9 1.2 8 3.1l5.7-5.7C34.1 6.1 29.3 4 24 4 16.3 4 9.6 8.3 6.3 14.7z"/>
            <path fill="#4CAF50" d="M24 44c5.1 0 9.8-2 13.3-5.2l-6.1-5.2C29.5 35.1 26.9 36 24 36c-5.2 0-9.6-3.3-11.3-8l-6.6 5.1C9.4 39.1 16.1 44 24 44z"/>
            <path fill="#1976D2" d="M43.6 20.5H42V20H24v8h11.3c-1.1 3.2-3.7 5.7-7.1 7.1l6.1 5.2C38 36.7 44 31.1 44 24c0-1.3-.1-2.4-.4-3.5z"/>
          </svg>
        </span>
        <span>{locale.startsWith('am') ? 'በGoogle ይቀጥሉ' : 'Continue with Google'}</span>
      </button>
    );
  }

  return (
    <div className={`google-auth-container${busy ? ' is-busy' : ''}`} aria-busy={busy}>
      <div ref={containerRef} className="google-auth-rendered" />
      {busy && <div className="google-auth-loading">{t('auth.signingInWithGoogle')}</div>}
    </div>
  );
}
