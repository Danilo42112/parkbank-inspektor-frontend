import { IonButton, IonContent, IonIcon, IonItem, IonLabel, IonModal, IonSpinner, IonTextarea } from '@ionic/react';
import { addOutline, closeOutline, navigateOutline, removeOutline } from 'ionicons/icons';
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
  userPosition: [number, number] | null;
}

interface PhotoOffset {
  x: number;
  y: number;
}

interface ViewerPointer {
  x: number;
  y: number;
}

interface ViewerGesture {
  pointerId: number;
  startX: number;
  startY: number;
  lastX: number;
  lastY: number;
  mode: 'pan' | 'swipe';
  resetOnTap: boolean;
}

const BenchDetailsModal: React.FC<Props> = ({ isOpen, onClose, selectedBench, userPosition }) => {
  const { t } = useTranslation();
  const { user } = useAuth();
  const fileInput = useRef<HTMLInputElement>(null);
  const photoStage = useRef<HTMLDivElement>(null);
  const photoImage = useRef<HTMLImageElement>(null);
  const activePointers = useRef(new Map<number, ViewerPointer>());
  const viewerGesture = useRef<ViewerGesture | null>(null);
  const lastPinchDistance = useRef<number | null>(null);
  const [photoZoom, setPhotoZoom] = useState(1);
  const photoZoomRef = useRef(1);
  const [photoOffset, setPhotoOffset] = useState<PhotoOffset>({ x: 0, y: 0 });
  const photoOffsetRef = useRef<PhotoOffset>({ x: 0, y: 0 });
  const [photoTransitionDirection, setPhotoTransitionDirection] = useState<-1 | 0 | 1>(0);
  const [isPhotoPointerDown, setIsPhotoPointerDown] = useState(false);
  const [reviews, setReviews] = useState<Review[]>([]);
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [expandedPhotoIndex, setExpandedPhotoIndex] = useState<number | null>(null);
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
  const expandedPhoto = expandedPhotoIndex === null ? null : (photos[expandedPhotoIndex] ?? null);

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
  const directionsUrl = new URL('https://www.google.com/maps/dir/');
  directionsUrl.searchParams.set('api', '1');
  if (userPosition) directionsUrl.searchParams.set('origin', userPosition.join(','));
  if (bench) directionsUrl.searchParams.set('destination', `${bench.latitude},${bench.longitude}`);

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

  const clampPhotoOffset = (offset: PhotoOffset, scale: number): PhotoOffset => {
    if (scale <= 1) return { x: 0, y: 0 };
    const stage = photoStage.current;
    const image = photoImage.current;
    if (!stage || !image?.naturalWidth || !image.naturalHeight) return offset;

    const fitScale = Math.min(image.clientWidth / image.naturalWidth, image.clientHeight / image.naturalHeight);
    const maxX = Math.max(0, (image.naturalWidth * fitScale * scale - stage.clientWidth) / 2);
    const maxY = Math.max(0, (image.naturalHeight * fitScale * scale - stage.clientHeight) / 2);
    return {
      x: Math.min(maxX, Math.max(-maxX, offset.x)),
      y: Math.min(maxY, Math.max(-maxY, offset.y)),
    };
  };

  const updatePhotoTransform = (scale: number, offset: PhotoOffset) => {
    const clampedScale = Math.min(4, Math.max(1, scale));
    const clampedOffset = clampPhotoOffset(offset, clampedScale);
    photoZoomRef.current = clampedScale;
    photoOffsetRef.current = clampedOffset;
    setPhotoZoom(clampedScale);
    setPhotoOffset(clampedOffset);
  };

  const openPhoto = (index: number) => {
    activePointers.current.clear();
    viewerGesture.current = null;
    lastPinchDistance.current = null;
    setPhotoTransitionDirection(0);
    setExpandedPhotoIndex(index);
    updatePhotoTransform(1, { x: 0, y: 0 });
  };

  const closePhoto = () => {
    setExpandedPhotoIndex(null);
    updatePhotoTransform(1, { x: 0, y: 0 });
    activePointers.current.clear();
    viewerGesture.current = null;
    lastPinchDistance.current = null;
  };

  const zoomPhoto = (factor: number, anchor?: ViewerPointer) => {
    const currentScale = photoZoomRef.current;
    const nextScale = Math.min(4, Math.max(1, currentScale * factor));
    let nextOffset = photoOffsetRef.current;
    const stage = photoStage.current;
    if (anchor && stage && nextScale !== currentScale) {
      const bounds = stage.getBoundingClientRect();
      const anchorX = anchor.x - (bounds.left + bounds.width / 2);
      const anchorY = anchor.y - (bounds.top + bounds.height / 2);
      const ratio = nextScale / currentScale;
      nextOffset = {
        x: anchorX + (nextOffset.x - anchorX) * ratio,
        y: anchorY + (nextOffset.y - anchorY) * ratio,
      };
    }
    updatePhotoTransform(nextScale, nextOffset);
  };

  const movePhoto = (direction: -1 | 1) => {
    if (photoZoomRef.current > 1) {
      updatePhotoTransform(1, { x: 0, y: 0 });
      return;
    }
    setPhotoTransitionDirection(direction);
    setExpandedPhotoIndex((current) => {
      if (current === null || photos.length < 2) return current;
      return (current + direction + photos.length) % photos.length;
    });
  };

  const handlePhotoWheel = (event: React.WheelEvent<HTMLDivElement>) => {
    event.preventDefault();
    zoomPhoto(event.deltaY < 0 ? 1.15 : 1 / 1.15, { x: event.clientX, y: event.clientY });
  };

  const handlePhotoDoubleClick = (event: React.MouseEvent<HTMLDivElement>) => {
    if (event.target instanceof Element && event.target.closest('ion-button, button')) return;
    if (photoZoomRef.current > 1) {
      updatePhotoTransform(1, { x: 0, y: 0 });
    } else {
      zoomPhoto(2, { x: event.clientX, y: event.clientY });
    }
  };

  const handlePhotoPointerDown = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === 'mouse' && event.button !== 0) return;
    if (event.target instanceof Element && event.target.closest('ion-button, button')) return;

    event.currentTarget.setPointerCapture(event.pointerId);
    activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    setIsPhotoPointerDown(true);
    if (activePointers.current.size === 1) {
      viewerGesture.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        lastX: event.clientX,
        lastY: event.clientY,
        mode: photoZoomRef.current > 1 ? 'pan' : 'swipe',
        resetOnTap: photoZoomRef.current > 1,
      };
    } else if (activePointers.current.size === 2) {
      viewerGesture.current = null;
      const [first, second] = Array.from(activePointers.current.values());
      lastPinchDistance.current = Math.hypot(first.x - second.x, first.y - second.y);
    }
  };

  const handlePhotoPointerMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!activePointers.current.has(event.pointerId)) return;
    activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });

    if (activePointers.current.size >= 2) {
      const [first, second] = Array.from(activePointers.current.values());
      const distance = Math.hypot(first.x - second.x, first.y - second.y);
      const previousDistance = lastPinchDistance.current;
      if (previousDistance && distance > 0) {
        zoomPhoto(distance / previousDistance, {
          x: (first.x + second.x) / 2,
          y: (first.y + second.y) / 2,
        });
      }
      lastPinchDistance.current = distance;
      return;
    }

    const gesture = viewerGesture.current;
    if (!gesture || gesture.pointerId !== event.pointerId) return;
    if (gesture.mode === 'pan') {
      updatePhotoTransform(photoZoomRef.current, {
        x: photoOffsetRef.current.x + event.clientX - gesture.lastX,
        y: photoOffsetRef.current.y + event.clientY - gesture.lastY,
      });
    }
    gesture.lastX = event.clientX;
    gesture.lastY = event.clientY;
  };

  const handlePhotoPointerEnd = (event: React.PointerEvent<HTMLDivElement>, cancelled = false) => {
    if (activePointers.current.has(event.pointerId)) {
      activePointers.current.set(event.pointerId, { x: event.clientX, y: event.clientY });
    }
    const gesture = viewerGesture.current;
    const endedPointer = activePointers.current.get(event.pointerId);
    if (gesture?.pointerId === event.pointerId && endedPointer) {
      const deltaX = endedPointer.x - gesture.startX;
      const deltaY = endedPointer.y - gesture.startY;
      if (
        !cancelled &&
        gesture.mode === 'swipe' &&
        Math.abs(deltaX) > 55 &&
        Math.abs(deltaX) > Math.abs(deltaY) * 1.25
      ) {
        movePhoto(deltaX < 0 ? 1 : -1);
      } else if (
        !cancelled &&
        gesture.mode === 'pan' &&
        gesture.resetOnTap &&
        Math.abs(deltaX) < 8 &&
        Math.abs(deltaY) < 8
      ) {
        updatePhotoTransform(1, { x: 0, y: 0 });
      }
    }

    activePointers.current.delete(event.pointerId);
    if (activePointers.current.size === 1) {
      const [pointerId, point] = Array.from(activePointers.current.entries())[0];
      viewerGesture.current = {
        pointerId,
        startX: point.x,
        startY: point.y,
        lastX: point.x,
        lastY: point.y,
        mode: photoZoomRef.current > 1 ? 'pan' : 'swipe',
        resetOnTap: false,
      };
      lastPinchDistance.current = null;
    } else if (activePointers.current.size === 0) {
      viewerGesture.current = null;
      lastPinchDistance.current = null;
      setIsPhotoPointerDown(false);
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
                    onClick={() => openPhoto(0)}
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
                className="bench-directions-button"
                color="primary"
                expand="block"
                href={directionsUrl.toString()}
                target="_blank"
                rel="noopener noreferrer"
              >
                <IonIcon slot="start" icon={navigateOutline} />
                {t('bench.directions')}
              </IonButton>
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
                {photos.map((photo, index) => (
                  <button
                    key={photo.id}
                    type="button"
                    className="bench-photo-button"
                    aria-label={t('common.openPhoto')}
                    onClick={() => openPhoto(index)}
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
      <IonModal isOpen={expandedPhoto !== null} className="photo-viewer-modal" onDidDismiss={closePhoto}>
        <IonContent className="photo-viewer-content">
          {expandedPhoto && (
            <div
              ref={photoStage}
              className="photo-viewer-stage"
              onWheel={handlePhotoWheel}
              onDoubleClick={handlePhotoDoubleClick}
              onPointerDown={handlePhotoPointerDown}
              onPointerMove={handlePhotoPointerMove}
              onPointerUp={handlePhotoPointerEnd}
              onPointerCancel={(event) => handlePhotoPointerEnd(event, true)}
            >
              <img
                src={photoUrl(expandedPhoto.imageUrl)}
                alt=""
                aria-hidden="true"
                className="photo-viewer-background"
              />
              <img
                key={expandedPhoto.id}
                ref={photoImage}
                src={photoUrl(expandedPhoto.imageUrl)}
                alt={t('bench.photoAlt', { name: bench?.name || t('map.defaultBenchName') })}
                className="photo-viewer-image"
                data-direction={
                  photoTransitionDirection === 1 ? 'next' : photoTransitionDirection === -1 ? 'previous' : undefined
                }
                draggable={false}
                style={{
                  transform: `translate3d(${photoOffset.x}px, ${photoOffset.y}px, 0) scale(${photoZoom})`,
                  transition: isPhotoPointerDown ? 'none' : undefined,
                }}
              />
              <IonButton className="photo-viewer-close" aria-label={t('common.close')} onClick={closePhoto}>
                <IonIcon slot="icon-only" icon={closeOutline} />
              </IonButton>
              {photos.length > 1 && (
                <>
                  <button
                    type="button"
                    className="photo-viewer-navigation photo-viewer-previous"
                    aria-label={t('common.previousPhoto')}
                    onClick={() => movePhoto(-1)}
                    onPointerDown={(event) => event.stopPropagation()}
                  />
                  <button
                    type="button"
                    className="photo-viewer-navigation photo-viewer-next"
                    aria-label={t('common.nextPhoto')}
                    onClick={() => movePhoto(1)}
                    onPointerDown={(event) => event.stopPropagation()}
                  />
                </>
              )}
              <div className="photo-viewer-zoom-controls">
                <IonButton
                  aria-label={t('common.zoomOut')}
                  disabled={photoZoom <= 1}
                  onClick={() => zoomPhoto(1 / 1.5)}
                >
                  <IonIcon slot="icon-only" icon={removeOutline} />
                </IonButton>
                <IonButton aria-label={t('common.zoomIn')} disabled={photoZoom >= 4} onClick={() => zoomPhoto(1.5)}>
                  <IonIcon slot="icon-only" icon={addOutline} />
                </IonButton>
              </div>
              <div className="photo-viewer-details">
                <strong>{expandedPhoto.uploadedBy.name}</strong>
                {expandedPhoto.comment?.trim() && <p>{expandedPhoto.comment}</p>}
              </div>
            </div>
          )}
        </IonContent>
      </IonModal>
    </>
  );
};

export default BenchDetailsModal;
