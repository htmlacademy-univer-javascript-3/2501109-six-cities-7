import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi } from 'vitest';
import Header from '../header';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import * as apiActions from '../../../store/api-actions';
import type { Offer } from '../../../types';

const mockCity = {
  name: 'Paris',
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
};

const mockOffer: Offer = {
  id: '1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  city: mockCity,
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
  isFavorite: true,
  isPremium: false,
  rating: 4,
  previewImage: 'test.jpg',
  images: ['test.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi'],
  host: { name: 'Host', avatarUrl: '', isPro: false },
  description: 'Test description',
};

const mockOffer2: Offer = {
  id: '2',
  title: 'Cozy room',
  type: 'room',
  price: 80,
  city: { ...mockCity, name: 'Amsterdam' },
  location: { latitude: 52.37454, longitude: 4.897976, zoom: 13 },
  isFavorite: true,
  isPremium: false,
  rating: 5,
  previewImage: 'test2.jpg',
  images: ['test2.jpg'],
  bedrooms: 1,
  maxAdults: 1,
  goods: ['Heating'],
  host: { name: 'Host2', avatarUrl: '', isPro: false },
  description: 'Test description 2',
};

const renderWithProviders = (
  authStatus: AuthorizationStatus,
  initialEntries = ['/'],
  favoriteOffers: Offer[] = []
) => {
  const store = configureStore({
    reducer,
    preloadedState: {
      city: { city: DEFAULT_CITY },
      offers: {
        offers: [],
        favoriteOffers,
        offer: null,
        nearbyOffers: [],
        isLoading: false,
      },
      authorizationStatus: { authorizationStatus: authStatus },
      comments: { comments: [] },
    },
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter initialEntries={initialEntries}>
          <Header />
        </MemoryRouter>
      </Provider>
    ),
  };
};

describe('Header component', () => {
  it('should render logo', () => {
    renderWithProviders(AuthorizationStatus.Auth);

    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
  });

  it('should render Sign in link when user is not authorized', () => {
    renderWithProviders(AuthorizationStatus.NoAuth);

    expect(screen.getByText('Sign in')).toBeInTheDocument();
  });

  it('should render user info when user is authorized', () => {
    renderWithProviders(AuthorizationStatus.Auth);

    expect(screen.getByText(/Oliver/i)).toBeInTheDocument();
  });

  it('should render Sign out link when user is authorized', () => {
    renderWithProviders(AuthorizationStatus.Auth);

    expect(screen.getByText('Sign out')).toBeInTheDocument();
  });

  it('should dispatch logoutAction on Sign out click', () => {
    const mockThunk = vi.fn().mockResolvedValue(undefined);
    const spy = vi
      .spyOn(apiActions, 'logoutAction')
      .mockReturnValue(
        mockThunk as unknown as ReturnType<typeof apiActions.logoutAction>
      );

    renderWithProviders(AuthorizationStatus.Auth);

    const signOutLink = screen.getByText('Sign out');
    fireEvent.click(signOutLink);

    expect(spy).toHaveBeenCalled();
  });

  it('should not render navigation on login page', () => {
    renderWithProviders(AuthorizationStatus.Auth, [AppRoute.Login]);

    expect(screen.queryByText('Sign out')).not.toBeInTheDocument();
    expect(screen.queryByText('Sign in')).not.toBeInTheDocument();
  });

  it('should render favorite count 0 when no favorite offers', () => {
    renderWithProviders(AuthorizationStatus.Auth, ['/'], []);

    const countElement = screen.getByText('0');
    expect(countElement).toBeInTheDocument();
  });

  it('should render favorite count when there are favorite offers', () => {
    renderWithProviders(AuthorizationStatus.Auth, ['/'], [mockOffer, mockOffer2]);

    const countElement = screen.getByText('2');
    expect(countElement).toBeInTheDocument();
  });

  it('should render link to favorites page when clicking on user name', () => {
    renderWithProviders(AuthorizationStatus.Auth);

    const userNameLink = screen.getByText(/Oliver/i).closest('a');
    expect(userNameLink).toHaveAttribute('href', AppRoute.Favorites);
  });
});
