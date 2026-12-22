import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi } from 'vitest';
import LoginPage from '../login-page';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY } from '../../../const';
import * as apiActions from '../../../store/api-actions';

const renderWithProviders = () => {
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
      authorizationStatus: { authorizationStatus: AuthorizationStatus.NoAuth },
      comments: { comments: [] },
    },
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <MemoryRouter>
          <LoginPage />
        </MemoryRouter>
      </Provider>
    ),
  };
};

describe('LoginPage component', () => {
  it('should render login form', () => {
    renderWithProviders();

    expect(screen.getByRole('heading', { name: 'Sign in' })).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Email')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Password')).toBeInTheDocument();
  });

  it('should dispatch loginAction on form submit', () => {
    const mockThunk = vi.fn().mockReturnValue({
      unwrap: () => Promise.resolve(),
    });
    const spy = vi
      .spyOn(apiActions, 'loginAction')
      .mockReturnValue(
        mockThunk as unknown as ReturnType<typeof apiActions.loginAction>
      );

    const { container } = renderWithProviders();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: '123456' } });

    const form = container.querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    expect(spy).toHaveBeenCalledWith({
      email: 'test@test.com',
      password: '123456',
    });
  });

  it('should render a random city on the right side', () => {
    renderWithProviders();

    const cities = ['Paris', 'Cologne', 'Brussels', 'Amsterdam', 'Hamburg', 'Dusseldorf'];
    const cityElements = screen.getAllByText(new RegExp(cities.join('|')));
    expect(cityElements.length).toBeGreaterThan(0);
  });

  it('should not submit form when password has no digit', () => {
    const { container } = renderWithProviders();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'abcdefgh' } });

    const form = container.querySelector('form');
    expect(form?.checkValidity()).toBe(false);
  });

  it('should not submit form when password has no letter', () => {
    const { container } = renderWithProviders();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: '12345678' } });

    const form = container.querySelector('form');
    expect(form?.checkValidity()).toBe(false);
  });

  it('should submit form when password has letter and digit', () => {
    const { container } = renderWithProviders();

    const emailInput = screen.getByPlaceholderText('Email');
    const passwordInput = screen.getByPlaceholderText('Password');

    fireEvent.change(emailInput, { target: { value: 'test@test.com' } });
    fireEvent.change(passwordInput, { target: { value: 'password1' } });

    const form = container.querySelector('form');
    expect(form?.checkValidity()).toBe(true);
  });
});
