import { render, screen } from '@testing-library/react';
import NoOffers from '../no-offers/no-offers';

describe('NoOffers component', () => {
  it('should render empty state message', () => {
    render(<NoOffers />);

    expect(screen.getByText('No places to stay available')).toBeInTheDocument();
  });
});
