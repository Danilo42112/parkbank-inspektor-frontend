import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonPage,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import GoogleLoginButton from '../components/GoogleLoginButton';
import PageBackButton from '../components/PageBackButton';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../useAuth';
import './LoginPage.css';

const LoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { login, loginWithGoogle, register } = useAuth();
  const navigate = useNavigate();
  const [isRegistering, setIsRegistering] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const handleGoogleCredential = useCallback(
    async (credential: string) => {
      setBusy(true);
      setError('');
      try {
        await loginWithGoogle(credential);
        navigate('/profile', { replace: true });
      } catch (requestError) {
        setError(getErrorMessage(requestError, t));
      } finally {
        setBusy(false);
      }
    },
    [loginWithGoogle, navigate, t],
  );
  const handleGoogleError = useCallback((message: string) => setError(message), []);

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setBusy(true);
    setError('');
    try {
      if (isRegistering) await register(name.trim(), email.trim(), password);
      else await login(email.trim(), password);
      navigate('/profile', { replace: true });
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setBusy(false);
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('login.title')}</IonTitle>
          <IonButtons slot="end">
            <IonButton onClick={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}>
              {i18n.language.startsWith('de') ? 'DE' : 'EN'}
            </IonButton>
            <PageBackButton />
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent fullscreen>
        <div className="login-container">
          <IonCard className="login-card">
            <IonCardContent>
              <div className="logo-container">🪑</div>
              <h1 className="app-title">Parkbank-Inspektor</h1>
              <p className="subtitle">{t('login.subtitle')}</p>
              <GoogleLoginButton onCredential={handleGoogleCredential} onError={handleGoogleError} />
              {error && <p role="alert">{error}</p>}
              <p>{t('login.orEmail')}</p>
              <form onSubmit={submit}>
                {isRegistering && (
                  <IonInput
                    label={t('login.name')}
                    labelPlacement="stacked"
                    autocomplete="name"
                    required
                    minlength={3}
                    maxlength={80}
                    value={name}
                    onIonInput={(event) => setName(event.detail.value ?? '')}
                  />
                )}
                <IonInput
                  label={t('login.email')}
                  labelPlacement="stacked"
                  type="email"
                  autocomplete="email"
                  required
                  value={email}
                  onIonInput={(event) => setEmail(event.detail.value ?? '')}
                />
                <IonInput
                  label={t('login.password')}
                  labelPlacement="stacked"
                  type="password"
                  autocomplete={isRegistering ? 'new-password' : 'current-password'}
                  required
                  minlength={isRegistering ? 12 : 1}
                  maxlength={128}
                  value={password}
                  onIonInput={(event) => setPassword(event.detail.value ?? '')}
                />
                <IonButton type="submit" expand="block" size="large" disabled={busy}>
                  {busy ? t('login.busy') : isRegistering ? t('login.register') : t('login.title')}
                </IonButton>
              </form>
              <IonButton
                fill="clear"
                expand="block"
                onClick={() => {
                  setIsRegistering(!isRegistering);
                  setError('');
                }}
              >
                {isRegistering ? t('login.switchToLogin') : t('login.switchToRegister')}
              </IonButton>
              <IonButton expand="block" fill="outline" className="guest-button" routerLink="/map">
                {t('login.guest')}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;
