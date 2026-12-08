import { IonButton, IonSpinner } from '@ionic/react';
import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

interface GoogleCredentialResponse {
  credential: string;
}

interface GoogleAccounts {
  id: {
    initialize: (options: { client_id: string; callback: (response: GoogleCredentialResponse) => void }) => void;
    renderButton: (element: HTMLElement, options: { theme: string; size: string; text: string }) => void;
  };
}

declare global {
  interface Window {
    google?: { accounts: GoogleAccounts };
  }
}

interface GoogleLoginButtonProps {
  onCredential: (credential: string) => void;
  onError: (message: string) => void;
}

const GOOGLE_SCRIPT_URL = 'https://accounts.google.com/gsi/client';

const GoogleLoginButton: React.FC<GoogleLoginButtonProps> = ({ onCredential, onError }) => {
  const { t } = useTranslation();
  const containerRef = useRef<HTMLDivElement>(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
  const [loading, setLoading] = useState(Boolean(clientId));

  useEffect(() => {
    if (!clientId || !containerRef.current) return;

    let active = true;
    const renderGoogleButton = () => {
      if (!active || !containerRef.current || !window.google) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: ({ credential }) => {
          if (credential) onCredential(credential);
          else onError(t('login.googleError'));
        },
      });
      window.google.accounts.id.renderButton(containerRef.current, {
        theme: 'outline',
        size: 'large',
        text: 'signin_with',
      });
      setLoading(false);
    };
    const handleScriptError = () => {
      setLoading(false);
      onError(t('login.googleLoadError'));
    };

    const existingScript = document.querySelector<HTMLScriptElement>(`script[src="${GOOGLE_SCRIPT_URL}"]`);
    const script = existingScript ?? document.createElement('script');
    script.src = GOOGLE_SCRIPT_URL;
    script.async = true;
    script.defer = true;
    script.addEventListener('load', renderGoogleButton);
    script.addEventListener('error', handleScriptError);
    if (!existingScript) document.head.appendChild(script);
    else if (window.google) renderGoogleButton();

    return () => {
      active = false;
      script.removeEventListener('load', renderGoogleButton);
      script.removeEventListener('error', handleScriptError);
    };
  }, [clientId, onCredential, onError, t]);

  if (!clientId) {
    return (
      <>
        <IonButton expand="block" fill="outline" disabled>
          {t('login.googleButton')}
        </IonButton>
        <p>{t('login.googleUnavailable')}</p>
      </>
    );
  }

  return (
    <>
      {loading && <IonSpinner name="crescent" aria-label={t('common.loading')} />}
      <div ref={containerRef} className="google-login-button" />
    </>
  );
};

export default GoogleLoginButton;
