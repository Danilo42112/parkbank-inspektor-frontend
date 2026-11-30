import {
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
import { useNavigate } from "react-router-dom";

import "./LoginPage.css";

const LoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language.startsWith("de") ? "en" : "de"
    );
  };

  const continueAsGuest = () => {
    navigate("/map");
  };

  const googleLogin = () => {
    alert("Google Login folgt später");
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t("login.title")}</IonTitle>

          <IonButtons slot="end">
            <IonButton onClick={toggleLanguage}>
              {i18n.language.startsWith("de")
                ? "DE"
                : "EN"}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent fullscreen>
        <div className="login-container">
          <IonCard className="login-card">
            <IonCardContent>
              <div className="logo-container">
                🪑
              </div>

              <h1 className="app-title">
                Parkbank-Inspektor
              </h1>

              <p className="subtitle">
                {t("login.subtitle")}
              </p>

              <IonButton
                expand="block"
                size="large"
                className="google-button"
                onClick={googleLogin}
              >
                {t("login.googleButton")}
              </IonButton>

              <IonButton
                expand="block"
                fill="outline"
                className="guest-button"
                onClick={continueAsGuest}
              >
                {t("login.guest")}
              </IonButton>
            </IonCardContent>
          </IonCard>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;