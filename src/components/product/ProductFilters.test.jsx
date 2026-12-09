import { fireEvent, render, screen } from '@testing-library/react';
import ProductFilters from './ProductFilters';

const filters = [
  {
    id: 1,
    code: 'color',
    name: 'Color',
    type: 'COLOR',
    source: 'VARIANT_COLOR',
    displayOrder: 1,
    active: true,
    options: [
      { id: 10, code: 'negro', name: 'Negro', colorHex: '#111827', displayOrder: 1, active: true },
      { id: 11, code: 'blanco', name: 'Blanco', colorHex: '#F9FAFB', displayOrder: 2, active: true },
    ],
  },
  {
    id: 2,
    code: 'talla',
    name: 'Talla',
    type: 'CHECKBOX',
    source: 'VARIANT_SIZE',
    displayOrder: 2,
    active: true,
    options: [{ id: 20, code: '40', name: '40', colorHex: null, displayOrder: 1, active: true }],
  },
];

describe('ProductFilters', () => {
  it('renders dynamic filter groups and marks the selected options', () => {
    render(<ProductFilters filters={filters} selectedFilters={['color:negro']} />);

    expect(screen.getByRole('group', { name: 'Color' })).toBeInTheDocument();
    expect(screen.getByRole('group', { name: 'Talla' })).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Negro' })).toBeChecked();
    expect(screen.getByRole('checkbox', { name: 'Blanco' })).not.toBeChecked();
    expect(screen.getByRole('checkbox', { name: '40' })).not.toBeChecked();
  });

  it('reports the readable group:option token when an option changes', () => {
    const onToggle = jest.fn();
    render(<ProductFilters filters={filters} onToggle={onToggle} />);

    fireEvent.click(screen.getByRole('checkbox', { name: 'Blanco' }));

    expect(onToggle).toHaveBeenCalledWith('color:blanco');
  });

  it('clears the selected filters', () => {
    const onClear = jest.fn();
    render(
      <ProductFilters
        filters={filters}
        selectedFilters={['color:negro', 'talla:40']}
        onClear={onClear}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: 'Limpiar filtros (2)' }));

    expect(onClear).toHaveBeenCalledTimes(1);
  });

  it('handles loading, error and empty states', () => {
    const { rerender } = render(<ProductFilters isLoading />);
    expect(screen.getByRole('status')).toHaveTextContent('Cargando filtros');

    rerender(<ProductFilters isError error={{ data: { message: 'Sin conexión' } }} />);
    expect(screen.getByRole('alert')).toHaveTextContent('Sin conexión');

    rerender(<ProductFilters filters={[]} />);
    expect(screen.getByText('No hay filtros disponibles.')).toBeInTheDocument();
  });

  it('renders collapsible sections in the mobile panel', () => {
    render(<ProductFilters variant="mobile" filters={filters} selectedFilters={['talla:40']} />);

    expect(screen.queryByRole('checkbox', { name: 'Negro' })).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Color' }));
    expect(screen.getByRole('checkbox', { name: 'Negro' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Limpiar filtros (1)' })).toBeInTheDocument();
  });
});
