import { IonBackButton } from '@ionic/react';
import { arrowBackOutline } from 'ionicons/icons';
import { useTranslation } from 'react-i18next';

const PageBackButton: React.FC = () => {
  const { t } = useTranslation();

  return <IonBackButton defaultHref="/map" text="" icon={arrowBackOutline} aria-label={t('common.back')} />;
};

export default PageBackButton;
