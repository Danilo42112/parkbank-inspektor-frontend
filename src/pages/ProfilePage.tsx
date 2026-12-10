import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonInput,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import PageBackButton from '../components/PageBackButton';
import { getErrorMessage } from '../services/api';
import { useAuth } from '../useAuth';
import './ProfilePage.css';

const ProfilePage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user, loading, logout, updateName } = useAuth();
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');

  const saveName = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError('');
    setMessage('');
    try {
      await updateName(name.trim());
      setName('');
      setMessage(t('profile.updated'));
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    }
  };

  const signOut = async () => {
    try {
      await logout();
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      navigate('/map', { replace: true });
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('profile.title')}</IonTitle>
          <IonButtons slot="end">
            <PageBackButton />
            <IonButton onClick={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}>
              {i18n.language.startsWith('de') ? 'DE' : 'EN'}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {loading && <IonSpinner name="crescent" aria-label={t('profile.loading')} />}
        {!loading && !user && (
          <IonCard>
            <IonCardContent>
              <p>{t('profile.notLoggedIn')}</p>
              <IonButton routerLink="/login">{t('login.title')}</IonButton>
            </IonCardContent>
          </IonCard>
        )}
        {user && (
          <>
            <div className="profile-header">
              <div>
                <h2>{user.name}</h2>
                <p>{user.email}</p>
                <p>{user.role}</p>
              </div>
            </div>
            <IonCard>
              <IonCardContent>
                <h2>{t('profile.edit')}</h2>
                <form onSubmit={saveName}>
                  <IonInput
                    label={t('login.name')}
                    labelPlacement="stacked"
                    required
                    minlength={3}
                    maxlength={80}
                    value={name}
                    placeholder={user.name}
                    onIonInput={(event) => setName(event.detail.value ?? '')}
                  />
                  <IonButton type="submit" disabled={!name.trim()}>
                    {t('profile.saveName')}
                  </IonButton>
                </form>
              </IonCardContent>
            </IonCard>
            <IonButton fill="outline" routerLink="/add">
              {t('profile.addBench')}
            </IonButton>
            <IonButton color="danger" size="large" onClick={() => void signOut()}>
              {t('profile.logout')}
            </IonButton>
            <p>{t('profile.activityUnavailable')}</p>
          </>
        )}
        {message && <p role="status">{message}</p>}
        {error && <p role="alert">{error}</p>}
      </IonContent>
    </IonPage>
  );
};

export default ProfilePage;
