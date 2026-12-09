import { render, screen } from '@testing-library/react';
import Product from './page';
import { useGetProductsQuery } from '@/redux/feature/product/productApiSlice';
import useCatalogFilters from '@/hooks/useCatalogFilters';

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

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetProductsQuery: jest.fn(),
}));

describe('product catalog page', () => {
  beforeEach(() => {
    mockParams = { categoryId: '7' };
    useCatalogFilters.mockReturnValue({ selectedFilters: [] });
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

  it('omits the category parameter when all categories are selected', () => {
    mockParams = { categoryId: 'all' };

    render(<Product />);

    expect(useGetProductsQuery).toHaveBeenCalledWith({});
    expect(
      screen.getByText('No hay productos disponibles en esta categoría.'),
    ).toBeInTheDocument();
  });
});
