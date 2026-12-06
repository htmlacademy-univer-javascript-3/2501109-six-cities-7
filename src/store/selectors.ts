import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';

export const selectCity = (state: RootState) => state.city.city;
export const selectOffers = (state: RootState) => state.offers.offers;
export const selectFavoriteOffers = (state: RootState) => state.offers.favoriteOffers;
export const selectIsLoading = (state: RootState) => state.offers.isLoading;
export const selectOffer = (state: RootState) => state.offers.offer;
export const selectNearbyOffers = (state: RootState) => state.offers.nearbyOffers;
export const selectAuthorizationStatus = (state: RootState) =>
  state.authorizationStatus.authorizationStatus;
export const selectComments = (state: RootState) => state.comments.comments;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers, city) => offers.filter((offer) => offer.city.name === city.name)
);

export const selectSortedComments = createSelector(
  [selectComments],
  (comments) =>
    [...comments]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)
);
