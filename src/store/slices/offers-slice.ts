import { createSlice } from '@reduxjs/toolkit';
import type { Offer } from '../../mocks/offers';
import { fillOffers } from '../action';
import { fetchOffers, fetchOfferAction, fetchNearbyOffersAction } from '../api-actions';
import type { OfferFull } from '../api-actions';

type OffersState = {
  offers: Offer[];
  offer: OfferFull | null;
  nearbyOffers: Offer[];
  isLoading: boolean;
};

const initialState: OffersState = {
  offers: [],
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
      });
  },
});

export default offersSlice.reducer;
