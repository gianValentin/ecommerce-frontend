import { act, renderHook } from '@testing-library/react';
import useCatalogSort, {
  DEFAULT_SORT,
  parseCatalogSort,
} from './useCatalogSort';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/products/7',
  useSearchParams: () => mockSearchParams,
}));

describe('useCatalogSort', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
  });

  it('defaults to newest and validates the supported sort slugs', () => {
    expect(parseCatalogSort(null)).toBe(DEFAULT_SORT);
    expect(parseCatalogSort('')).toBe('newest');
    expect(parseCatalogSort('price-asc')).toBe('price-asc');
    expect(parseCatalogSort('NAME-ASC')).toBe('name-asc');
    expect(parseCatalogSort('most-popular')).toBe('newest');
  });

  it('reads the sort from the URL', () => {
    mockSearchParams = new URLSearchParams('sort=rating');

    const { result } = renderHook(() => useCatalogSort());

    expect(result.current.sort).toBe('rating');
  });

  it('updates the sort while preserving filters and other parameters', () => {
    mockSearchParams = new URLSearchParams('filters=color:negro&page=2');

    const { result } = renderHook(() => useCatalogSort());
    act(() => result.current.setSort('price-asc'));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.get('sort')).toBe('price-asc');
    expect(params.get('filters')).toBe('color:negro');
    expect(params.has('page')).toBe(false);
    expect(mockReplace.mock.calls[0][1]).toEqual({ scroll: false });
  });

  it('removes the parameter when the default order is selected', () => {
    mockSearchParams = new URLSearchParams('sort=price-desc&filters=talla:40');

    const { result } = renderHook(() => useCatalogSort());
    act(() => result.current.setSort('newest'));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.has('sort')).toBe(false);
    expect(params.get('filters')).toBe('talla:40');
  });

  it('falls back to the default order for an unknown option', () => {
    mockSearchParams = new URLSearchParams('sort=price-desc');

    const { result } = renderHook(() => useCatalogSort());
    act(() => result.current.setSort('most-popular'));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.has('sort')).toBe(false);
  });
});
