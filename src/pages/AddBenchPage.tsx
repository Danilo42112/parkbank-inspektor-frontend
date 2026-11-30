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
} from "@ionic/react";

import { useTranslation } from "react-i18next";

const AddBenchPage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language.startsWith("de") ? "en" : "de"
    );
  };

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t("add.title")}</IonTitle>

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

        <IonItem>
          <IonInput
            label={t("add.benchName")}
            labelPlacement="stacked"
            placeholder={t("add.benchNamePlaceholder")}
          />
        </IonItem>

        <IonItem>
          <IonTextarea
            label={t("add.description")}
            labelPlacement="stacked"
            placeholder={t("add.descriptionPlaceholder")}
            rows={4}
          />
        </IonItem>

        <IonItem>
          <IonCheckbox slot="start" />
          <IonLabel>
            {t("add.trashCan")}
          </IonLabel>
        </IonItem>

        <IonItem>
          <IonCheckbox slot="start" />
          <IonLabel>
            {t("add.toilet")}
          </IonLabel>
        </IonItem>

        <IonButton
          expand="block"
          style={{ marginTop: "24px" }}
        >
          {t("add.photo")}
        </IonButton>

        <IonButton
          expand="block"
          color="success"
          style={{ marginTop: "16px" }}
        >
          {t("add.save")}
        </IonButton>

      </IonContent>
    </IonPage>
  );
};

export default AddBenchPage;