import { render, screen, fireEvent } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect, vi } from 'vitest';
import OffersList from '../offers-list';
import { reducer } from '../../../store/reducer';
import type { Offer } from '../../../types';

const mockOffer: Offer = {
  id: '1',
  title: 'Test offer',
  type: 'apartment',
  price: 100,
  city: { name: 'Paris', location: { latitude: 0, longitude: 0, zoom: 1 } },
  location: { latitude: 0, longitude: 0, zoom: 1 },
  isFavorite: false,
  isPremium: false,
  rating: 4,
  previewImage: 'test.jpg',
  images: ['test.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi'],
  host: { name: 'Host', avatarUrl: '', isPro: false },
  description: 'Test',
};

const renderWithProviders = (
  offers: Offer[],
  onCardHover?: (id: string | null) => void
) => {
  const store = configureStore({ reducer });
  return render(
    <Provider store={store}>
      <MemoryRouter>
        <OffersList offers={offers} onCardHover={onCardHover} />
      </MemoryRouter>
    </Provider>
  );
};

describe('OffersList component', () => {
  it('should render all offers', () => {
    renderWithProviders([mockOffer]);

    expect(screen.getByText('Test offer')).toBeInTheDocument();
  });

  it('should call onCardHover on mouse enter', () => {
    const onCardHover = vi.fn();
    renderWithProviders([mockOffer], onCardHover);

    const card = screen.getByText('Test offer').closest('article');
    if (card) {
      fireEvent.mouseEnter(card);
    }

    expect(onCardHover).toHaveBeenCalledWith('1');
  });

  it('should call onCardHover with null on mouse leave', () => {
    const onCardHover = vi.fn();
    renderWithProviders([mockOffer], onCardHover);

    const card = screen.getByText('Test offer').closest('article');
    if (card) {
      fireEvent.mouseEnter(card);
      fireEvent.mouseLeave(card);
    }

    expect(onCardHover).toHaveBeenCalledWith(null);
  });
});
