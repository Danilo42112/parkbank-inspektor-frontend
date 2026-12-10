import {
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import PageBackButton from '../components/PageBackButton';
import { getErrorMessage } from '../services/api';
import { listFavorites, setFavorite, type FavoriteListResponse } from '../services/parkbankService';
import { useAuth } from '../useAuth';
import './FavoritesPage.css';

const FavoritesPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<FavoriteListResponse['favorites']>([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const loadFavorites = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    try {
      const result = await listFavorites();
      setFavorites(result.favorites);
      setError('');
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setLoading(false);
    }
  }, [t, user]);

  useEffect(() => {
    const timer = window.setTimeout(() => void loadFavorites(), 0);
    return () => window.clearTimeout(timer);
  }, [loadFavorites]);

  const removeFavorite = async (benchId: string) => {
    try {
      await setFavorite(benchId, false);
      setFavorites((current) => current.filter((favorite) => favorite.benchId !== benchId));
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    }
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('favorites.title')}</IonTitle>
          <IonButtons slot="end">
            <PageBackButton />
            <IonButton onClick={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}>
              {i18n.language.startsWith('de') ? 'DE' : 'EN'}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent className="ion-padding">
        {!user && (
          <p>
            <a href="/login">{t('favorites.loginRequired')}</a>
          </p>
        )}
        {loading && <IonSpinner name="crescent" />}
        {user && !loading && favorites.length === 0 && !error && <p>{t('favorites.empty')}</p>}
        {favorites.map(({ benchId, bench }) => (
          <IonCard
            key={benchId}
            className="favorite-card"
            role="link"
            tabIndex={0}
            onClick={() => navigate('/map', { state: { selectedBenchId: benchId } })}
            onKeyDown={(event) => {
              if (event.target !== event.currentTarget || (event.key !== 'Enter' && event.key !== ' ')) return;
              event.preventDefault();
              navigate('/map', { state: { selectedBenchId: benchId } });
            }}
          >
            <IonCardContent>
              <h2>{bench.name || t('map.defaultBenchName')}</h2>
              <p>{bench.description}</p>
              <p>
                {bench.latitude.toFixed(5)}, {bench.longitude.toFixed(5)}
              </p>
              <IonButton
                color="danger"
                fill="clear"
                onClick={(event) => {
                  event.stopPropagation();
                  void removeFavorite(benchId);
                }}
              >
                {t('favorites.remove')}
              </IonButton>
            </IonCardContent>
          </IonCard>
        ))}
        {error && <p role="alert">{error}</p>}
      </IonContent>
    </IonPage>
  );
};

export default FavoritesPage;
