import { render, screen } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { MemoryRouter, Route, Routes, Navigate } from 'react-router-dom';
import { describe, it, expect } from 'vitest';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import { useAppSelector } from '../../../hooks/hooks';
import { selectAuthorizationStatus } from '../../../store/selectors';
import MainPage from '../../../pages/main-page/main-page';
import LoginPage from '../../../pages/login-page/login-page';
import FavoritesPage from '../../../pages/favorites-page/favorites-page';
import NotFoundPage from '../../../pages/not-found-page/not-found-page';
import PrivateRoute from '../../private-route/private-route';
import Header from '../../header/header';

const TestLoginRoute = () => {
  const authStatus = useAppSelector(selectAuthorizationStatus);
  if (authStatus === AuthorizationStatus.Auth) {
    return <Navigate to={AppRoute.Main} replace />;
  }
  return <LoginPage />;
};

const renderWithProviders = (
  component: JSX.Element,
  initialEntries = ['/'],
  authStatus = AuthorizationStatus.Auth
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
        {component}
      </MemoryRouter>
    </Provider>
  );
};

describe('App routing', () => {
  it('should render main page on "/" route', () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Main} element={<><Header /><MainPage /></>} />
      </Routes>,
      ['/']
    );

    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
  });

  it('should render login page on "/login" route', () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Login} element={<LoginPage />} />
      </Routes>,
      ['/login'],
      AuthorizationStatus.NoAuth
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });

  it('should redirect authorized user from /login to /', () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Login} element={<TestLoginRoute />} />
        <Route path={AppRoute.Main} element={<><Header /><MainPage /></>} />
      </Routes>,
      ['/login'],
      AuthorizationStatus.Auth
    );

    expect(screen.getByAltText('6 cities logo')).toBeInTheDocument();
  });

  it('should render 404 page on unknown route', () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Main} element={<><Header /><MainPage /></>} />
        <Route path={AppRoute.Login} element={<LoginPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>,
      ['/unknown']
    );

    expect(screen.getByText(/404/i)).toBeInTheDocument();
  });

  it('should render 404 page on any random path', () => {
    renderWithProviders(
      <Routes>
        <Route path={AppRoute.Main} element={<><Header /><MainPage /></>} />
        <Route path="*" element={<NotFoundPage />} />
      </Routes>,
      ['/any-random-path']
    );

    expect(screen.getByText(/404/i)).toBeInTheDocument();
  });

  it('should render favorites page for authorized user', () => {
    renderWithProviders(
      <Routes>
        <Route
          path={AppRoute.Favorites}
          element={
            <PrivateRoute>
              <><Header /><FavoritesPage /></>
            </PrivateRoute>
          }
        />
      </Routes>,
      ['/favorites'],
      AuthorizationStatus.Auth
    );

    expect(
      screen.getByText(/saved listing|nothing yet saved/i)
    ).toBeInTheDocument();
  });

  it('should redirect to login for unauthorized user on /favorites', () => {
    renderWithProviders(
      <Routes>
        <Route
          path={AppRoute.Favorites}
          element={
            <PrivateRoute>
              <><Header /><FavoritesPage /></>
            </PrivateRoute>
          }
        />
        <Route path={AppRoute.Login} element={<LoginPage />} />
      </Routes>,
      ['/favorites'],
      AuthorizationStatus.NoAuth
    );

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
  });
});
