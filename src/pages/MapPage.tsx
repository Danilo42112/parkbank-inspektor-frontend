import {
  IonButton,
  IonButtons,
  IonCheckbox,
  IonContent,
  IonFab,
  IonFabButton,
  IonHeader,
  IonIcon,
  IonInput,
  IonItem,
  IonLabel,
  IonPage,
  IonSpinner,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { closeOutline, locateOutline, menuOutline } from 'ionicons/icons';
import L from 'leaflet';
import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributionControl, MapContainer, Marker, Popup, TileLayer, useMap, ZoomControl } from 'react-leaflet';
import { useLocation, useNavigate } from 'react-router-dom';

import benchMarker from '../assets/icons/bench-marker.png';
import BenchDetailsModal from '../components/BenchDetailsModal';
import MenuSheet from '../components/MenuSheet';
import PageBackButton from '../components/PageBackButton';
import { getErrorMessage, type Bench } from '../services/api';
import { getBench, listBenches } from '../services/parkbankService';
import 'leaflet/dist/leaflet.css';
import './MapPage.css';

function ResizeMap() {
  const map = useMap();
  useEffect(() => {
    const timer = window.setTimeout(() => map.invalidateSize(), 100);
    return () => window.clearTimeout(timer);
  }, [map]);
  return null;
}

function LocationMarker({ position }: { position: [number, number] | null }) {
  const map = useMap();
  useEffect(() => {
    if (position) map.setView(position, 16);
  }, [position, map]);
  return null;
}

function FocusBench({ bench }: { bench: Bench | null }) {
  const map = useMap();
  useEffect(() => {
    if (bench) map.setView([bench.latitude, bench.longitude], Math.max(map.getZoom(), 16));
  }, [bench, map]);
  return null;
}

const MapPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const focusBenchId = (location.state as { selectedBenchId?: string } | null)?.selectedBenchId;
  const [benches, setBenches] = useState<Bench[]>([]);
  const [selectedBench, setSelectedBench] = useState<Bench | null>(null);
  const [search, setSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [hasTrashBin, setHasTrashBin] = useState(false);
  const [hasNearbyToilet, setHasNearbyToilet] = useState(false);
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (!focusBenchId) return;
    let active = true;
    getBench(focusBenchId)
      .then(({ bench }) => {
        if (!active) return;
        setSelectedBench(bench);
        setBenches((current) => (current.some((item) => item.id === bench.id) ? current : [...current, bench]));
        navigate('/map', { replace: true, state: null });
      })
      .catch((requestError: Error) => {
        if (active) setError(getErrorMessage(requestError, t));
      });
    return () => {
      active = false;
    };
  }, [focusBenchId, navigate, t]);

  const benchIcon = useMemo(
    () =>
      L.icon({
        iconUrl: benchMarker,
        className: 'bench-marker-icon',
        iconSize: [40, 40],
        iconAnchor: [20, 40],
        popupAnchor: [0, -40],
      }),
    [],
  );

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ page: '1', limit: '100' });
      if (search.trim()) params.set('search', search.trim());
      if (hasTrashBin) params.set('hasTrashBin', 'true');
      if (hasNearbyToilet) params.set('hasNearbyToilet', 'true');

      setLoading(true);
      setError('');
      listBenches(params, controller.signal)
        .then((result) => setBenches(result.benches))
        .catch((requestError: Error) => {
          if (active && requestError.name !== 'AbortError') setError(getErrorMessage(requestError, t));
        })
        .finally(() => {
          if (active) setLoading(false);
        });
    }, 250);
    return () => {
      active = false;
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [search, hasTrashBin, hasNearbyToilet, t]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError(t('map.geolocationUnsupported'));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => setUserPosition([coords.latitude, coords.longitude]),
      () => setError(t('map.geolocationFailed')),
    );
  };

  const chooseRandomBench = () => {
    if (benches.length === 0) {
      setError(t('common.randomNoBenches'));
      return;
    }
    setSelectedBench(benches[Math.floor(Math.random() * benches.length)]);
  };

  return (
    <IonPage>
      <IonHeader className="map-header">
        <IonToolbar className="map-toolbar">
          <IonTitle>{t('map.title')}</IonTitle>
          <IonButtons slot="end">
            <PageBackButton />
            <IonButton onClick={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}>
              {i18n.language.startsWith('de') ? 'DE' : 'EN'}
            </IonButton>
          </IonButtons>
        </IonToolbar>
      </IonHeader>
      <IonContent scrollY={false}>
        <MapContainer
          center={[52.4125, 12.5316]}
          zoom={13}
          zoomControl={false}
          attributionControl={false}
          style={{ height: '100%', width: '100%' }}
        >
          <ResizeMap />
          <ZoomControl position="bottomright" />
          <AttributionControl position="bottomleft" />
          <FocusBench bench={selectedBench} />
          <TileLayer
            attribution="&copy; OpenStreetMap contributors"
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
          />
          {benches.map((bench) => (
            <Marker
              key={bench.id}
              position={[bench.latitude, bench.longitude]}
              icon={benchIcon}
              eventHandlers={{ click: () => setSelectedBench(bench) }}
            >
              <Popup>{bench.name || t('map.defaultBenchName')}</Popup>
            </Marker>
          ))}
          <LocationMarker position={userPosition} />
          {userPosition && (
            <Marker position={userPosition}>
              <Popup>{t('map.yourLocation')}</Popup>
            </Marker>
          )}
          <IonFab vertical="bottom" horizontal="end" slot="fixed">
            <IonFabButton onClick={getCurrentLocation} aria-label={t('map.locate')}>
              <IonIcon icon={locateOutline} />
            </IonFabButton>
          </IonFab>
        </MapContainer>
        {searchOpen && (
          <div className="map-search-panel">
            <div className="map-search-heading">
              <strong>{t('map.searchPlaceholder')}</strong>
              <IonButton fill="clear" size="small" aria-label={t('common.close')} onClick={() => setSearchOpen(false)}>
                <IonIcon slot="icon-only" icon={closeOutline} />
              </IonButton>
            </div>
            <IonInput
              value={search}
              placeholder={t('map.searchPlaceholder')}
              aria-label={t('map.searchPlaceholder')}
              onIonInput={(event) => setSearch(event.detail.value ?? '')}
            />
            <IonItem lines="none">
              <IonCheckbox checked={hasTrashBin} onIonChange={(event) => setHasTrashBin(event.detail.checked)} />
              <IonLabel>{t('map.trashBinFilter')}</IonLabel>
            </IonItem>
            <IonItem lines="none">
              <IonCheckbox
                checked={hasNearbyToilet}
                onIonChange={(event) => setHasNearbyToilet(event.detail.checked)}
              />
              <IonLabel>{t('map.toiletFilter')}</IonLabel>
            </IonItem>
            <small>
              {loading ? (
                <>
                  <IonSpinner name="crescent" /> {t('map.loading')}
                </>
              ) : (
                t('map.benchCount', { count: benches.length })
              )}
            </small>
            {error && <p role="alert">{error}</p>}
          </div>
        )}
        <IonFab vertical="bottom" horizontal="start" slot="fixed" className="map-menu-fab">
          <IonFabButton aria-label={t('common.menu')}>
            <IonIcon icon={menuOutline} />
          </IonFabButton>
          <MenuSheet onRandomizer={chooseRandomBench} onSearch={() => setSearchOpen((open) => !open)} />
        </IonFab>
        <BenchDetailsModal
          isOpen={selectedBench !== null}
          selectedBench={selectedBench}
          onClose={() => setSelectedBench(null)}
        />
      </IonContent>
    </IonPage>
  );
};

export default MapPage;
