import { createSelector } from '@reduxjs/toolkit';
import type { RootState } from './index';
import type { Comment } from './api-actions';
import type { OfferFull } from './api-actions';
import { AuthorizationStatus } from '../const';
import type { Offer, City } from '../types';

export const selectCity = (state: RootState): City => state.city.city;
export const selectOffers = (state: RootState): Offer[] => state.offers.offers;
export const selectFavoriteOffers = (state: RootState): Offer[] =>
  state.offers.favoriteOffers;
export const selectIsLoading = (state: RootState): boolean =>
  state.offers.isLoading;
export const selectOffer = (state: RootState): OfferFull | null =>
  state.offers.offer;
export const selectNearbyOffers = (state: RootState): Offer[] =>
  state.offers.nearbyOffers;
export const selectAuthorizationStatus = (
  state: RootState
): AuthorizationStatus => state.authorizationStatus.authorizationStatus;
export const selectComments = (state: RootState): Comment[] =>
  state.comments.comments;

export const selectCityOffers = createSelector(
  [selectOffers, selectCity],
  (offers: Offer[], city: City) =>
    offers.filter((offer: Offer) => offer.city.name === city.name)
);

export const selectSortedComments = createSelector(
  [selectComments],
  (comments: Comment[]) =>
    [...comments]
      .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
      .slice(0, 10)
);
