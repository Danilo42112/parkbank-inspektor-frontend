import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
} from "@ionic/react";

import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router-dom";

const LoginPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();

  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language === "de" ? "en" : "de"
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

      <IonContent className="ion-padding">
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
            alignItems: "center",
            height: "100%",
            gap: "20px",
          }}
        >
          <h1>🪑 Parkbank-Inspektor</h1>

          <IonButton
            expand="block"
            size="large"
            onClick={googleLogin}
          >
            {t("login.googleButton")}
          </IonButton>

          <IonButton
            fill="outline"
            expand="block"
            onClick={continueAsGuest}
          >
            {t("login.guest")}
          </IonButton>
        </div>
      </IonContent>
    </IonPage>
  );
};

export default LoginPage;