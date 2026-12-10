import { IonContent, IonPage } from '@ionic/react';
import { useTranslation } from 'react-i18next';

import PageHeader from '../components/PageHeader';

const LeaderboardPage: React.FC = () => {
  const { t } = useTranslation();

  return (
    <IonPage>
      <PageHeader title={t('leaderboard.title')} />

      <IonContent className="ion-padding">{t('leaderboard.unavailable')}</IonContent>
    </IonPage>
  );
};

export default LeaderboardPage;
