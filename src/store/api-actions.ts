import { createAsyncThunk } from '@reduxjs/toolkit';
import { AxiosInstance } from 'axios';
import { ApiRoute, AuthorizationStatus } from '../const';
import { requireAuthorization } from './action';
import { saveToken, dropToken } from '../services/token';
import type { Offer } from '../mocks/offers';
import { AppRoute } from '../const';

export type AuthData = {
  email: string;
  password: string;
};

export type UserData = {
  id: number;
  email: string;
  token: string;
  name: string;
  avatarUrl: string;
  isPro: boolean;
};

export type Comment = {
  id: string;
  date: string;
  user: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
  comment: string;
  rating: number;
};

export type CommentForm = {
  rating: number;
  comment: string;
};

export type OfferFull = {
  id: string;
  title: string;
  type: string;
  price: number;
  city: {
    name: string;
    location: {
      latitude: number;
      longitude: number;
      zoom: number;
    };
  };
  location: {
    latitude: number;
    longitude: number;
    zoom: number;
  };
  isFavorite: boolean;
  isPremium: boolean;
  rating: number;
  previewImage: string;
  description: string;
  bedrooms: number;
  goods: string[];
  host: {
    name: string;
    avatarUrl: string;
    isPro: boolean;
  };
  images: string[];
  maxAdults: number;
};

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: AxiosInstance }>(
  'offers/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>(ApiRoute.Offers);
    return data;
  },
);

export const checkAuthAction = createAsyncThunk<void, undefined, { extra: AxiosInstance }>(
  'user/checkAuth',
  async (_arg, { dispatch, extra: api }) => {
    try {
      const { data } = await api.get<UserData>(ApiRoute.Login);
      saveToken(data.token);
      dispatch(requireAuthorization(AuthorizationStatus.Auth));
    } catch {
      dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
      throw new Error('Unauthorized');
    }
  },
);

export const loginAction = createAsyncThunk<void, AuthData, { extra: AxiosInstance }>(
  'user/login',
  async ({ email, password }, { dispatch, extra: api }) => {
    const { data } = await api.post<UserData>(ApiRoute.Login, { email, password });
    saveToken(data.token);
    dispatch(requireAuthorization(AuthorizationStatus.Auth));
  },
);

export const logoutAction = createAsyncThunk<void, undefined, { extra: AxiosInstance }>(
  'user/logout',
  async (_arg, { dispatch, extra: api }) => {
    await api.delete(ApiRoute.Logout);
    dropToken();
    dispatch(requireAuthorization(AuthorizationStatus.NoAuth));
  },
);

export const fetchOfferAction = createAsyncThunk<OfferFull, string, { extra: AxiosInstance }>(
  'offer/fetch',
  async (offerId, { extra: api }) => {
    try {
      const { data } = await api.get<OfferFull>(`${ApiRoute.Offers}/${offerId}`);
      return data;
    } catch (error) {
      if (error instanceof Error && 'response' in error) {
        const axiosError = error as { response?: { status?: number } };
        if (axiosError.response?.status === 404) {
          window.location.href = AppRoute.NotFound;
        }
      }
      throw error;
    }
  },
);

export const fetchNearbyOffersAction = createAsyncThunk<Offer[], string, { extra: AxiosInstance }>(
  'offer/fetchNearby',
  async (offerId, { extra: api }) => {
    const { data } = await api.get<Offer[]>(`${ApiRoute.Offers}/${offerId}/nearby`);
    return data;
  },
);

export const fetchCommentsAction = createAsyncThunk<Comment[], string, { extra: AxiosInstance }>(
  'offer/fetchComments',
  async (offerId, { extra: api }) => {
    const { data } = await api.get<Comment[]>(`${ApiRoute.Comments}/${offerId}`);
    return data;
  },
);

export const sendCommentAction = createAsyncThunk<Comment, CommentForm & { offerId: string }, { extra: AxiosInstance }>(
  'offer/sendComment',
  async ({ rating, comment, offerId }, { extra: api }) => {
    const { data } = await api.post<Comment>(`${ApiRoute.Comments}/${offerId}`, { rating, comment });
    return data;
  },
);

export const toggleFavoriteAction = createAsyncThunk<
  OfferFull,
  { offerId: string; status: number },
  { extra: AxiosInstance }
>(
  'favorite/toggle',
  async ({ offerId, status }, { extra: api }) => {
    const { data } = await api.post<OfferFull>(
      `${ApiRoute.Favorite}/${offerId}/${status}`
    );
    return data;
  },
);

export const fetchFavoriteOffersAction = createAsyncThunk<
  Offer[],
  undefined,
  { extra: AxiosInstance }
>(
  'favorite/fetch',
  async (_arg, { extra: api }) => {
    const { data } = await api.get<Offer[]>(ApiRoute.Favorite);
    return data;
  },
);
