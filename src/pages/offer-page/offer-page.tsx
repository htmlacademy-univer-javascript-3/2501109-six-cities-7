import { useEffect } from 'react';
import { useParams, Navigate, useNavigate } from 'react-router-dom';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { fetchOfferAction, fetchNearbyOffersAction, fetchCommentsAction, toggleFavoriteAction } from '../../store/api-actions';
import { selectOffer, selectNearbyOffers, selectSortedComments, selectAuthorizationStatus, selectIsLoading } from '../../store/selectors';
import { AppRoute, AuthorizationStatus, MAX_GALLERY_IMAGES, MAX_NEARBY_OFFERS, RATING_STAR_WIDTH_PERCENT } from '../../const';
import Spinner from '../../components/spinner/spinner';
import CommentForm from '../../components/comment-form/comment-form';
import ReviewsList from '../../components/reviews-list/reviews-list';
import NearPlacesList from '../../components/near-places-list/near-places-list';
import Map from '../../components/map/map';

function OfferPage(): JSX.Element {
  const { id } = useParams<{ id: string }>();
  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const offer = useAppSelector(selectOffer);
  const nearbyOffers = useAppSelector(selectNearbyOffers);
  const comments = useAppSelector(selectSortedComments);
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);
  const isLoading = useAppSelector(selectIsLoading);

  useEffect(() => {
    let isMounted = true;

    if (id && isMounted) {
      dispatch(fetchOfferAction(id));
      dispatch(fetchNearbyOffersAction(id));
      dispatch(fetchCommentsAction(id));
    }

    return () => {
      isMounted = false;
    };
  }, [id, dispatch]);

  if (!id) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  if (isLoading) {
    return <Spinner />;
  }

  if (!offer) {
    return <Navigate to={AppRoute.NotFound} replace />;
  }

  const galleryImages = offer.images.slice(0, MAX_GALLERY_IMAGES);
  const nearbyWithActive = nearbyOffers.slice(0, MAX_NEARBY_OFFERS);
  const bedroomsLabel = offer.bedrooms === 1 ? 'Bedroom' : 'Bedrooms';
  const adultsLabel = offer.maxAdults === 1 ? 'adult' : 'adults';

  const handleBookmarkClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }
    dispatch(
      toggleFavoriteAction({
        offerId: offer.id,
        status: offer.isFavorite ? 0 : 1,
      })
    );
  };

  return (
    <div className="page">
      <main className="page__main page__main--offer">
        <section className="offer">
          <div className="offer__gallery-container container">
            <div className="offer__gallery">
              {galleryImages.map((image) => (
                <div className="offer__image-wrapper" key={image}>
                  <img className="offer__image" src={image} alt="Фото студии" />
                </div>
              ))}
            </div>
          </div>
          <div className="offer__container container">
            <div className="offer__wrapper">
              {offer.isPremium && (
                <div className="offer__mark">
                  <span>Premium</span>
                </div>
              )}
              <div className="offer__name-wrapper">
                <h1 className="offer__name">{offer.title}</h1>
                <button
                  className="offer__bookmark-button button"
                  type="button"
                  onClick={handleBookmarkClick}
                >
                  <svg className="offer__bookmark-icon" width="31" height="33">
                    <use xlinkHref="#icon-bookmark"></use>
                  </svg>
                  <span className="visually-hidden">To bookmarks</span>
                </button>
              </div>
              <div className="offer__rating rating">
                <div className="offer__stars rating__stars">
                  <span
                    style={{
                      width: `${Math.round(offer.rating) * RATING_STAR_WIDTH_PERCENT}%`,
                    }}
                  >
                  </span>
                  <span className="visually-hidden">Rating</span>
                </div>
                <span className="offer__rating-value rating__value">
                  {offer.rating}
                </span>
              </div>
              <ul className="offer__features">
                <li className="offer__feature offer__feature--entire">
                  {offer.type}
                </li>
                <li className="offer__feature offer__feature--bedrooms">
                  {offer.bedrooms} {bedroomsLabel}
                </li>
                <li className="offer__feature offer__feature--adults">
                  Max {offer.maxAdults} {adultsLabel}
                </li>
              </ul>
              <div className="offer__price">
                <b className="offer__price-value">&euro;{offer.price}</b>
                <span className="offer__price-text">&nbsp;night</span>
              </div>
              <div className="offer__inside">
                <h2 className="offer__inside-title">What&apos;s inside</h2>
                <ul className="offer__inside-list">
                  {offer.goods.map((good) => (
                    <li className="offer__inside-item" key={good}>
                      {good}
                    </li>
                  ))}
                </ul>
              </div>
              <div className="offer__host">
                <h2 className="offer__host-title">Meet the host</h2>
                <div className="offer__host-user user">
                  <div className="offer__avatar-wrapper offer__avatar-wrapper--pro user__avatar-wrapper">
                    <img
                      className="offer__avatar user__avatar"
                      src={offer.host.avatarUrl}
                      width="74"
                      height="74"
                      alt="Host avatar"
                    />
                  </div>
                  <span className="offer__user-name">{offer.host.name}</span>
                  {offer.host.isPro && (
                    <span className="offer__user-status">Pro</span>
                  )}
                </div>
                <div className="offer__description">
                  <p className="offer__text">{offer.description}</p>
                </div>
              </div>
              <section className="offer__reviews reviews">
                <h2 className="reviews__title">
                  Reviews &middot;{' '}
                  <span className="reviews__amount">{comments.length}</span>
                </h2>
                <ReviewsList reviews={comments} />
                {authorizationStatus === AuthorizationStatus.Auth && (
                  <CommentForm offerId={id} />
                )}
              </section>
            </div>
          </div>
          <section className="offer__map map">
            <Map
              offers={[offer, ...nearbyWithActive]}
              city={offer.city}
              activeOfferId={offer.id}
            />
          </section>
        </section>
        <div className="container">
          <section className="near-places places">
            <h2 className="near-places__title">
              Other places in the neighbourhood
            </h2>
            <NearPlacesList offers={nearbyWithActive} />
          </section>
        </div>
      </main>
    </div>
  );
}

export default OfferPage;
