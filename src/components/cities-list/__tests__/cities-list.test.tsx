import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import CitiesList from '../cities-list';
import { CITIES, DEFAULT_CITY } from '../../../const';
import type { City } from '../../../types';

describe('CitiesList component', () => {
  it('should render all cities', () => {
    render(
      <CitiesList
        cities={CITIES}
        activeCity={DEFAULT_CITY}
        onCityChange={vi.fn()}
      />
    );

    CITIES.forEach((city: City) => {
      expect(screen.getByText(city.name)).toBeInTheDocument();
    });
  });

  it('should highlight active city', () => {
    render(
      <CitiesList
        cities={CITIES}
        activeCity={DEFAULT_CITY}
        onCityChange={vi.fn()}
      />
    );

    const activeCityLink = screen.getByText('Paris').closest('a');
    expect(activeCityLink?.className).toContain('tabs__item--active');
  });

  it('should call onCityChange when city is clicked', () => {
    const onCityChange = vi.fn();

    render(
      <CitiesList
        cities={CITIES}
        activeCity={DEFAULT_CITY}
        onCityChange={onCityChange}
      />
    );

    fireEvent.click(screen.getByText('Amsterdam'));

    expect(onCityChange).toHaveBeenCalledTimes(1);
    expect(onCityChange).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Amsterdam' })
    );
  });
});
