import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { Provider } from 'react-redux';
import { configureStore } from '@reduxjs/toolkit';
import Card from '../card/card';
import { reducer } from '../../store/reducer';
import type { Offer } from '../../mocks/offers';

const mockCity = {
  name: 'Paris',
  location: { latitude: 0, longitude: 0, zoom: 1 },
};

const mockOffer: Offer = {
  id: '1',
  title: 'Beautiful apartment',
  type: 'apartment',
  price: 120,
  city: mockCity,
  location: { latitude: 0, longitude: 0, zoom: 1 },
  isFavorite: false,
  isPremium: true,
  rating: 4,
  previewImage: 'test.jpg',
  images: ['test.jpg'],
  bedrooms: 1,
  maxAdults: 2,
  goods: ['Wi-Fi'],
  host: { name: 'Host', avatarUrl: '', isPro: false },
  description: 'Test description',
};

const renderWithProviders = (component: JSX.Element) => {
  const store = configureStore({ reducer });
  return render(
    <Provider store={store}>
      <MemoryRouter>{component}</MemoryRouter>
    </Provider>
  );
};

describe('Card component', () => {
  it('should render title', () => {
    renderWithProviders(<Card offer={mockOffer} />);

    expect(screen.getByText('Beautiful apartment')).toBeInTheDocument();
  });

  it('should render price', () => {
    renderWithProviders(<Card offer={mockOffer} />);

    expect(screen.getByText(/120/)).toBeInTheDocument();
  });

  it('should render Premium mark when isPremium is true', () => {
    renderWithProviders(<Card offer={mockOffer} />);

    expect(screen.getByText('Premium')).toBeInTheDocument();
  });

  it('should not render Premium mark when isPremium is false', () => {
    const nonPremiumOffer = { ...mockOffer, isPremium: false };
    renderWithProviders(<Card offer={nonPremiumOffer} />);

    expect(screen.queryByText('Premium')).not.toBeInTheDocument();
  });

  it('should render correct image', () => {
    renderWithProviders(<Card offer={mockOffer} />);

    const image = screen.getByAltText('Beautiful apartment');
    expect(image).toBeInTheDocument();
    expect(image).toHaveAttribute('src', 'test.jpg');
  });

  it('should render link to offer page', () => {
    renderWithProviders(<Card offer={mockOffer} />);

    const links = screen.getAllByRole('link', { name: 'Beautiful apartment' });
    expect(links.length).toBeGreaterThan(0);
    expect(links[0]).toHaveAttribute('href', '/offer/1');
  });
});
