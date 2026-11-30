import {
  IonAvatar,
  IonButton,
  IonButtons,
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from "@ionic/react";

import { useTranslation } from "react-i18next";

import "./ProfilePage.css";

const ProfilePage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language.startsWith("de")
        ? "en"
        : "de"
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t("profile.title")}</IonTitle>

          <IonButtons slot="end">
            <IonButton onClick={toggleLanguage}>
              {i18n.language.startsWith("de")
                ? "DE"
                : "EN"}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent className="ion-padding">

        {/* Profilbereich */}
        <div className="profile-header">

          <div>
            <h2>Danilo</h2>
            <p>{t("profile.role")}</p>
          </div>

        </div>

        {/* Statistik */}
        <h2 className="section-title">
          {t("profile.statistics")}
        </h2>

        <div className="stats-grid">

          <IonCard>
            <IonCardContent>
              <h1>12</h1>
              <p>
                {t("profile.comments")}
              </p>
            </IonCardContent>
          </IonCard>

          <IonCard>
            <IonCardContent>
              <h1>34</h1>
              <p>
                {t("profile.ratings")}
              </p>
            </IonCardContent>
          </IonCard>

          <IonCard>
            <IonCardContent>
              <h1>8</h1>
              <p>
                {t("profile.favorites")}
              </p>
            </IonCardContent>
          </IonCard>

          <IonCard>
            <IonCardContent>
              <h1>4.7⭐</h1>
              <p>
                {t("profile.average")}
              </p>
            </IonCardContent>
          </IonCard>

        </div>

        {/* Aktionen */}
        <div className="action-buttons">

          <IonButton
            color="danger"
            size="large"
          >
            {t("profile.logout")}
          </IonButton>

          <IonButton
            color="primary"
            size="large"
            routerLink="/add"
          >
            {t("profile.addBench")}
          </IonButton>

        </div>

      </IonContent>
    </IonPage>
  );
};

export default ProfilePage;