import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import { describe, it, expect } from 'vitest';
import NearPlacesList from '../near-places-list';
import { reducer } from '../../../store/reducer';
import type { Offer } from '../../../types';

const mockOffer: Offer = {
  id: '1',
  title: 'Nearby offer',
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

describe('NearPlacesList component', () => {
  it('should render all nearby offers', () => {
    const store = configureStore({ reducer });
    render(
      <Provider store={store}>
        <MemoryRouter>
          <NearPlacesList offers={[mockOffer]} />
        </MemoryRouter>
      </Provider>
    );

    expect(screen.getByText('Nearby offer')).toBeInTheDocument();
  });
});
