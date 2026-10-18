import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

const SCRIPT_ID = 'google-identity-services-script';

function loadGoogleScript() {
  if (window.google?.accounts?.id) return Promise.resolve();

  return new Promise((resolve, reject) => {
    const script = document.getElementById(SCRIPT_ID) || document.createElement('script');
    if (!script.parentNode) {
      script.id = SCRIPT_ID;
      script.src = 'https://accounts.google.com/gsi/client';
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', () => reject(new Error('Could not load Google sign-in. Check your connection.')), { once: true });
  });
}

export default function GoogleSignInButton({ onSuccess, onError, disabled = false, locale = 'en' }) {
  const { t } = useTranslation();
  const containerRef = useRef(null);
  const initializedRef = useRef(false);
  const [busy, setBusy] = useState(false);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID?.trim();

  useEffect(() => {
    let active = true;
    if (!clientId) return undefined;

    loadGoogleScript()
      .then(() => {
        if (!active || !containerRef.current || !window.google?.accounts?.id || initializedRef.current) return;
        window.google.accounts.id.initialize({
          client_id: clientId,
          callback: async ({ credential }) => {
            if (!credential) {
              onError('Google did not return a sign-in credential.');
              return;
            }
            setBusy(true);
            try {
              await onSuccess(credential);
            } catch (error) {
              onError(error.message || 'Google sign-in failed.');
            } finally {
              if (active) setBusy(false);
            }
          },
          auto_select: false,
          cancel_on_tap_outside: true,
        });
        window.google.accounts.id.renderButton(containerRef.current, {
          type: 'standard',
          theme: 'outline',
          size: 'large',
          text: 'continue_with',
          shape: 'rectangular',
          width: Math.min(360, Math.max(240, containerRef.current.clientWidth)),
          locale,
        });
        initializedRef.current = true;
      })
      .catch(error => {
        if (active) onError(error.message);
      });

    return () => { active = false; };
  }, [clientId, onError, onSuccess]);

  if (!clientId) {
    return (
      <button
        type="button"
        className="btn btn-secondary auth-google-btn"
        style={{ width: '100%', justifyContent: 'center' }}
        disabled={disabled}
        onClick={() => onError(t('auth.errors.googleNotConfigured'))}
      >
        {locale.startsWith('am') ? 'በGoogle ይቀጥሉ' : 'Continue with Google'}
      </button>
    );
  }

  return (
    <div
      ref={containerRef}
      style={{ width: '100%', display: 'flex', justifyContent: 'center', minHeight: 44 }}
      aria-busy={busy || disabled}
    />
  );
}
