import { render, screen, fireEvent } from '@testing-library/react';
import { describe, it, expect, vi } from 'vitest';
import Sort from '../sort';
import { SortType } from '../const';

describe('Sort component', () => {
  it('should render current sort type', () => {
    render(<Sort currentSort={SortType.Popular} onSortChange={vi.fn()} />);

    expect(screen.getAllByText('Popular').length).toBeGreaterThan(0);
  });

  it('should open sort list on click', () => {
    render(<Sort currentSort={SortType.Popular} onSortChange={vi.fn()} />);

    const popularElements = screen.getAllByText('Popular');
    fireEvent.click(popularElements[0]);

    expect(screen.getByText('Price: low to high')).toBeInTheDocument();
    expect(screen.getByText('Price: high to low')).toBeInTheDocument();
    expect(screen.getByText('Top rated first')).toBeInTheDocument();
  });

  it('should call onSortChange when sort option is clicked', () => {
    const onSortChange = vi.fn();

    render(<Sort currentSort={SortType.Popular} onSortChange={onSortChange} />);

    const popularElements = screen.getAllByText('Popular');
    fireEvent.click(popularElements[0]);

    fireEvent.click(screen.getByText('Price: low to high'));

    expect(onSortChange).toHaveBeenCalledWith('Price: low to high');
  });
});
