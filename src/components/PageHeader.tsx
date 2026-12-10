import { IonButton, IonButtons, IonHeader, IonIcon, IonTitle, IonToolbar } from '@ionic/react';
import { globeOutline } from 'ionicons/icons';
import { useTranslation } from 'react-i18next';

import PageBackButton from './PageBackButton';
import './PageHeader.css';

interface Props {
  title: string;
  showBack?: boolean;
  showLanguage?: boolean;
  variant?: 'page' | 'map';
}

const PageHeader: React.FC<Props> = ({ title, showBack = true, showLanguage = true, variant = 'page' }) => {
  const { t, i18n } = useTranslation();
  const nextLanguage = i18n.language.startsWith('de') ? 'en' : 'de';
  const languageLabel = nextLanguage.toUpperCase();

  return (
    <IonHeader className={`app-page-header ${variant === 'map' ? 'app-page-header--map' : ''}`}>
      <IonToolbar className="app-page-toolbar">
        <IonTitle>{title}</IonTitle>
        {(showLanguage || showBack) && (
          <IonButtons slot="end">
            {showLanguage && (
              <IonButton
                fill="clear"
                aria-label={t('common.changeLanguage', { language: languageLabel })}
                onClick={() => void i18n.changeLanguage(nextLanguage)}
              >
                <IonIcon slot="icon-only" icon={globeOutline} />
              </IonButton>
            )}
            {showBack && <PageBackButton />}
          </IonButtons>
        )}
      </IonToolbar>
    </IonHeader>
  );
};

export default PageHeader;
