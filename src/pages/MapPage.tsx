import { IonContent, IonFab, IonFabButton, IonIcon, IonPage, IonSpinner, IonSearchbar } from '@ionic/react';
import { arrowBackOutline, chevronForwardOutline, locateOutline, locationOutline, menuOutline } from 'ionicons/icons';
import L from 'leaflet';
import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { AttributionControl, MapContainer, Marker, Popup, TileLayer, useMap, ZoomControl } from 'react-leaflet';
import { useLocation, useNavigate } from 'react-router-dom';

import benchMarker from '../assets/icons/bench-marker.png';
import BenchDetailsModal from '../components/BenchDetailsModal';
import MenuSheet from '../components/MenuSheet';
import PageHeader from '../components/PageHeader';
import { getErrorMessage, type Bench } from '../services/api';
import { getBench, getBenchReviews, listBenches } from '../services/parkbankService';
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

const MAX_SEARCH_RESULTS = 20;

interface BenchSearchResult {
  bench: Bench;
  distanceMeters: number | null;
}

type BenchRatingState = { status: 'failed' } | { status: 'loaded'; overallRating: number | null; totalReviews: number };

function normalizeSearchText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/ß/g, 'ss')
    .trim();
}

function editDistance(first: string, second: string): number {
  const previous = Array.from({ length: second.length + 1 }, (_, index) => index);
  for (let firstIndex = 1; firstIndex <= first.length; firstIndex += 1) {
    const current = [firstIndex];
    for (let secondIndex = 1; secondIndex <= second.length; secondIndex += 1) {
      current[secondIndex] = Math.min(
        current[secondIndex - 1] + 1,
        previous[secondIndex] + 1,
        previous[secondIndex - 1] + (first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1),
      );
    }
    previous.splice(0, previous.length, ...current);
  }
  return previous[second.length];
}

function matchesBenchName(name: string | null, query: string): boolean {
  const normalizedName = normalizeSearchText(name ?? '');
  const normalizedQuery = normalizeSearchText(query);
  if (!normalizedQuery) return true;
  if (normalizedName.includes(normalizedQuery)) return true;

  const nameParts = normalizedName.split(/\s+/).filter(Boolean);
  const queryParts = normalizedQuery.split(/\s+/).filter(Boolean);
  return queryParts.every((queryPart) =>
    nameParts.some((namePart) => {
      if (namePart.includes(queryPart)) return true;
      if (queryPart.length < 3) return false;
      return editDistance(namePart, queryPart) <= (queryPart.length < 6 ? 1 : 2);
    }),
  );
}

function distanceBetween(first: [number, number], second: [number, number]): number {
  const radians = (degrees: number) => (degrees * Math.PI) / 180;
  const latitudeDelta = radians(second[0] - first[0]);
  const longitudeDelta = radians(second[1] - first[1]);
  const value =
    Math.sin(latitudeDelta / 2) ** 2 +
    Math.cos(radians(first[0])) * Math.cos(radians(second[0])) * Math.sin(longitudeDelta / 2) ** 2;
  return 6_371_000 * 2 * Math.atan2(Math.sqrt(value), Math.sqrt(1 - value));
}

function findBenchResults(
  benches: Bench[],
  query: string,
  userPosition: [number, number] | null,
  hasTrashBin: boolean,
  hasNearbyToilet: boolean,
): BenchSearchResult[] {
  return benches
    .filter(
      (bench) =>
        matchesBenchName(bench.name, query) &&
        (!hasTrashBin || bench.hasTrashBin) &&
        (!hasNearbyToilet || bench.hasNearbyToilet),
    )
    .map((bench) => ({
      bench,
      distanceMeters: userPosition
        ? distanceBetween(userPosition, [bench.latitude, bench.longitude])
        : (bench.distanceMeters ?? null),
    }))
    .sort((first, second) => {
      if (first.distanceMeters !== null && second.distanceMeters !== null) {
        return first.distanceMeters - second.distanceMeters;
      }
      if (first.distanceMeters !== null) return -1;
      if (second.distanceMeters !== null) return 1;
      return (first.bench.name ?? '').localeCompare(second.bench.name ?? '');
    });
}

