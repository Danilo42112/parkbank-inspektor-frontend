import { IonFabButton, IonFabList, IonIcon } from '@ionic/react';
import {
  addOutline,
  globeOutline,
  heartOutline,
  personOutline,
  searchOutline,
  shuffleOutline,
  trophyOutline,
} from 'ionicons/icons';
import { useTranslation } from 'react-i18next';

import './MenuSheet.css';

interface MenuSheetProps {
  onRandomizer: () => void;
  onSearch: () => void;
  onToggleLanguage: () => void;
  languageLabel: string;
}

const MenuSheet: React.FC<MenuSheetProps> = ({ onRandomizer, onSearch, onToggleLanguage, languageLabel }) => {
  const { t } = useTranslation();

  return (
    <IonFabList side="top" className="menu-fab-list">
      <IonFabButton onClick={onSearch} aria-label={t('map.searchPlaceholder')}>
        <span className="menu-fab-icon">
          <IonIcon icon={searchOutline} />
        </span>
        <span className="menu-fab-label">{t('map.searchPlaceholder')}</span>
      </IonFabButton>
      <IonFabButton routerLink="/profile" aria-label={t('profile.title')}>
        <span className="menu-fab-icon">
          <IonIcon icon={personOutline} />
        </span>
        <span className="menu-fab-label">{t('profile.title')}</span>
      </IonFabButton>
      <IonFabButton routerLink="/favorites" aria-label={t('favorites.title')}>
        <span className="menu-fab-icon">
          <IonIcon icon={heartOutline} />
        </span>
        <span className="menu-fab-label">{t('favorites.title')}</span>
      </IonFabButton>
      <IonFabButton onClick={onRandomizer} aria-label={t('common.randomBench')}>
        <span className="menu-fab-icon">
          <IonIcon icon={shuffleOutline} />
        </span>
        <span className="menu-fab-label">{t('common.randomBench')}</span>
      </IonFabButton>
      <IonFabButton className="menu-fab-add" routerLink="/add" aria-label={t('add.title')}>
        <span className="menu-fab-icon">
          <IonIcon icon={addOutline} />
        </span>
        <span className="menu-fab-label">{t('add.title')}</span>
      </IonFabButton>
      <IonFabButton routerLink="/leaderboard" aria-label={t('leaderboard.title')}>
        <span className="menu-fab-icon">
          <IonIcon icon={trophyOutline} />
        </span>
        <span className="menu-fab-label">{t('leaderboard.title')}</span>
      </IonFabButton>
      <IonFabButton onClick={onToggleLanguage} aria-label={t('common.changeLanguage', { language: languageLabel })}>
        <span className="menu-fab-icon">
          <IonIcon icon={globeOutline} />
        </span>
        <span className="menu-fab-label">{languageLabel}</span>
      </IonFabButton>
    </IonFabList>
  );
};

export default MenuSheet;
