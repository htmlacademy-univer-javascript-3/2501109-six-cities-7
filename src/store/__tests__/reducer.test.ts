import { reducer } from '../reducer';
import { AuthorizationStatus, DEFAULT_CITY } from '../../const';
import { changeCity, fillOffers, requireAuthorization } from '../action';
import { fetchOffers, fetchOfferAction, fetchNearbyOffersAction, fetchCommentsAction, sendCommentAction, toggleFavoriteAction, fetchFavoriteOffersAction } from '../api-actions';
import type { Offer } from '../../mocks/offers';
import type { OfferFull, Comment } from '../api-actions';
import type { RootState } from '../index';

const mockCity = {
  name: 'Paris',
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
};

const mockOffer: Offer = {
  id: '1',
  title: 'Test offer',
  type: 'apartment',
  price: 100,
  city: mockCity,
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
  isFavorite: false,
  isPremium: false,
  rating: 4,
  previewImage: 'test.jpg',
  images: ['test.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi'],
  host: { name: 'Host', avatarUrl: '', isPro: false },
  description: 'Test description',
};

const mockComment: Comment = {
  id: 'c1',
  date: '2024-01-01',
  user: { name: 'Test', avatarUrl: 'test.jpg', isPro: false },
  comment: 'Great place!',
  rating: 5,
};

const mockFullOffer: OfferFull = {
  id: '1',
  title: 'Test offer',
  type: 'apartment',
  price: 100,
  city: mockCity,
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
  isFavorite: false,
  isPremium: false,
  rating: 4,
  previewImage: 'test.jpg',
  images: ['test.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi'],
  host: { name: 'Host', avatarUrl: '', isPro: false },
  description: 'Test description',
};

const createInitialState = (): RootState => ({
  city: { city: DEFAULT_CITY },
  offers: {
    offers: [],
    favoriteOffers: [],
    offer: null,
    nearbyOffers: [],
    isLoading: false,
  },
  authorizationStatus: { authorizationStatus: AuthorizationStatus.Unknown },
  comments: { comments: [] },
});

describe('Reducer', () => {
  describe('city slice', () => {
    it('should return initial state with unknown action', () => {
      const state = createInitialState();
      const unknownAction = { type: 'UNKNOWN' };

      const result = reducer(state, unknownAction);

      expect(result.city).toEqual(state.city);
    });

    it('should change city', () => {
      const state = createInitialState();
      const newCity = {
        name: 'Amsterdam',
        location: { latitude: 52.374, longitude: 4.88969, zoom: 13 },
      };

      const result = reducer(state, changeCity(newCity));

      expect(result.city.city).toEqual(newCity);
    });
  });

  describe('offers slice', () => {
    it('should fill offers', () => {
      const state = createInitialState();

      const result = reducer(state, fillOffers([mockOffer]));

      expect(result.offers.offers).toEqual([mockOffer]);
    });

    it('should set isLoading to true on fetchOffers.pending', () => {
      const state = createInitialState();

      const result = reducer(state, fetchOffers.pending('reqId', undefined));

      expect(result.offers.isLoading).toBe(true);
    });

    it('should set isLoading to false and fill offers on fetchOffers.fulfilled', () => {
      const state = createInitialState();
      state.offers.isLoading = true;

      const result = reducer(state, fetchOffers.fulfilled([mockOffer], 'reqId', undefined));

      expect(result.offers.offers).toEqual([mockOffer]);
      expect(result.offers.isLoading).toBe(false);
    });

    it('should set isLoading to false on fetchOffers.rejected', () => {
      const state = createInitialState();
      state.offers.isLoading = true;

      const result = reducer(state, fetchOffers.rejected(null, 'reqId', undefined));

      expect(result.offers.isLoading).toBe(false);
    });

    it('should set offer on fetchOfferAction.fulfilled', () => {
      const state = createInitialState();
      state.offers.isLoading = true;

      const result = reducer(
        state,
        fetchOfferAction.fulfilled(mockFullOffer, 'reqId', '1')
      );

      expect(result.offers.offer).toEqual(mockFullOffer);
      expect(result.offers.isLoading).toBe(false);
    });

    it('should set offer to null on fetchOfferAction.rejected', () => {
      const state = createInitialState();
      state.offers.offer = mockFullOffer;
      state.offers.isLoading = true;

      const result = reducer(state, fetchOfferAction.rejected(null, 'reqId', '1'));

      expect(result.offers.offer).toBeNull();
      expect(result.offers.isLoading).toBe(false);
    });

    it('should set nearbyOffers on fetchNearbyOffersAction.fulfilled', () => {
      const state = createInitialState();

      const result = reducer(
        state,
        fetchNearbyOffersAction.fulfilled([mockOffer], 'reqId', '1')
      );

      expect(result.offers.nearbyOffers).toEqual([mockOffer]);
    });

    it('should add comment on sendCommentAction.fulfilled', () => {
      const state = createInitialState();

      const result = reducer(
        state,
        sendCommentAction.fulfilled(mockComment, 'reqId', {
          rating: 5,
          comment: 'Great',
          offerId: '1',
        })
      );

      expect(result.comments.comments).toEqual([mockComment]);
    });

    it('should set comments on fetchCommentsAction.fulfilled', () => {
      const state = createInitialState();

      const result = reducer(
        state,
        fetchCommentsAction.fulfilled([mockComment], 'reqId', '1')
      );

      expect(result.comments.comments).toEqual([mockComment]);
    });

    it('should set favoriteOffers on fetchFavoriteOffersAction.fulfilled', () => {
      const state = createInitialState();

      const result = reducer(
        state,
        fetchFavoriteOffersAction.fulfilled([mockOffer], 'reqId', undefined)
      );

      expect(result.offers.favoriteOffers).toEqual([mockOffer]);
    });

    it('should add to favoriteOffers when isFavorite is true', () => {
      const state = createInitialState();
      state.offers.offers = [mockOffer];

      const favoriteOffer: OfferFull = { ...mockFullOffer, isFavorite: true };

      const result = reducer(
        state,
        toggleFavoriteAction.fulfilled(favoriteOffer, 'reqId', {
          offerId: '1',
          status: 1,
        })
      );

      expect(result.offers.favoriteOffers).toHaveLength(1);
      expect(result.offers.favoriteOffers[0].isFavorite).toBe(true);
    });

    it('should remove from favoriteOffers when isFavorite is false', () => {
      const favoriteOffer: OfferFull = { ...mockFullOffer, isFavorite: true };
      const state = createInitialState();
      state.offers.offers = [mockOffer];
      state.offers.favoriteOffers = [favoriteOffer];

      const result = reducer(
        state,
        toggleFavoriteAction.fulfilled(mockFullOffer, 'reqId', {
          offerId: '1',
          status: 0,
        })
      );

      expect(result.offers.favoriteOffers).toHaveLength(0);
    });
  });

  describe('auth slice', () => {
    it('should set authorizationStatus on requireAuthorization', () => {
      const state = createInitialState();

      const result = reducer(
        state,
        requireAuthorization(AuthorizationStatus.Auth)
      );

      expect(result.authorizationStatus.authorizationStatus).toBe(
        AuthorizationStatus.Auth
      );
    });
  });
});
