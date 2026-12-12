import { render, screen } from '@testing-library/react';
import Spinner from '../spinner/spinner';

describe('Spinner component', () => {
  it('should render spinner', () => {
    render(<Spinner />);

    expect(screen.getByTestId('spinner')).toBeInTheDocument();
  });
});
