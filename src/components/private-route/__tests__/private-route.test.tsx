import { render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect } from 'vitest';
import PrivateRoute from '../private-route';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import LoginPage from '../../../pages/login-page/login-page';

const renderWithProviders = (
  component: JSX.Element,
  authStatus: AuthorizationStatus,
  initialEntries = ['/private']
) => {
  const store = configureStore({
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
      authorizationStatus: { authorizationStatus: authStatus },
      comments: { comments: [] },
    },
  });

  return render(
    <Provider store={store}>
      <MemoryRouter initialEntries={initialEntries}>
        <Routes>
          <Route path={AppRoute.Login} element={<LoginPage />} />
          <Route path="/private" element={component} />
        </Routes>
      </MemoryRouter>
    </Provider>
  );
};

describe('PrivateRoute', () => {
  it('should render children when user is authorized', () => {
    renderWithProviders(
      <PrivateRoute>
        <div data-testid="private-content">Private Content</div>
      </PrivateRoute>,
      AuthorizationStatus.Auth
    );

    expect(screen.getByTestId('private-content')).toBeInTheDocument();
    expect(screen.getByText('Private Content')).toBeInTheDocument();
  });

  it('should redirect to login when user is not authorized', () => {
    renderWithProviders(
      <PrivateRoute>
        <div>Private Content</div>
      </PrivateRoute>,
      AuthorizationStatus.NoAuth
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should show spinner when authorization status is unknown', () => {
    renderWithProviders(
      <PrivateRoute>
        <div>Private Content</div>
      </PrivateRoute>,
      AuthorizationStatus.Unknown
    );

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });
});
