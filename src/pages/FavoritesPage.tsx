import {
  IonCard,
  IonCardContent,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonButton,
  IonButtons,
} from "@ionic/react";

import { useTranslation } from "react-i18next";

const FavoritesPage: React.FC = () => {
  const { t, i18n } = useTranslation();

  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language.startsWith("de") ? "en" : "de"
    );
  };

  const favorites = [
    {
      id: 1,
      name: "Marienberg Aussichtspunkt",
      rating: 4.9,
    },
    {
      id: 2,
      name: "Stadtkanal",
      rating: 4.7,
    },
  ];

  return (
    <IonPage>
      <IonHeader>
        <IonToolbar>
          <IonTitle>{t("favorites.title")}</IonTitle>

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
        {favorites.map((bench) => (
          <IonCard key={bench.id}>
            <IonCardContent>
              <h2>{bench.name}</h2>
              <p>
                ⭐ {bench.rating}/5
              </p>
            </IonCardContent>
          </IonCard>
        ))}
      </IonContent>
    </IonPage>
  );
};

export default FavoritesPage;