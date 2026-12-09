import { fireEvent, render, screen } from '@testing-library/react';
import ProductPagination from './ProductPagination';

describe('ProductPagination', () => {
  it('does not render when there is only one page', () => {
    const { container } = render(
      <ProductPagination page={1} totalPages={1} onPageChange={jest.fn()} />,
    );

    expect(container).toBeEmptyDOMElement();
  });

  it('marks the current page and navigates with previous and next', () => {
    const onPageChange = jest.fn();
    render(<ProductPagination page={2} totalPages={5} onPageChange={onPageChange} />);

    expect(screen.getByRole('button', { name: 'Ir a la página 2' })).toHaveAttribute(
      'aria-current',
      'page',
    );

    fireEvent.click(screen.getByRole('button', { name: 'Anterior' }));
    expect(onPageChange).toHaveBeenCalledWith(1);

    fireEvent.click(screen.getByRole('button', { name: 'Siguiente' }));
    expect(onPageChange).toHaveBeenCalledWith(3);

    fireEvent.click(screen.getByRole('button', { name: 'Ir a la página 5' }));
    expect(onPageChange).toHaveBeenCalledWith(5);
  });

  it('disables navigation at the edges and while loading', () => {
    const { rerender } = render(
      <ProductPagination page={1} totalPages={3} onPageChange={jest.fn()} />,
    );

    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeEnabled();

    rerender(<ProductPagination page={3} totalPages={3} onPageChange={jest.fn()} />);
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();

    rerender(
      <ProductPagination page={2} totalPages={3} onPageChange={jest.fn()} disabled />,
    );
    expect(screen.getByRole('button', { name: 'Anterior' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Siguiente' })).toBeDisabled();
  });

  it('collapses middle pages with an ellipsis', () => {
    render(<ProductPagination page={10} totalPages={20} onPageChange={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Ir a la página 1' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página 9' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página 10' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página 11' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ir a la página 20' })).toBeInTheDocument();
    expect(screen.getAllByText('…')).toHaveLength(2);
  });
});
