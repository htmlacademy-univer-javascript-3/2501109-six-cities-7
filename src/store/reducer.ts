import { createReducer } from '@reduxjs/toolkit';
import type { City, Offer } from '../mocks/offers';
import { changeCity, fillOffers, requireAuthorization } from './action';
import {fetchOffers, fetchOfferAction, fetchNearbyOffersAction, fetchCommentsAction, sendCommentAction} from './api-actions';
import type { OfferFull, Comment } from './api-actions';
import { DEFAULT_CITY, AuthorizationStatus } from '../const';

type State = {
  city: City;
  offers: Offer[];
  isLoading: boolean;
  authorizationStatus: AuthorizationStatus;
  offer: OfferFull | null;
  nearbyOffers: Offer[];
  comments: Comment[];
};

const initialState: State = {
  city: DEFAULT_CITY,
  offers: [],
  isLoading: false,
  authorizationStatus: AuthorizationStatus.Unknown,
  offer: null,
  nearbyOffers: [],
  comments: [],
};

export const reducer = createReducer(initialState, (builder) => {
  builder
    .addCase(changeCity, (state, action) => {
      state.city = action.payload;
    })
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
    .addCase(requireAuthorization, (state, action) => {
      state.authorizationStatus = action.payload;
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
    .addCase(fetchCommentsAction.fulfilled, (state, action) => {
      state.comments = action.payload;
    })
    .addCase(sendCommentAction.fulfilled, (state, action) => {
      state.comments.push(action.payload);
    });
});
