import { createAsyncThunk } from '@reduxjs/toolkit';
import type { AxiosInstance } from 'axios';
import type { Offer } from '../mocks/offers';
import { ApiRoute } from '../const';

export const fetchOffers = createAsyncThunk<Offer[], undefined, { extra: AxiosInstance }>(
  'offers/fetch',
  async (_arg, { extra }) => {
    const response = await extra.get<Offer[]>(ApiRoute.Offers);
    return response.data;
  }
);
