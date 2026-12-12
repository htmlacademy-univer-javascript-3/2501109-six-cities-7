import { render, screen } from '@testing-library/react';
import Review from '../review/review';
import type { Comment } from '../../store/api-actions';

const mockReview: Comment = {
  id: '1',
  date: '2024-06-15T12:00:00.000Z',
  user: { name: 'John', avatarUrl: 'avatar.jpg', isPro: true },
  comment: 'Great place!',
  rating: 5,
};

describe('Review component', () => {
  it('should render user name', () => {
    render(<Review review={mockReview} />);

    expect(screen.getByText('John')).toBeInTheDocument();
  });

  it('should render comment text', () => {
    render(<Review review={mockReview} />);

    expect(screen.getByText('Great place!')).toBeInTheDocument();
  });

  it('should render Pro status when user is pro', () => {
    render(<Review review={mockReview} />);

    expect(screen.getByText('Pro')).toBeInTheDocument();
  });

  it('should not render Pro status when user is not pro', () => {
    const nonProReview = { ...mockReview, user: { ...mockReview.user, isPro: false } };
    render(<Review review={nonProReview} />);

    expect(screen.queryByText('Pro')).not.toBeInTheDocument();
  });
});
