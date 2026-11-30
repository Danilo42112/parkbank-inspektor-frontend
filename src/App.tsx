import {
  IonApp,
  IonIcon,
  IonLabel,
  IonRouterOutlet,
  IonTabBar,
  IonTabButton,
  IonTabs,
  setupIonicReact,
} from "@ionic/react";

import { IonReactRouter } from "@ionic/react-router";
import {
  mapOutline,
  trophyOutline,
  addCircleOutline,
  personOutline,
} from "ionicons/icons";

import { Navigate, Route } from "react-router-dom";

import MapPage from "./pages/MapPage";
import LeaderboardPage from "./pages/LeaderboardPage";
import AddBenchPage from "./pages/AddBenchPage";
import ProfilePage from "./pages/ProfilePage";
import LoginPage from "./pages/LoginPage";
import FavoritesPage from "./pages/FavoritesPage";

/* Core CSS required for Ionic components to work properly */
import "@ionic/react/css/core.css";

/* Basic CSS for apps built with Ionic */
import "@ionic/react/css/normalize.css";
import "@ionic/react/css/structure.css";
import "@ionic/react/css/typography.css";

/* Optional CSS utils */
import "@ionic/react/css/padding.css";
import "@ionic/react/css/float-elements.css";
import "@ionic/react/css/text-alignment.css";
import "@ionic/react/css/text-transformation.css";
import "@ionic/react/css/flex-utils.css";
import "@ionic/react/css/display.css";

/* Dark Mode */
import "@ionic/react/css/palettes/dark.system.css";

/* Theme variables */
import "./theme/variables.css";

import { useTranslation } from "react-i18next";

setupIonicReact();

const App: React.FC = () => {
  const { t } = useTranslation();

  return (
    <IonApp>
      <IonReactRouter>
        <IonRouterOutlet>
          {/* Hauptseiten */}
          <Route path="/map" element={<MapPage />} />
          <Route path="/leaderboard" element={<LeaderboardPage />} />
          <Route path="/add" element={<AddBenchPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/favorites" element={<FavoritesPage />} />

          {/* Login-Seite */}
          <Route path="/login" element={<LoginPage />} />

          {/* Standard-Weiterleitung */}
          <Route path="/" element={<Navigate to="/map" replace />} />
        </IonRouterOutlet>
      </IonReactRouter>
    </IonApp>
  );
};


export default App;
