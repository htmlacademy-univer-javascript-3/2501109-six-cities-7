import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import ReviewsList from '../reviews-list';
import type { Comment } from '../../../store/api-actions';

const mockReviews: Comment[] = [
  {
    id: '1',
    date: '2024-01-01',
    user: { name: 'John', avatarUrl: '', isPro: false },
    comment: 'Great place!',
    rating: 5,
  },
  {
    id: '2',
    date: '2024-02-01',
    user: { name: 'Jane', avatarUrl: '', isPro: true },
    comment: 'Nice stay',
    rating: 4,
  },
];

describe('ReviewsList component', () => {
  it('should render all reviews', () => {
    render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getByText('Great place!')).toBeInTheDocument();
    expect(screen.getByText('Nice stay')).toBeInTheDocument();
  });

  it('should render user names', () => {
    render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getByText('John')).toBeInTheDocument();
    expect(screen.getByText('Jane')).toBeInTheDocument();
  });

  it('should render Pro status for pro users', () => {
    render(<ReviewsList reviews={mockReviews} />);

    expect(screen.getAllByText('Pro')).toHaveLength(1);
  });

  it('should limit reviews to 10', () => {
    const manyReviews: Comment[] = Array.from({ length: 15 }, (_, i) => ({
      id: String(i),
      date: `2024-01-${String(i + 1).padStart(2, '0')}`,
      user: { name: `User ${i}`, avatarUrl: '', isPro: false },
      comment: `Comment ${i}`,
      rating: 5,
    }));

    render(<ReviewsList reviews={manyReviews} />);

    expect(screen.getAllByRole('listitem')).toHaveLength(10);
  });
});
