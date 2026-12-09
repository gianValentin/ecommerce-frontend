import { render, screen } from '@testing-library/react';
import Product from './page';
import { useGetProductsPageQuery } from '@/redux/feature/product/productApiSlice';
import useCatalogFilters from '@/hooks/useCatalogFilters';
import useCatalogPage from '@/hooks/useCatalogPage';
import useCatalogSearch from '@/hooks/useCatalogSearch';
import useCatalogSort from '@/hooks/useCatalogSort';

let mockParams = { categoryId: '7' };
const mockSetPage = jest.fn();

jest.mock('next/navigation', () => ({
  useParams: () => mockParams,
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

jest.mock('@/hooks/useCatalogFilters', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@/hooks/useCatalogPage', () => ({
  __esModule: true,
  default: jest.fn(),
  PAGE_SIZE: 24,
}));

jest.mock('@/hooks/useCatalogSearch', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@/hooks/useCatalogSort', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetProductsPageQuery: jest.fn(),
}));

const emptyPage = {
  content: [],
  totalElements: 0,
  totalPages: 0,
  number: 0,
  size: 24,
};

describe('product catalog page', () => {
  beforeEach(() => {
    mockParams = { categoryId: '7' };
    mockSetPage.mockClear();
    useCatalogFilters.mockReturnValue({ selectedFilters: [] });
    useCatalogPage.mockReturnValue({ page: 1, setPage: mockSetPage });
    useCatalogSearch.mockReturnValue({ query: '' });
    useCatalogSort.mockReturnValue({ sort: 'newest' });
    useGetProductsPageQuery.mockReturnValue({
      data: emptyPage,
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: undefined,
    });
  });

  it('sends the first page, category, filters and default sort to the pageable query', () => {
    useCatalogFilters.mockReturnValue({
      selectedFilters: ['color:negro', 'talla:40'],
    });

    render(<Product />);

    expect(useGetProductsPageQuery).toHaveBeenCalledWith({
      categoryId: '7',
      filters: 'color:negro,talla:40',
      sort: 'newest',
      page: 0,
      size: 24,
    });
    expect(
      screen.getByText('No hay productos que coincidan con los filtros seleccionados.'),
    ).toBeInTheDocument();
  });

  it('converts the 1-based URL page to the zero-based API page', () => {
    useCatalogPage.mockReturnValue({ page: 2, setPage: mockSetPage });

    render(<Product />);

    expect(useGetProductsPageQuery).toHaveBeenCalledWith({
      categoryId: '7',
      sort: 'newest',
      page: 1,
      size: 24,
    });
  });

  it('sends the selected sort to the pageable query', () => {
    useCatalogSort.mockReturnValue({ sort: 'price-asc' });

    render(<Product />);

    expect(useGetProductsPageQuery).toHaveBeenCalledWith({
      categoryId: '7',
      sort: 'price-asc',
      page: 0,
      size: 24,
    });
  });

  it('sends the search query to the pageable query', () => {
    useCatalogFilters.mockReturnValue({ selectedFilters: ['color:negro'] });
    useCatalogSearch.mockReturnValue({ query: 'zapatillas' });

    render(<Product />);

    expect(useGetProductsPageQuery).toHaveBeenCalledWith({
      categoryId: '7',
      filters: 'color:negro',
      q: 'zapatillas',
      sort: 'newest',
      page: 0,
      size: 24,
    });
  });

  it('shows the search term in the empty state and result summary', () => {
    useCatalogSearch.mockReturnValue({ query: 'zapatillas' });

    render(<Product />);
    expect(
      screen.getByText('No hay productos que coincidan con “zapatillas”.'),
    ).toBeInTheDocument();

    useGetProductsPageQuery.mockReturnValue({
      data: {
        content: [
          {
            id: 1,
            name: 'Zapatillas para correr',
            images: [{ url: '/product.png', name: 'Zapatillas para correr' }],
            price: { price: 74.99 },
            availableStock: 3,
            color: null,
          },
        ],
        totalElements: 1,
        totalPages: 1,
        number: 0,
        size: 24,
      },
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: undefined,
    });

    render(<Product />);
    expect(
      screen.getByText('Mostrando 1–1 de 1 productos para “zapatillas”'),
    ).toBeInTheDocument();
  });

  it('omits the category parameter when all categories are selected', () => {
    mockParams = { categoryId: 'all' };

    render(<Product />);

    expect(useGetProductsPageQuery).toHaveBeenCalledWith({
      sort: 'newest',
      page: 0,
      size: 24,
    });
    expect(
      screen.getByText('No hay productos disponibles en esta categoría.'),
    ).toBeInTheDocument();
  });

  it('renders the page content, result summary and pagination', () => {
    useGetProductsPageQuery.mockReturnValue({
      data: {
        content: [
          {
            id: 1,
            name: 'Producto de prueba',
            images: [{ url: '/product.png', name: 'Producto de prueba' }],
            price: { price: 19.9 },
            availableStock: 3,
            color: null,
          },
        ],
        totalElements: 49,
        totalPages: 3,
        number: 0,
        size: 24,
      },
      isLoading: false,
      isFetching: false,
      isSuccess: true,
      isError: false,
      error: undefined,
    });

    render(<Product />);

    expect(screen.getByText('Producto de prueba')).toBeInTheDocument();
    expect(screen.getByText('Mostrando 1–1 de 49 productos')).toBeInTheDocument();
    expect(screen.getByRole('navigation', { name: 'Paginación de productos' })).toBeInTheDocument();
  });
});
