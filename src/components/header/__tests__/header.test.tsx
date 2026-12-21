import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi } from 'vitest';
import Header from '../header';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY, AppRoute } from '../../../const';
import * as apiActions from '../../../store/api-actions';

const renderWithProviders = (
  authStatus: AuthorizationStatus,
  initialEntries = ['/']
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
});
