import { createSlice } from '@reduxjs/toolkit';
import type { Offer } from '../../mocks/offers';
import type { OfferFull } from '../api-actions';
import { fillOffers } from '../action';
import { fetchOffers, fetchOfferAction, fetchNearbyOffersAction, toggleFavoriteAction, fetchFavoriteOffersAction } from '../api-actions';

type OffersState = {
  offers: Offer[];
  favoriteOffers: Offer[];
  offer: OfferFull | null;
  nearbyOffers: Offer[];
  isLoading: boolean;
};

const initialState: OffersState = {
  offers: [],
  favoriteOffers: [],
  offer: null,
  nearbyOffers: [],
  isLoading: false,
};

export const offersSlice = createSlice({
  name: 'offers',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder
      .addCase(fillOffers, (state, action) => {
        state.offers = action.payload;
      })
      .addCase(fetchOffers.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchOffers.fulfilled, (state, action) => {
        state.offers = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchOffers.rejected, (state) => {
        state.isLoading = false;
      })
      .addCase(fetchOfferAction.pending, (state) => {
        state.isLoading = true;
      })
      .addCase(fetchOfferAction.fulfilled, (state, action) => {
        state.offer = action.payload;
        state.isLoading = false;
      })
      .addCase(fetchOfferAction.rejected, (state) => {
        state.offer = null;
        state.isLoading = false;
      })
      .addCase(fetchNearbyOffersAction.fulfilled, (state, action) => {
        state.nearbyOffers = action.payload;
      })
      .addCase(toggleFavoriteAction.fulfilled, (state, action) => {
        const updated = action.payload;

        const index = state.offers.findIndex((o) => o.id === updated.id);
        if (index !== -1) {
          state.offers[index] = updated;
        }

        if (state.offer?.id === updated.id) {
          state.offer = updated;
        }

        if (updated.isFavorite) {
          const exists = state.favoriteOffers.find((o) => o.id === updated.id);
          if (!exists) {
            state.favoriteOffers.push(updated);
          }
        } else {
          state.favoriteOffers = state.favoriteOffers.filter(
            (o) => o.id !== updated.id
          );
        }
      })
      .addCase(fetchFavoriteOffersAction.fulfilled, (state, action) => {
        state.favoriteOffers = action.payload;
      });
  },
});

export default offersSlice.reducer;
