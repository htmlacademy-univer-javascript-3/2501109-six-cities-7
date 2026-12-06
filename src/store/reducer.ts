import { combineReducers } from '@reduxjs/toolkit';
import cityReducer from './slices/city-slice';
import offersReducer from './slices/offers-slice';
import authReducer from './slices/auth-slice';
import commentsReducer from './slices/comments-slice';

export const reducer = combineReducers({
  city: cityReducer,
  offers: offersReducer,
  authorizationStatus: authReducer,
  comments: commentsReducer,
});
