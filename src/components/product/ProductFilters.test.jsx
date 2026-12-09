import { fireEvent, render, screen } from '@testing-library/react';
import ProductFilters from './ProductFilters';

describe('ProductFilters', () => {
  it('renders the filter sections and options in the sidebar', () => {
    render(<ProductFilters />);

    expect(screen.getByRole('heading', { name: 'Color' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Size' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Blue' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: '40L' })).toBeChecked();
    expect(screen.queryByText('Categorías')).not.toBeInTheDocument();
  });

  it('renders collapsible sections in the mobile panel', () => {
    render(<ProductFilters variant="mobile" />);

    expect(screen.queryByRole('checkbox', { name: 'Blue' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Color' }));

    expect(screen.getByRole('checkbox', { name: 'Blue' })).toBeInTheDocument();
  });
});
