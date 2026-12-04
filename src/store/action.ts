import { createAction } from '@reduxjs/toolkit';
import type { City, Offer } from '../mocks/offers';
import { AuthorizationStatus } from '../const';

export const changeCity = createAction<City>('city/change');
export const fillOffers = createAction<Offer[]>('offers/fill');
export const requireAuthorization = createAction<AuthorizationStatus>('user/requireAuthorization');
