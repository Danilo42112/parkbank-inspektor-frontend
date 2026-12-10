import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonHeader,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import PageBackButton from '../components/PageBackButton';
import { getErrorMessage } from '../services/api';
import { createBench, uploadBenchPhoto } from '../services/parkbankService';
import { useAuth } from '../useAuth';

const AddBenchPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const photoInput = useRef<HTMLInputElement>(null);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [hasTrashBin, setHasTrashBin] = useState(false);
  const [hasNearbyToilet, setHasNearbyToilet] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError(t('add.locationUnsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setLatitude(String(coords.latitude));
        setLongitude(String(coords.longitude));
        setError('');
      },
      () => setError(t('add.locationFailed')),
    );
  };

  const submit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }
    if (!latitude.trim() || !longitude.trim()) {
      setError(t('add.locationRequired'));
      return;
    }
    setBusy(true);
    setError('');
    try {
      const { bench } = await createBench({
        name: name.trim(),
        description: description.trim(),
        latitude: Number(latitude),
        longitude: Number(longitude),
        hasTrashBin,
        hasNearbyToilet,
      });
      if (photo) {
        await uploadBenchPhoto(bench.id, photo);
      }
      navigate('/map', { replace: true });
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
          <IonTitle>{t('add.title')}</IonTitle>
          <IonButtons slot="end">
            <PageBackButton />
            <IonButton onClick={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}>
              {i18n.language.startsWith('de') ? 'DE' : 'EN'}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {!user ? (
          <>
            <p>{t('add.loginRequired')}</p>
            <IonButton routerLink="/login">{t('login.title')}</IonButton>
          </>
        ) : (
          <form onSubmit={submit}>
            <IonItem>
              <IonInput
                label={t('add.benchName')}
                labelPlacement="stacked"
                required
                maxlength={120}
                value={name}
                placeholder={t('add.benchNamePlaceholder')}
                onIonInput={(event) => setName(event.detail.value ?? '')}
              />
            </IonItem>
            <IonItem>
              <IonTextarea
                label={t('add.description')}
                labelPlacement="stacked"
                maxlength={1000}
                rows={4}
                value={description}
                placeholder={t('add.descriptionPlaceholder')}
                onIonInput={(event) => setDescription(event.detail.value ?? '')}
              />
            </IonItem>
            <IonItem>
              <IonInput
                label={t('add.latitude')}
                labelPlacement="stacked"
                type="number"
                required
                min="-90"
                max="90"
                step="any"
                value={latitude}
                onIonInput={(event) => setLatitude(event.detail.value ?? '')}
              />
            </IonItem>
            <IonItem>
              <IonInput
                label={t('add.longitude')}
                labelPlacement="stacked"
                type="number"
                required
                min="-180"
                max="180"
                step="any"
                value={longitude}
                onIonInput={(event) => setLongitude(event.detail.value ?? '')}
              />
            </IonItem>
            <IonButton type="button" fill="outline" onClick={useCurrentLocation}>
              {t('add.useCurrentLocation')}
            </IonButton>
            <IonItem>
              <IonCheckbox checked={hasTrashBin} onIonChange={(event) => setHasTrashBin(event.detail.checked)} />
              <IonLabel>{t('add.trashCan')}</IonLabel>
            </IonItem>
            <IonItem>
              <IonCheckbox
                checked={hasNearbyToilet}
                onIonChange={(event) => setHasNearbyToilet(event.detail.checked)}
              />
              <IonLabel>{t('add.toilet')}</IonLabel>
            </IonItem>
            <input
              ref={photoInput}
              type="file"
              accept="image/*"
              capture="environment"
              hidden
              onChange={(event) => setPhoto(event.target.files?.[0] ?? null)}
            />
            <IonButton type="button" fill="outline" onClick={() => photoInput.current?.click()}>
              {photo ? photo.name : t('add.photo')}
            </IonButton>
            {error && <p role="alert">{error}</p>}
            <IonButton type="submit" expand="block" color="success" disabled={busy}>
              {busy ? t('add.saving') : t('add.save')}
            </IonButton>
          </form>
        )}
      </IonContent>
    </IonPage>
  );
};

export default AddBenchPage;
