import { render, screen } from '@testing-library/react';
import Product from './page';
import { useGetProductsQuery } from '@/redux/feature/product/productApiSlice';
import useCatalogFilters from '@/hooks/useCatalogFilters';
import useCatalogSort from '@/hooks/useCatalogSort';

let mockParams = { categoryId: '7' };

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

jest.mock('@/hooks/useCatalogSort', () => ({
  __esModule: true,
  default: jest.fn(),
}));

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetProductsQuery: jest.fn(),
}));

describe('product catalog page', () => {
  beforeEach(() => {
    mockParams = { categoryId: '7' };
    useCatalogFilters.mockReturnValue({ selectedFilters: [] });
    useCatalogSort.mockReturnValue({ sort: 'newest' });
    useGetProductsQuery.mockReturnValue({
      data: { ids: [], entities: {} },
      isLoading: false,
      isSuccess: true,
      isError: false,
      error: undefined,
    });
  });

  it('sends the category and readable filter slugs to the product query', () => {
    useCatalogFilters.mockReturnValue({
      selectedFilters: ['color:negro', 'talla:40'],
    });

    render(<Product />);

    expect(useGetProductsQuery).toHaveBeenCalledWith({
      categoryId: '7',
      filters: 'color:negro,talla:40',
    });
    expect(
      screen.getByText('No hay productos que coincidan con los filtros seleccionados.'),
    ).toBeInTheDocument();
  });

  it('sends the selected sort to the product query', () => {
    useCatalogSort.mockReturnValue({ sort: 'price-asc' });

    render(<Product />);

    expect(useGetProductsQuery).toHaveBeenCalledWith({
      categoryId: '7',
      sort: 'price-asc',
    });
  });

  it('omits the sort parameter for the default newest order', () => {
    useCatalogFilters.mockReturnValue({ selectedFilters: ['color:negro'] });

    render(<Product />);

    expect(useGetProductsQuery).toHaveBeenCalledWith({
      categoryId: '7',
      filters: 'color:negro',
    });
  });

  it('omits the category parameter when all categories are selected', () => {
    mockParams = { categoryId: 'all' };

    render(<Product />);

    expect(useGetProductsQuery).toHaveBeenCalledWith({});
    expect(
      screen.getByText('No hay productos disponibles en esta categoría.'),
    ).toBeInTheDocument();
  });
});
