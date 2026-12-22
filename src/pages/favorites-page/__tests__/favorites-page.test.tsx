import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import FavoritesPage from '../favorites-page';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import * as apiActions from '../../../store/api-actions';
import type { Offer } from '../../../types';

vi.mock('../../../components/card/card', () => ({
  default: ({ offer }: { offer: Offer }) => (
    <div data-testid="card">{offer.title}</div>
  ),
}));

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

beforeEach(() => {
  vi.spyOn(apiActions, 'fetchFavoriteOffersAction').mockReturnValue(
    (() => Promise.resolve()) as unknown as ReturnType<
      typeof apiActions.fetchFavoriteOffersAction
    >
  );
});

const renderWithProviders = (
  favoriteOffers: Offer[] = [],
  authStatus: AuthorizationStatus = AuthorizationStatus.Auth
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

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={[AppRoute.Favorites]}>
        <Routes>
          <Route path={AppRoute.Favorites} element={<FavoritesPage />} />
          <Route path={AppRoute.Login} element={<div>Login Page</div>} />
          <Route path={AppRoute.Main} element={<div>Main Page</div>} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('FavoritesPage component', () => {
  it('should render "Nothing yet saved" when no favorite offers', () => {
    renderWithProviders([]);

    expect(screen.getByText('Nothing yet saved')).toBeInTheDocument();
  });

  it('should render "Saved listing" when there are favorite offers', () => {
    renderWithProviders([mockOffer]);

    expect(screen.getByText('Saved listing')).toBeInTheDocument();
  });

  it('should group offers by city', () => {
    renderWithProviders([mockOffer, mockOffer2]);

    expect(screen.getByText('Paris')).toBeInTheDocument();
    expect(screen.getByText('Amsterdam')).toBeInTheDocument();
  });

  it('should render cards for each favorite offer', () => {
    renderWithProviders([mockOffer, mockOffer2]);

    expect(screen.getAllByTestId('card')).toHaveLength(2);
  });

  it('should redirect unauthorized user to login', () => {
    renderWithProviders([], AuthorizationStatus.NoAuth);

    expect(screen.getByText('Login Page')).toBeInTheDocument();
  });

  it('should render city links to main page', () => {
    renderWithProviders([mockOffer]);

    const cityLink = screen.getByText('Paris').closest('a');
    expect(cityLink).toHaveAttribute('href', '/');
  });

  it('should render footer with logo', () => {
    renderWithProviders([mockOffer]);

    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
  });
});
