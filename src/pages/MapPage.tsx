import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonPage,
  IonTitle,
  IonToolbar,
  IonModal,
  IonFab,
  IonFabButton,
  IonIcon
} from "@ionic/react";
import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import L from "leaflet";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import { locateOutline } from "ionicons/icons";

import "leaflet/dist/leaflet.css";
import "./MapPage.css";
import { menuOutline } from "ionicons/icons";
import MenuSheet from "../components/MenuSheet";
import benchMarker from "../assets/icons/bench-marker.png";
import BenchDetailsModal from "../components/BenchDetailsModal";
// Funktion, um die Größe der Karte zu aktualisieren, wenn die Seite geladen wird
function ResizeMap() {
  const map = useMap();
  useEffect(() => {
    setTimeout(() => {
      map.invalidateSize();
    }, 100);
  }, [map]);
  return null;
}
// Bestimmt wo der User ist
function LocationMarker({
  position,
}: {
  position: [number, number] | null;
}) {
  const map = useMap();

  useEffect(() => {
    if (position) {
      map.setView(position, 16);
    }
  }, [position, map]);

  return null;
}

//Sprache wechseln
const MapPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const toggleLanguage = () => {
    i18n.changeLanguage(
      i18n.language === "de" ? "en" : "de"
    );
  };
  // Beispiel Bänke, die auf der Karte angezeigt werden, für die Demo
  const benches = [
    {
      id: 1,
      name: "Marienberg Aussichtspunkt",
      lat: 52.4185,
      lng: 12.5450,
      image: "https://picsum.photos/300/200",
      trashCan: true,
      toilet: true,
      outlook: 5,
      condition: 4,
      cleanliness: 5,
      reviews: 27,
      ranking: 1,
      comment: "Schöne Aussicht über Brandenburg."
    },

    {
      id: 2,
      name: "Stadtkanal",
      lat: 52.4125,
      lng: 12.5316,
      image: "https://picsum.photos/301/200",
      trashCan: true,
      toilet: false,
      outlook: 4,
      condition: 4,
      cleanliness: 3,
      reviews: 12,
      ranking: 4,
      comment: "Direkt am Wasser."
    },
    {
      id: 3,
      name: "Dominsel Ufer",
      lat: 52.4105,
      lng: 12.5480,
      rating: 4.5,
      trashCan: false,
      toilet: false,
      roof: true,
      seats: 2,
    },
    {
      id: 4,
      name: "Neustädtischer Markt",
      lat: 52.4060,
      lng: 12.5280,
      rating: 3.8,
      trashCan: true,
      toilet: true,
      roof: true,
      seats: 5,
    },
  ];
  //Wenn eine Bank ausgewählt wird, wird das Modal geöffnet und die Informationen der ausgewählten Bank angezeigt
  const [selectedBench, setSelectedBench] = useState<any>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // State für das Menü-Sheet
  const [menuOpen, setMenuOpen] = useState(false);
// Bank Icons auf der Karte
  const benchIcon = L.icon({
    iconUrl: benchMarker,
    iconSize: [40, 40],
    iconAnchor: [20, 40],
    popupAnchor: [0, -40],
  });
// Fragt die Position des Users ab
  const [userPosition, setUserPosition] = useState<
    [number, number] | null
  >(null);
  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation wird nicht unterstützt.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserPosition([
          position.coords.latitude,
          position.coords.longitude,
        ]);
      },
      () => {
        alert(
          "Standort konnte nicht ermittelt werden."
        );
      }
    );
  };


  return (
    <IonPage>
      <IonHeader className="map-header">
        <IonToolbar className="map-toolbar">
          <IonTitle>{t("map.title")}</IonTitle>

          <IonButtons slot="end">
            <IonButton onClick={toggleLanguage}>
              {i18n.language.startsWith("de")
                ? "DE"
                : "EN"}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>

      <IonContent scrollY={false}>
        <MapContainer
          center={[52.4125, 12.5316]}
          zoom={13}
          style={{
            height: "100%",
            width: "100%",
          }}>
          <ResizeMap />
          <TileLayer
            attribution='&copy; OpenStreetMap contributors'
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png" />

          {/* Beispiel Bänke, die auf der Karte angezeigt werden und beim Klicken Informationen anzeigen */}
          {benches.map((bench) => (
            <Marker
              key={bench.id}
              position={[bench.lat, bench.lng]}
              icon={benchIcon}
              eventHandlers={{
                click: () => {
                  setSelectedBench(bench);
                  setIsModalOpen(true);
                },
              }}
            />
          ))}
          {/**Standort Pin auf der Karte */}
          <LocationMarker position={userPosition} />
          {userPosition && (
            <Marker position={userPosition}>
              <Popup>Dein Standort</Popup>
            </Marker>
          )}
          {/**Mein Standort Button */}
          <IonFab vertical="bottom" horizontal="end" slot="fixed">
            <IonFabButton onClick={getCurrentLocation}>
              <IonIcon icon={locateOutline} />
            </IonFabButton>
          </IonFab>
        </MapContainer>

        {/** Menü-Sheet, das beim Klicken auf die Menü-Schaltfläche geöffnet wird */}
        <IonFab
          vertical="bottom"
          horizontal="start"
          slot="fixed">
          <IonFabButton
            onClick={() => setMenuOpen(true)}>
            <IonIcon icon={menuOutline} />
          </IonFabButton>
        </IonFab>
        <MenuSheet
          isOpen={menuOpen}
          onClose={() => setMenuOpen(false)} />

        {/** Modal, das die Informationen der ausgewählten Bank anzeigt mit Bewertungen und Bild */}
        <BenchDetailsModal
          isOpen={isModalOpen}
          onClose={() => setIsModalOpen(false)}
          selectedBench={selectedBench} />
      </IonContent>
    </IonPage>
  );
};

export default MapPage;