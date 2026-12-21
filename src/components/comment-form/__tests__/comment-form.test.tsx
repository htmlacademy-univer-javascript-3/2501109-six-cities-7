import { render, screen, fireEvent } from '@testing-library/react';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi, beforeEach } from 'vitest';
import { AxiosInstance } from 'axios';
import CommentForm from '../comment-form';
import { reducer } from '../../../store/reducer';
import { AuthorizationStatus, DEFAULT_CITY } from '../../../const';
import type { Comment } from '../../../store/api-actions';

const mockComment: Comment = {
  id: 'c1',
  date: '2024-01-01',
  user: { name: 'Test', avatarUrl: '', isPro: false },
  comment: 'Great',
  rating: 5,
};

const mockApi = {
  post: vi.fn().mockResolvedValue({ data: mockComment }),
} as unknown as AxiosInstance;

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
      authorizationStatus: { authorizationStatus: AuthorizationStatus.Auth },
      comments: { comments: [] },
    },
    middleware: (getDefaultMiddleware) =>
      getDefaultMiddleware({ thunk: { extraArgument: mockApi } }),
  });

  return {
    store,
    ...render(
      <Provider store={store}>
        <CommentForm offerId="1" />
      </Provider>
    ),
  };
};

describe('CommentForm component', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('should render textarea and submit button', () => {
    renderWithProviders();

    expect(
      screen.getByPlaceholderText(/Tell how was your stay/i)
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /submit/i })).toBeInTheDocument();
  });

  it('should disable submit button when form is empty', () => {
    renderWithProviders();

    const submitButton = screen.getByRole('button', { name: /submit/i });
    expect(submitButton).toBeDisabled();
  });

  it('should enable submit button when rating and comment are filled', () => {
    renderWithProviders();

    const textarea = screen.getByPlaceholderText(/Tell how was your stay/i);
    fireEvent.change(textarea, { target: { value: 'A'.repeat(80) } });

    const stars = screen.getAllByRole('radio');
    fireEvent.click(stars[0]);

    const submitButton = screen.getByRole('button', { name: /submit/i });
    expect(submitButton).not.toBeDisabled();
  });

  it('should dispatch sendCommentAction on submit', () => {
    const { store, container } = renderWithProviders();

    const spy = vi.spyOn(store, 'dispatch');

    const textarea = screen.getByPlaceholderText(/Tell how was your stay/i);
    fireEvent.change(textarea, { target: { value: 'A'.repeat(80) } });

    const stars = screen.getAllByRole('radio');
    fireEvent.click(stars[0]);

    const form = container.querySelector('form');
    if (form) {
      fireEvent.submit(form);
    }

    expect(spy).toHaveBeenCalledWith(expect.any(Function));

    expect(mockApi.post).toHaveBeenCalledWith('/comments/1', {
      comment: 'A'.repeat(80),
      rating: 5,
    });
  });
});
