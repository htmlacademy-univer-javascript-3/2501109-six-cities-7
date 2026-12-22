import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import OfferPage from '../offer-page';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import * as apiActions from '../../../store/api-actions';
import type { OfferFull, Comment } from '../../../store/api-actions';

vi.mock('../../../components/map/map', () => ({
  default: () => <div data-testid="map" />,
}));

const mockCity = {
  name: 'Paris',
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
};

const mockOffer: OfferFull = {
  id: '1',
  title: 'Beautiful & luxurious apartment',
  type: 'apartment',
  price: 120,
  city: mockCity,
  location: { latitude: 48.85661, longitude: 2.351499, zoom: 13 },
  isFavorite: false,
  isPremium: true,
  rating: 4.8,
  previewImage: 'test.jpg',
  images: [
    'img1.jpg', 'img2.jpg', 'img3.jpg',
    'img4.jpg', 'img5.jpg', 'img6.jpg',
    'img7.jpg', 'img8.jpg',
  ],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi', 'Heating'],
  host: { name: 'Oliver', avatarUrl: 'avatar.jpg', isPro: true },
  description: 'Amazing place in the heart of Paris',
};

const mockComment: Comment = {
  id: 'c1',
  date: '2024-06-15T12:00:00.000Z',
  user: { name: 'John', avatarUrl: 'avatar.jpg', isPro: false },
  comment: 'Great place!',
  rating: 5,
};

beforeEach(() => {
  const noop = () => Promise.resolve();
  vi.spyOn(apiActions, 'fetchOfferAction').mockReturnValue(
    noop as unknown as ReturnType<typeof apiActions.fetchOfferAction>
  );
  vi.spyOn(apiActions, 'fetchNearbyOffersAction').mockReturnValue(
    noop as unknown as ReturnType<typeof apiActions.fetchNearbyOffersAction>
  );
  vi.spyOn(apiActions, 'fetchCommentsAction').mockReturnValue(
    noop as unknown as ReturnType<typeof apiActions.fetchCommentsAction>
  );
});

const renderWithProviders = (
  offer: OfferFull | null,
  isLoading = false,
  authStatus: AuthorizationStatus = AuthorizationStatus.Auth
) => {
  const store = configureStore({
    reducer,
    preloadedState: {
      city: { city: DEFAULT_CITY },
      offers: {
        offers: [],
        favoriteOffers: [],
        offer,
        nearbyOffers: [],
        isLoading,
      },
      authorizationStatus: { authorizationStatus: authStatus },
      comments: { comments: [mockComment] },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={['/offer/1']}>
        <Routes>
          <Route path={AppRoute.Offer} element={<OfferPage />} />
          <Route
            path={AppRoute.NotFound}
            element={<div>404 Not Found</div>}
          />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('OfferPage component', () => {
  it('should render offer title', () => {
    renderWithProviders(mockOffer);

    expect(
      screen.getByText('Beautiful & luxurious apartment')
    ).toBeInTheDocument();
  });

  it('should render Premium mark when offer is premium', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('should not render Premium mark when offer is not premium', () => {
    renderWithProviders({ ...mockOffer, isPremium: false });

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('should render rating value without rounding', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('4.8')).toBeInTheDocument();
  });

  it('should render singular "Bedroom" when bedrooms is 1', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('1 Bedroom')).toBeInTheDocument();
  });

  it('should render plural "Bedrooms" when bedrooms > 1', () => {
    renderWithProviders({ ...mockOffer, bedrooms: 3 });

    expect(screen.getByText('3 Bedrooms')).toBeInTheDocument();
  });

  it('should render singular "adult" when maxAdults is 1', () => {
    renderWithProviders({ ...mockOffer, maxAdults: 1 });

    expect(screen.getByText('Max 1 adult')).toBeInTheDocument();
  });

  it('should render plural "adults" when maxAdults > 1', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('Max 2 adults')).toBeInTheDocument();
  });

  it('should render goods list', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('Wi-Fi')).toBeInTheDocument();
    expect(screen.getByText('Heating')).toBeInTheDocument();
  });

  it('should render host name and Pro status', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('Oliver')).toBeInTheDocument();
    expect(screen.getByText('Pro')).toBeInTheDocument();
  });

  it('should not render Pro status when host is not pro', () => {
    renderWithProviders({
      ...mockOffer,
      host: { ...mockOffer.host, isPro: false },
    });

    expect(
      document.querySelector('.offer__user-status')
    ).not.toBeInTheDocument();
  });

  it('should render description', () => {
    renderWithProviders(mockOffer);

    expect(
      screen.getByText('Amazing place in the heart of Paris')
    ).toBeInTheDocument();
  });

  it('should render comments count', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByText('1')).toBeInTheDocument();
  });

  it('should render comment form for authorized user', () => {
    renderWithProviders(mockOffer, false, AuthorizationStatus.Auth);

    expect(
      screen.getByPlaceholderText(/Tell how was your stay/i)
    ).toBeInTheDocument();
  });

  it('should not render comment form for unauthorized user', () => {
    renderWithProviders(mockOffer, false, AuthorizationStatus.NoAuth);

    expect(
      screen.queryByPlaceholderText(/Tell how was your stay/i)
    ).not.toBeInTheDocument();
  });

  it('should limit gallery to 6 images', () => {
    renderWithProviders(mockOffer);

    expect(screen.getAllByAltText('Фото студии')).toHaveLength(6);
  });

  it('should render nearby places section', () => {
    renderWithProviders(mockOffer);

    expect(
      screen.getByText('Other places in the neighbourhood')
    ).toBeInTheDocument();
  });

  it('should render map', () => {
    renderWithProviders(mockOffer);

    expect(screen.getByTestId('map')).toBeInTheDocument();
  });

  it('should show spinner while loading', () => {
    renderWithProviders(null, true);

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });

  it('should redirect to 404 when offer not found', () => {
    renderWithProviders(null, false);

    expect(screen.getByText('404 Not Found')).toBeInTheDocument();
  });
});
