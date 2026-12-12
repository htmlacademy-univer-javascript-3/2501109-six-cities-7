import { configureStore } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';
import { vi, describe, it, expect } from 'vitest';
import { fetchOffers, fetchOfferAction, fetchNearbyOffersAction, fetchCommentsAction, sendCommentAction, fetchFavoriteOffersAction, toggleFavoriteAction, loginAction, logoutAction, checkAuthAction } from '../api-actions';
import { reducer } from '../reducer';
import { AuthorizationStatus, ApiRoute } from '../../const';
import type { Offer } from '../../mocks/offers';
import type { OfferFull, Comment, UserData } from '../api-actions';

const mockCity = {
  name: 'Paris',
  location: { latitude: 0, longitude: 0, zoom: 1 },
};

const mockOffer: Offer = {
  id: '1',
  title: 'Test',
  type: 'apartment',
  price: 100,
  city: mockCity,
  location: { latitude: 0, longitude: 0, zoom: 1 },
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
  user: { name: 'Test', avatarUrl: '', isPro: false },
  comment: 'Great',
  rating: 5,
};

const mockUserData: UserData = {
  id: 1,
  email: 'test@test.com',
  token: 'token123',
  name: 'Test',
  avatarUrl: '',
  isPro: false,
};

const mockFullOffer: OfferFull = {
  id: '1',
  title: 'Test',
  type: 'apartment',
  price: 100,
  city: mockCity,
  location: { latitude: 0, longitude: 0, zoom: 1 },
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

const createTestStore = (api: Partial<AxiosInstance>) =>
  configureStore({
    reducer,
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: api as AxiosInstance } }),
  });

describe('Async actions', () => {
  describe('fetchOffers', () => {
    it('should dispatch pending and fulfilled on success', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: [mockOffer] }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchOffers());

      expect(store.getState().offers.offers).toEqual([mockOffer]);
      expect(mockAxios.get).toHaveBeenCalledWith(ApiRoute.Offers);
    });

    it('should dispatch rejected on failure', async () => {
      const mockAxios = {
        get: vi.fn().mockRejectedValue(new Error('Network error')),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchOffers());

      expect(store.getState().offers.isLoading).toBe(false);
    });
  });

  describe('fetchOfferAction', () => {
    it('should fetch single offer by id', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: mockFullOffer }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchOfferAction('1'));

      expect(store.getState().offers.offer).toEqual(mockFullOffer);
      expect(mockAxios.get).toHaveBeenCalledWith(`${ApiRoute.Offers}/1`);
    });
  });

  describe('fetchNearbyOffersAction', () => {
    it('should fetch nearby offers', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: [mockOffer] }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchNearbyOffersAction('1'));

      expect(store.getState().offers.nearbyOffers).toEqual([mockOffer]);
      expect(mockAxios.get).toHaveBeenCalledWith(
        `${ApiRoute.Offers}/1/nearby`
      );
    });
  });

  describe('fetchCommentsAction', () => {
    it('should fetch comments for offer', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: [mockComment] }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchCommentsAction('1'));

      expect(store.getState().comments.comments).toEqual([mockComment]);
      expect(mockAxios.get).toHaveBeenCalledWith(`${ApiRoute.Comments}/1`);
    });
  });

  describe('sendCommentAction', () => {
    it('should send comment', async () => {
      const mockAxios = {
        post: vi.fn().mockResolvedValue({ data: mockComment }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(
        sendCommentAction({ rating: 5, comment: 'Great', offerId: '1' })
      );

      expect(mockAxios.post).toHaveBeenCalledWith(`${ApiRoute.Comments}/1`, {
        rating: 5,
        comment: 'Great',
      });
    });
  });

  describe('fetchFavoriteOffersAction', () => {
    it('should fetch favorite offers', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: [mockOffer] }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(fetchFavoriteOffersAction());

      expect(store.getState().offers.favoriteOffers).toEqual([mockOffer]);
      expect(mockAxios.get).toHaveBeenCalledWith(ApiRoute.Favorite);
    });
  });

  describe('toggleFavoriteAction', () => {
    it('should toggle favorite status', async () => {
      const favoriteOffer: OfferFull = { ...mockFullOffer, isFavorite: true };
      const mockAxios = {
        post: vi.fn().mockResolvedValue({ data: favoriteOffer }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(
        toggleFavoriteAction({ offerId: '1', status: 1 })
      );

      expect(mockAxios.post).toHaveBeenCalledWith(
        `${ApiRoute.Favorite}/1/1`
      );
    });
  });

  describe('loginAction', () => {
    it('should login user', async () => {
      const mockAxios = {
        post: vi.fn().mockResolvedValue({ data: mockUserData }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(
        loginAction({ email: 'test@test.com', password: '123' })
      );

      expect(mockAxios.post).toHaveBeenCalledWith(ApiRoute.Login, {
        email: 'test@test.com',
        password: '123',
      });
    });
  });

  describe('logoutAction', () => {
    it('should logout user', async () => {
      const mockAxios = {
        delete: vi.fn().mockResolvedValue({}),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(logoutAction());

      expect(mockAxios.delete).toHaveBeenCalledWith(ApiRoute.Logout);
    });
  });

  describe('checkAuthAction', () => {
    it('should dispatch fulfilled on success', async () => {
      const mockAxios = {
        get: vi.fn().mockResolvedValue({ data: mockUserData }),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(checkAuthAction());

      expect(
        store.getState().authorizationStatus.authorizationStatus
      ).toBe(AuthorizationStatus.Auth);
    });

    it('should dispatch rejected on failure', async () => {
      const mockAxios = {
        get: vi.fn().mockRejectedValue(new Error('Unauthorized')),
      } as unknown as AxiosInstance;
      const store = createTestStore(mockAxios);

      await store.dispatch(checkAuthAction());

      expect(
        store.getState().authorizationStatus.authorizationStatus
      ).toBe(AuthorizationStatus.NoAuth);
    });
  });
});
