import { IonButton, IonButtons, IonContent, IonHeader, IonPage, IonTitle, IonToolbar } from '@ionic/react';
import { useTranslation } from 'react-i18next';

import PageBackButton from '../components/PageBackButton';

const LeaderboardPage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(i18n.language === 'de' ? 'en' : 'de');
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t('leaderboard.title')}</IonTitle>

          <IonButtons slot="end">
            <PageBackButton />
            <IonButton onClick={toggleLanguage}>{i18n.language.toUpperCase()}</IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">{t('leaderboard.unavailable')}</IonContent>
    </IonPage>
  );
};

export default LeaderboardPage;
