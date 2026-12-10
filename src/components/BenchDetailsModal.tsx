import {
  IonButton,
  IonButtons,
  IonContent,
  IonHeader,
  IonIcon,
  IonItem,
  IonLabel,
  IonModal,
  IonSpinner,
  IonTextarea,
  IonTitle,
  IonToolbar,
} from '@ionic/react';
import { closeOutline } from 'ionicons/icons';
import { useCallback, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { getErrorMessage, photoUrl, type Bench, type Photo, type Review } from '../services/api';
import {
  getBenchPhotos,
  getBench,
  getBenchReviews,
  listFavorites,
  setFavorite,
  submitBenchReview,
  uploadBenchPhoto,
  type BenchReviewsResponse,
} from '../services/parkbankService';
import { useAuth } from '../useAuth';
import './BenchDetailsModal.css';

interface Props {
  isOpen: boolean;
  onClose: () => void;
  selectedBench: Bench | null;
}

const BenchDetailsModal: React.FC<Props> = ({ isOpen, onClose, selectedBench }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [expandedPhoto, setExpandedPhoto] = useState<Photo | null>(null);
  const [benchDetails, setBenchDetails] = useState<Bench | null>(null);
  const [summary, setSummary] = useState<BenchReviewsResponse['summary'] | null>(null);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [ratingCleanliness, setRatingCleanliness] = useState(5);
  const [ratingView, setRatingView] = useState(5);
  const [ratingCondition, setRatingCondition] = useState(5);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadDetails = useCallback(async () => {
    if (!selectedBench) return;
    setDetailsLoading(true);
    setError('');
    try {
      const [benchResult, reviewResult, photoResult] = await Promise.all([
        getBench(selectedBench.id),
        getBenchReviews(selectedBench.id),
        getBenchPhotos(selectedBench.id),
      ]);
      setBenchDetails(benchResult.bench);
      setReviews(reviewResult.reviews);
      setSummary(reviewResult.summary);
      setPhotos(photoResult.photos);
      if (user) {
        const favoriteResult = await listFavorites();
        setIsFavorite(favoriteResult.favorites.some((favorite) => favorite.benchId === selectedBench.id));
      } else {
        setIsFavorite(false);
      }
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setDetailsLoading(false);
    }
  }, [selectedBench, t, user]);

  const bench = selectedBench && benchDetails?.id === selectedBench.id ? benchDetails : selectedBench;

  useEffect(() => {
    if (!isOpen || !selectedBench) return;
    const timer = window.setTimeout(() => void loadDetails(), 0);
    return () => window.clearTimeout(timer);
  }, [isOpen, loadDetails, selectedBench]);

  const toggleFavorite = async () => {
    if (!selectedBench) return;
    setBusy(true);
    setError('');
    try {
      await setFavorite(selectedBench.id, !isFavorite);
      setIsFavorite(!isFavorite);
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setBusy(false);
    }
  };

  const submitReview = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!selectedBench) return;
    setBusy(true);
    setError('');
    try {
      await submitBenchReview(selectedBench.id, {
        ratingCleanliness,
        ratingView,
        ratingCondition,
        comment: comment.trim() || null,
      });
      setComment('');
      await loadDetails();
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setBusy(false);
    }
  };

  const uploadPhoto = async (file?: File) => {
    if (!file || !selectedBench) return;
    setBusy(true);
    setError('');
    try {
      await uploadBenchPhoto(selectedBench.id, file);
      await loadDetails();
    } catch (requestError) {
      setError(getErrorMessage(requestError, t));
    } finally {
      setBusy(false);
      if (fileInput.current) fileInput.current.value = '';
    }
  };

  return (
    <>
      <IonModal isOpen={isOpen} onDidDismiss={onClose} breakpoints={[0, 0.4, 0.8, 1]} initialBreakpoint={0.8}>
        <IonContent className="ion-padding">
          {bench && (
            <>
              {detailsLoading && <IonSpinner name="crescent" />}
              <div className="bench-header">
                <div className="bench-info">
                  <h2 className="bench-name">{bench.name || t('map.defaultBenchName')}</h2>
                  <div className="icon-row">
                    {bench.hasTrashBin && <span title={t('bench.trashCan')}>🗑️</span>}
                    {bench.hasNearbyToilet && <span title={t('bench.toilet')}>🚻</span>}
                  </div>
                </div>
                {photos[0] && (
                  <button
                    type="button"
                    className="bench-image-button"
                    aria-label={t('common.openPhoto')}
                    onClick={() => setExpandedPhoto(photos[0])}
                  >
                    <img
                      src={photoUrl(photos[0].imageUrl)}
                      alt={t('bench.photoAlt', { name: bench.name || t('map.defaultBenchName') })}
                      className="bench-image"
                    />
                  </button>
                )}
              </div>
              {bench.description && <p>{bench.description}</p>}
              <p>
                {bench.latitude.toFixed(5)}, {bench.longitude.toFixed(5)}
              </p>
              <IonButton
                expand="block"
                fill="outline"
                disabled={busy}
                routerLink={user ? undefined : '/login'}
                onClick={user ? toggleFavorite : undefined}
              >
                {user ? t(isFavorite ? 'common.favoriteRemove' : 'common.favoriteAdd') : t('common.loginToFavorite')}
              </IonButton>
              <div className="section-divider" />
              <h3>{t('bench.evaluation')}</h3>
              <p>
                {t('bench.outlook')}: {summary?.averageView ?? '–'} ⭐
              </p>
              <p>
                {t('bench.condition')}: {summary?.averageCondition ?? '–'} ⭐
              </p>
              <p>
                {t('bench.cleanliness')}: {summary?.averageCleanliness ?? '–'} ⭐
              </p>
              <p>
                {summary?.totalReviews ?? 0} {t('common.reviews')}
                {summary?.overallRating !== null && summary?.overallRating !== undefined
                  ? ` · Ø ${summary.overallRating} ⭐`
                  : ''}
              </p>

              <h3>{t('common.photos')}</h3>
              <div className="bench-photo-gallery">
                {photos.map((photo) => (
                  <button
                    key={photo.id}
                    type="button"
                    className="bench-photo-button"
                    aria-label={t('common.openPhoto')}
                    onClick={() => setExpandedPhoto(photo)}
                  >
                    <img
                      src={photoUrl(photo.imageUrl)}
                      alt={t('bench.photoAlt', { name: bench.name || t('map.defaultBenchName') })}
                    />
                  </button>
                ))}
              </div>
              {user && (
                <>
                  <input
                    ref={fileInput}
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={(event) => void uploadPhoto(event.target.files?.[0])}
                  />
                  <IonButton fill="outline" disabled={busy} onClick={() => fileInput.current?.click()}>
                    {t('common.uploadPhoto')}
                  </IonButton>
                </>
              )}

              <div className="section-divider" />
              <h3>{t('common.reviews')}</h3>
              {reviews.length === 0 && <p>{t('common.noReviews')}</p>}
              {reviews.map((review) => (
                <div className="bench-review" key={review.id}>
                  <strong>{review.user.name}</strong> · {review.overallRating} ⭐
                  <p>
                    {t('common.cleanliness')} {review.ratingCleanliness} · {t('common.view')} {review.ratingView} ·{' '}
                    {t('common.condition')} {review.ratingCondition}
                  </p>
                  {review.comment && <p>{review.comment}</p>}
                </div>
              ))}
              {user ? (
                <form onSubmit={submitReview} className="bench-review-form">
                  <h3>{t('common.writeReview')}</h3>
                  {[
                    { label: t('common.cleanliness'), value: ratingCleanliness, setValue: setRatingCleanliness },
                    { label: t('common.view'), value: ratingView, setValue: setRatingView },
                    { label: t('common.condition'), value: ratingCondition, setValue: setRatingCondition },
                  ].map(({ label, value, setValue }) => (
                    <IonItem key={label}>
                      <IonLabel>{label}</IonLabel>
                      <div className="rating-stars" role="group" aria-label={label}>
                        {[1, 2, 3, 4, 5].map((rating) => (
                          <IonButton
                            key={rating}
                            type="button"
                            fill="clear"
                            color={rating <= value ? 'warning' : 'medium'}
                            aria-label={t('bench.ratingLabel', { criterion: label, rating })}
                            onClick={() => setValue(rating)}
                          >
                            ★
                          </IonButton>
                        ))}
                      </div>
                    </IonItem>
                  ))}
                  <IonTextarea
                    label={t('common.comment')}
                    labelPlacement="stacked"
                    value={comment}
                    maxlength={2000}
                    onIonInput={(event) => setComment(event.detail.value ?? '')}
                  />
                  <IonButton type="submit" expand="block" disabled={busy}>
                    {t('common.saveReview')}
                  </IonButton>
                </form>
              ) : (
                <p>
                  <a href="/login">{t('common.loginToReview')}</a>
                </p>
              )}
              {error && <p role="alert">{error}</p>}
            </>
          )}
        </IonContent>
      </IonModal>
      <IonModal
        isOpen={expandedPhoto !== null}
        className="photo-viewer-modal"
        onDidDismiss={() => setExpandedPhoto(null)}
      >
        <IonHeader>
          <IonToolbar>
            <IonTitle>{t('common.photos')}</IonTitle>
            <IonButtons slot="end">
              <IonButton aria-label={t('common.close')} onClick={() => setExpandedPhoto(null)}>
                <IonIcon slot="icon-only" icon={closeOutline} />
              </IonButton>
            </IonButtons>
          </IonToolbar>
        </IonHeader>
        <IonContent className="photo-viewer-content">
          {expandedPhoto && (
            <img
              src={photoUrl(expandedPhoto.imageUrl)}
              alt={t('bench.photoAlt', { name: bench?.name || t('map.defaultBenchName') })}
              className="photo-viewer-image"
            />
          )}
        </IonContent>
      </IonModal>
    </>
  );
};

export default BenchDetailsModal;
