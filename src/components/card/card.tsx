import { Link, useNavigate } from 'react-router-dom';
import { memo } from 'react';
import { useAppDispatch, useAppSelector } from '../../hooks/hooks';
import { toggleFavoriteAction } from '../../store/api-actions';
import { selectAuthorizationStatus } from '../../store/selectors';
import type { Offer } from '../../types';
import { AppRoute, AuthorizationStatus, RATING_STAR_WIDTH_PERCENT } from '../../const';

type CardProps = {
  offer: Offer;
  variant?: 'cities' | 'near-places' | 'favorites';
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

const Card = memo((props: CardProps): JSX.Element => {
  const {
    offer,
    variant = 'cities',
    onMouseEnter,
    onMouseLeave,
  } = props;

  const dispatch = useAppDispatch();
  const navigate = useNavigate();
  const authorizationStatus = useAppSelector(selectAuthorizationStatus);

  const isPremium = offer.isPremium;
  const isFavorite = offer.isFavorite;

  const cardClass = {
    cities: 'cities__card',
    'near-places': 'near-places__card',
    favorites: 'favorites__card',
  }[variant];

  const imageWrapperClass = {
    cities: 'cities__image-wrapper',
    'near-places': 'near-places__image-wrapper',
    favorites: 'favorites__image-wrapper',
  }[variant];

  const imageSize = {
    cities: { width: 260, height: 200 },
    'near-places': { width: 150, height: 110 },
    favorites: { width: 150, height: 110 },
  }[variant];

  const infoClass = {
    cities: 'cities__card-info',
    'near-places': 'near-places__card-info',
    favorites: 'favorites__card-info',
  }[variant];

  const handleFavoriteClick = () => {
    if (authorizationStatus !== AuthorizationStatus.Auth) {
      navigate(AppRoute.Login);
      return;
    }
    dispatch(
      toggleFavoriteAction({
        offerId: offer.id,
        status: isFavorite ? 0 : 1,
      })
    );
  };

  return (
    <article
      className={`${cardClass} place-card`}
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
    >
      {isPremium && (
        <div className="place-card__mark">
          <span>Premium</span>
        </div>
      )}
      <div className={`${imageWrapperClass} place-card__image-wrapper`}>
        <Link to={`${AppRoute.Offer.replace(':id', offer.id)}`}>
          <img
            className="place-card__image"
            src={offer.previewImage}
            width={imageSize.width}
            height={imageSize.height}
            alt={offer.title}
          />
        </Link>
      </div>
      <div className={`${infoClass} place-card__info`}>
        <div className="place-card__price-wrapper">
          <div className="place-card__price">
            <b className="place-card__price-value">&euro;{offer.price}</b>
            <span className="place-card__price-text">&nbsp;/ night</span>
          </div>
          <button
            className={`place-card__bookmark-button button${
              isFavorite ? ' place-card__bookmark-button--active' : ''
            }`}
            type="button"
            onClick={handleFavoriteClick}
          >
            <svg className="place-card__bookmark-icon" width="18" height="19">
              <use xlinkHref="#icon-bookmark"></use>
            </svg>
            <span className="visually-hidden">To bookmarks</span>
          </button>
        </div>
        <div className="place-card__rating rating">
          <div className="place-card__stars rating__stars">
            <span
              style={{
                width: `${Math.round(offer.rating) * RATING_STAR_WIDTH_PERCENT}%`,
              }}
            >
            </span>
            <span className="visually-hidden">Rating</span>
          </div>
        </div>
        <h2 className="place-card__name">
          <Link to={`${AppRoute.Offer.replace(':id', offer.id)}`}>
            {offer.title}
          </Link>
        </h2>
        <p className="place-card__type">{offer.type}</p>
      </div>
    </article>
  );
});

Card.displayName = 'Card';

export default Card;
