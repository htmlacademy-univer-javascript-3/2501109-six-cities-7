import { createSlice } from '@reduxjs/toolkit';
import type { City } from '../../mocks/offers';
import { DEFAULT_CITY } from '../../const';
import { changeCity } from '../action';

type CityState = {
  city: City;
};

const initialState: CityState = {
  city: DEFAULT_CITY,
};

export const citySlice = createSlice({
  name: 'city',
  initialState,
  reducers: {},
  extraReducers: (builder) => {
    builder.addCase(changeCity, (state, action) => {
      state.city = action.payload;
    });
  },
});

export default citySlice.reducer;
