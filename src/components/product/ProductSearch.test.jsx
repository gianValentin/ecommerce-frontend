import { fireEvent, render, screen } from '@testing-library/react';
import ProductSearch from './ProductSearch';
import { useSearchProductsQuery } from '@/redux/feature/product/productApiSlice';

const mockPush = jest.fn();
let mockSearchParams = new URLSearchParams();
const mockUseSearchProductsQuery = jest.fn();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
  usePathname: () => '/',
  useSearchParams: () => mockSearchParams,
}));

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }) =>
    require('react').createElement('a', { href, ...props }, children),
}));

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => require('react').createElement('img', props),
}));

jest.mock('@/hooks/useDebouncedValue', () => ({
  __esModule: true,
  default: (value) => value,
  SEARCH_DEBOUNCE_MS: 300,
}));

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useSearchProductsQuery: (...args) => mockUseSearchProductsQuery(...args),
}));

const searchResult = {
  items: [
    {
      id: 13,
      code: 'SKU-013',
      name: 'Zapatillas para correr',
      imageUrl: 'https://placehold.co/600x600/png?text=SKU-013',
      price: 74.99,
      matchedVariant: null,
    },
  ],
  total: 1,
};

describe('ProductSearch', () => {
  beforeEach(() => {
    mockPush.mockClear();
    mockSearchParams = new URLSearchParams();
    mockUseSearchProductsQuery.mockReset();
    mockUseSearchProductsQuery.mockReturnValue({
      data: { items: [], total: 0 },
      isFetching: false,
      isError: false,
    });
  });

  it('does not request products with less than two characters', () => {
    render(<ProductSearch instanceId="desktop" />);

    fireEvent.change(screen.getByRole('combobox', { name: 'Buscar productos' }), {
      target: { value: 'z' },
    });

    expect(mockUseSearchProductsQuery).toHaveBeenLastCalledWith(
      { q: 'z', limit: 8 },
      { skip: true },
    );
    expect(screen.getByText('Escribe al menos 2 caracteres.')).toBeInTheDocument();
  });

  it('renders the thumbnail, name, price and variant label', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: {
        items: [
          {
            ...searchResult.items[0],
            imageUrl: 'https://placehold.co/600x600/png?text=SKU-013-N-40',
            matchedVariant: { code: 'SKU-013-N-40', color: 'Negro', size: '40' },
          },
        ],
        total: 1,
      },
      isFetching: false,
      isError: false,
    });

    render(<ProductSearch instanceId="desktop" />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Buscar productos' }), {
      target: { value: 'SKU-013-N-40' },
    });

    expect(mockUseSearchProductsQuery).toHaveBeenLastCalledWith(
      { q: 'SKU-013-N-40', limit: 8 },
      { skip: false },
    );
    expect(screen.getByText('Zapatillas para correr')).toBeInTheDocument();
    expect(screen.getByText('Negro · 40')).toBeInTheDocument();
    expect(screen.getByText('S/. 74.99')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Zapatillas para correr/ })).toHaveAttribute(
      'href',
      '/pdp/13',
    );
  });

  it('shows the total and navigates to the catalog from the footer', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: searchResult,
      isFetching: false,
      isError: false,
    });

    render(<ProductSearch instanceId="desktop" />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Buscar productos' }), {
      target: { value: 'zapatillas' },
    });
    fireEvent.click(screen.getByRole('button', { name: 'Ver todos los resultados (1)' }));

    expect(mockPush).toHaveBeenCalledWith('/products/all?q=zapatillas');
  });

  it('navigates to the catalog when Enter is pressed without an active option', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: searchResult,
      isFetching: false,
      isError: false,
    });

    render(<ProductSearch instanceId="desktop" />);
    const input = screen.getByRole('combobox', { name: 'Buscar productos' });
    fireEvent.change(input, { target: { value: 'zapatillas' } });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mockPush).toHaveBeenCalledWith('/products/all?q=zapatillas');
  });

  it('opens the active product with Enter after using the arrow keys', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: searchResult,
      isFetching: false,
      isError: false,
    });

    render(<ProductSearch instanceId="desktop" />);
    const input = screen.getByRole('combobox', { name: 'Buscar productos' });
    fireEvent.change(input, { target: { value: 'zapatillas' } });
    fireEvent.keyDown(input, { key: 'ArrowDown' });
    fireEvent.keyDown(input, { key: 'Enter' });

    expect(mockPush).toHaveBeenCalledWith('/pdp/13');
  });

  it('closes the results with Escape and outside clicks', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: searchResult,
      isFetching: false,
      isError: false,
    });

    render(<ProductSearch instanceId="desktop" />);
    const input = screen.getByRole('combobox', { name: 'Buscar productos' });
    fireEvent.change(input, { target: { value: 'zapatillas' } });
    expect(screen.getByRole('listbox', { name: 'Resultados de búsqueda' })).toBeInTheDocument();

    fireEvent.keyDown(input, { key: 'Escape' });
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    fireEvent.focus(input);
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    fireEvent.mouseDown(document.body);
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('shows the error and empty states', () => {
    mockUseSearchProductsQuery.mockReturnValue({
      data: { items: [], total: 0 },
      isFetching: false,
      isError: true,
    });

    const { unmount } = render(<ProductSearch instanceId="desktop" />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Buscar productos' }), {
      target: { value: 'zapatillas' },
    });
    expect(screen.getByRole('alert')).toHaveTextContent(
      'No se pudo buscar. Inténtalo de nuevo.',
    );
    unmount();

    mockUseSearchProductsQuery.mockReturnValue({
      data: { items: [], total: 0 },
      isFetching: false,
      isError: false,
    });
    render(<ProductSearch instanceId="desktop" />);
    fireEvent.change(screen.getByRole('combobox', { name: 'Buscar productos' }), {
      target: { value: 'zapatillas' },
    });
    expect(screen.getByText('No encontramos productos para “zapatillas”.')).toBeInTheDocument();
  });

  it('syncs the input with the query parameter from the catalog', () => {
    mockSearchParams = new URLSearchParams('q=zapatillas');

    render(<ProductSearch instanceId="desktop" />);

    expect(screen.getByRole('combobox', { name: 'Buscar productos' })).toHaveValue(
      'zapatillas',
    );
  });
});