const MapPage: React.FC = () => {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const focusBenchId = (location.state as { selectedBenchId?: string } | null)?.selectedBenchId;
  const [benches, setBenches] = useState<Bench[]>([]);
  const [selectedBench, setSelectedBench] = useState<Bench | null>(null);
  const [search, setSearch] = useState('');
  const [ratingSearch, setRatingSearch] = useState('');
  const [searchOpen, setSearchOpen] = useState(false);
  const [hasTrashBin, setHasTrashBin] = useState(false);
  const [hasNearbyToilet, setHasNearbyToilet] = useState(false);
  const [userPosition, setUserPosition] = useState<[number, number] | null>(null);
  const [locationLoading, setLocationLoading] = useState(false);
  const [benchRatings, setBenchRatings] = useState<Record<string, BenchRatingState>>({});
  const ratingsInFlight = useRef(new Set<string>());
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

  const searchResults = useMemo(
    () => findBenchResults(benches, search, userPosition, hasTrashBin, hasNearbyToilet),
    [benches, search, userPosition, hasTrashBin, hasNearbyToilet],
  );
  const ratingSearchResults = useMemo(
    () => findBenchResults(benches, ratingSearch, userPosition, hasTrashBin, hasNearbyToilet),
    [benches, ratingSearch, userPosition, hasTrashBin, hasNearbyToilet],
  );
  const visibleSearchResults = searchResults.slice(0, MAX_SEARCH_RESULTS);

  useEffect(() => {
    const timer = window.setTimeout(() => setRatingSearch(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    const timer = window.setTimeout(() => {
      const params = new URLSearchParams({ page: '1', limit: '100' });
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
  }, [hasTrashBin, hasNearbyToilet, t]);

  useEffect(() => {
    if (!searchOpen) return;
    const pendingResults = ratingSearchResults
      .slice(0, MAX_SEARCH_RESULTS)
      .filter(({ bench }) => !benchRatings[bench.id] && !ratingsInFlight.current.has(bench.id));
    if (pendingResults.length === 0) return;

    pendingResults.forEach(({ bench }) => ratingsInFlight.current.add(bench.id));

    void Promise.allSettled(pendingResults.map(({ bench }) => getBenchReviews(bench.id)))
      .then((results) => {
        const updates: Record<string, BenchRatingState> = {};
        let firstError: unknown;
        results.forEach((result, index) => {
          const benchId = pendingResults[index].bench.id;
          if (result.status === 'fulfilled') {
            updates[benchId] = {
              status: 'loaded',
              overallRating: result.value.summary.overallRating,
              totalReviews: result.value.summary.totalReviews,
            };
          } else {
            updates[benchId] = { status: 'failed' };
            firstError ??= result.reason;
          }
        });
        setBenchRatings((current) => ({ ...current, ...updates }));
        if (firstError !== undefined) setError(getErrorMessage(firstError, t));
      })
      .finally(() => {
        pendingResults.forEach(({ bench }) => ratingsInFlight.current.delete(bench.id));
      });
  }, [benchRatings, ratingSearchResults, searchOpen, t]);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError(t('map.geolocationUnsupported'));
      setLocationLoading(false);
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setUserPosition([coords.latitude, coords.longitude]);
        setError('');
        setLocationLoading(false);
      },
      () => {
        setError(t('map.geolocationFailed'));
        setLocationLoading(false);
      },
      { enableHighAccuracy: true, maximumAge: 60_000, timeout: 10_000 },
    );
  };

  const openSearch = () => {
    setSearch('');
    setRatingSearch('');
    setError('');
    setSearchOpen(true);
    if (!userPosition && !locationLoading) getCurrentLocation();
  };

  const closeSearch = () => {
    setSearchOpen(false);
    setSearch('');
    setRatingSearch('');
    setError('');
  };

  const selectSearchResult = (bench: Bench) => {
    setSearchOpen(false);
    setSelectedBench(bench);
  };

  const formatDistance = (distanceMeters: number | null) => {
    if (distanceMeters === null) return t('map.distanceUnavailable');
    if (distanceMeters < 1000) return t('map.distanceMeters', { distance: Math.round(distanceMeters) });
    return t('map.distanceKilometers', {
      distance: (distanceMeters / 1000).toLocaleString(i18n.language, { maximumFractionDigits: 1 }),
    });
  };

  const formatRating = (benchId: string) => {
    const rating = benchRatings[benchId];
    if (!rating) return null;
    if (rating.status === 'failed') return t('map.ratingUnavailable');
    if (rating.overallRating === null || rating.totalReviews === 0) return t('map.noRating');
    return t('map.ratingSummary', {
      rating: rating.overallRating.toFixed(1),
      count: rating.totalReviews,
    });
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
      <PageHeader title={t('map.title')} showBack={false} showLanguage={false} variant="map" />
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
          <div className="map-search-overlay" role="dialog" aria-modal="true" aria-label={t('map.searchPlaceholder')}>
            <div className="map-search-topbar">
              <button type="button" className="map-search-back" aria-label={t('common.back')} onClick={closeSearch}>
                <IonIcon icon={arrowBackOutline} />
              </button>
              <IonSearchbar
                className="map-search-input"
                value={search}
                placeholder={t('map.searchPlaceholder')}
                aria-label={t('map.searchPlaceholder')}
                autoFocus
                showClearButton="always"
                onIonInput={(event) => {
                  setSearch(event.detail.value ?? '');
                  setError('');
                }}
              />
            </div>
            <div className="map-search-filters" aria-label={t('map.filters')}>
              <button
                type="button"
                className={`map-search-filter${hasTrashBin ? ' is-selected' : ''}`}
                aria-pressed={hasTrashBin}
                onClick={() => setHasTrashBin((active) => !active)}
              >
                {t('map.trashBinFilter')}
              </button>
              <button
                type="button"
                className={`map-search-filter${hasNearbyToilet ? ' is-selected' : ''}`}
                aria-pressed={hasNearbyToilet}
                onClick={() => setHasNearbyToilet((active) => !active)}
              >
                {t('map.toiletFilter')}
              </button>
            </div>
            <div className="map-search-results">
              <div className="map-search-status">
                <span>
                  {locationLoading
                    ? t('map.locationSearching')
                    : t('map.searchResultsCount', { count: visibleSearchResults.length })}
                </span>
                {(loading || locationLoading) && <IonSpinner name="crescent" />}
              </div>
              {error && (
                <p className="map-search-alert" role="alert">
                  {error}
                </p>
              )}
              {loading && benches.length === 0 ? (
                <p className="map-search-empty">{t('map.loading')}</p>
              ) : visibleSearchResults.length === 0 ? (
                <p className="map-search-empty">{t('map.searchNoResults')}</p>
              ) : (
                visibleSearchResults.map(({ bench, distanceMeters }) => {
                  const rating = benchRatings[bench.id];
                  const ratingLabel = formatRating(bench.id);
                  return (
                    <button
                      type="button"
                      className="map-search-result"
                      key={bench.id}
                      onClick={() => selectSearchResult(bench)}
                    >
                      <span className="map-search-pin">
                        <IonIcon icon={locationOutline} />
                      </span>
                      <span className="map-search-result-info">
                        <span className="map-search-result-title">{bench.name || t('map.defaultBenchName')}</span>
                        <span className="map-search-result-meta">
                          {formatDistance(distanceMeters)}
                          {ratingLabel ? ` · ${ratingLabel}` : !rating ? ` · ${t('map.ratingLoading')}` : null}
                        </span>
                        {bench.description && (
                          <span className="map-search-result-description">{bench.description}</span>
                        )}
                      </span>
                      <IonIcon className="map-search-chevron" icon={chevronForwardOutline} />
                    </button>
                  );
                })
              )}
            </div>
          </div>
        )}
        <IonFab vertical="bottom" horizontal="start" slot="fixed" className="map-menu-fab">
          <IonFabButton aria-label={t('common.menu')}>
            <IonIcon icon={menuOutline} />
          </IonFabButton>
          <MenuSheet
            onRandomizer={chooseRandomBench}
            onSearch={openSearch}
            onToggleLanguage={() => i18n.changeLanguage(i18n.language.startsWith('de') ? 'en' : 'de')}
            languageLabel={i18n.language.startsWith('de') ? 'EN' : 'DE'}
          />
        </IonFab>
        <BenchDetailsModal
          isOpen={selectedBench !== null}
          selectedBench={selectedBench}
          onClose={() => setSelectedBench(null)}
          userPosition={userPosition}
        />
      </IonContent>
    </IonPage>
  );
};

export default MapPage;
