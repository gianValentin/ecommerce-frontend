import { act, renderHook } from '@testing-library/react';
import useCatalogSearch, { parseCatalogSearch } from './useCatalogSearch';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/products/all',
  useSearchParams: () => mockSearchParams,
}));

describe('useCatalogSearch', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
  });

  it('parses and trims the search query', () => {
    expect(parseCatalogSearch('  zapatillas  ')).toBe('zapatillas');
    expect(parseCatalogSearch(null)).toBe('');
    expect(parseCatalogSearch(undefined)).toBe('');
  });

  it('reads the query from the URL', () => {
    mockSearchParams = new URLSearchParams('q=zapatillas&sort=price-asc');

    const { result } = renderHook(() => useCatalogSearch());

    expect(result.current.query).toBe('zapatillas');
  });

  it('clears the query and page while preserving filters and sort', () => {
    mockSearchParams = new URLSearchParams(
      'q=zapatillas&filters=color:negro&sort=price-asc&page=3',
    );

    const { result } = renderHook(() => useCatalogSearch());
    act(() => result.current.clearSearch());

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.has('q')).toBe(false);
    expect(params.has('page')).toBe(false);
    expect(params.get('filters')).toBe('color:negro');
    expect(params.get('sort')).toBe('price-asc');
    expect(mockReplace.mock.calls[0][1]).toEqual({ scroll: false });
  });

  it('keeps the pathname when there are no remaining parameters', () => {
    mockSearchParams = new URLSearchParams('q=zapatillas');

    const { result } = renderHook(() => useCatalogSearch());
    act(() => result.current.clearSearch());

    expect(mockReplace.mock.calls[0][0]).toBe('/products/all');
  });
});
