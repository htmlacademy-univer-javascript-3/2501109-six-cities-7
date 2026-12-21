import { renderHook } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect } from 'vitest';
import { useAppDispatch, useAppSelector } from '../hooks';
import { reducer } from '../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY } from '../../const';
import { changeCity } from '../../store/action';

const createStore = (preloadedState?: Partial<ReturnType<typeof reducer>>) =>
  configureStore({
    reducer,
    preloadedState: {
      city: { city: DEFAULT_CITY },
      offers: {
        offers: [],
        favoriteOffers: [],
        offer: null,
        nearbyOffers: [],
        isLoading: false,
      },
      authorizationStatus: { authorizationStatus: AuthorizationStatus.Unknown },
      comments: { comments: [] },
      ...preloadedState,
    },
  });

const wrapper = ({ children }: { children: React.ReactNode }) => {
  const store = createStore();
  return <Provider store={store}>{children}</Provider>;
};

describe('useAppDispatch', () => {
  it('should return a dispatch function', () => {
    const { result } = renderHook(() => useAppDispatch(), { wrapper });

    expect(typeof result.current).toBe('function');
  });

  it('should dispatch an action', () => {
    const store = createStore();

    const { result } = renderHook(() => useAppDispatch(), {
      wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
    });

    const newCity = {
      name: 'Amsterdam',
      location: { latitude: 52.374, longitude: 4.88969, zoom: 13 },
    };

    result.current(changeCity(newCity));

    expect(store.getState().city.city).toEqual(newCity);
  });
});

describe('useAppSelector', () => {
  it('should return selected state', () => {
    const { result } = renderHook(
      () => useAppSelector((state) => state.city.city),
      { wrapper }
    );

    expect(result.current).toEqual(DEFAULT_CITY);
  });

  it('should return authorization status', () => {
    const store = createStore({
      authorizationStatus: { authorizationStatus: AuthorizationStatus.Auth },
    });

    const { result } = renderHook(
      () => useAppSelector((state) => state.authorizationStatus.authorizationStatus),
      {
        wrapper: ({ children }) => <Provider store={store}>{children}</Provider>,
      }
    );

    expect(result.current).toBe(AuthorizationStatus.Auth);
  });
});
