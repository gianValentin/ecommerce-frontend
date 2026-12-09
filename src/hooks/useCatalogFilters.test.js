import { act, renderHook } from '@testing-library/react';
import useCatalogFilters, { parseFilterTokens } from './useCatalogFilters';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/products/7',
  useSearchParams: () => mockSearchParams,
}));

describe('useCatalogFilters', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
  });

  it('parses readable group:option slugs, lowercases and deduplicates them', () => {
    expect(parseFilterTokens('Color:Negro, talla:40,color:negro')).toEqual([
      'color:negro',
      'talla:40',
    ]);
    expect(parseFilterTokens('negro,color:negro,color:')).toEqual(['color:negro']);
    expect(parseFilterTokens(null)).toEqual([]);
  });

  it('reads the selected filters from the URL', () => {
    mockSearchParams = new URLSearchParams('filters=color:negro,talla:40');

    const { result } = renderHook(() => useCatalogFilters());

    expect(result.current.selectedFilters).toEqual(['color:negro', 'talla:40']);
  });

  it('adds a filter preserving the other query parameters', () => {
    mockSearchParams = new URLSearchParams('sort=price');

    const { result } = renderHook(() => useCatalogFilters());
    act(() => result.current.toggleFilter('color:negro'));

    expect(mockReplace).toHaveBeenCalledTimes(1);
    const url = mockReplace.mock.calls[0][0];
    const params = new URLSearchParams(url.split('?')[1]);
    expect(url.startsWith('/products/7?')).toBe(true);
    expect(params.get('sort')).toBe('price');
    expect(params.get('filters')).toBe('color:negro');
    expect(mockReplace.mock.calls[0][1]).toEqual({ scroll: false });
  });

  it('removes a selected filter from the URL', () => {
    mockSearchParams = new URLSearchParams('filters=color:negro,talla:40');

    const { result } = renderHook(() => useCatalogFilters());
    act(() => result.current.toggleFilter('color:negro'));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.get('filters')).toBe('talla:40');
  });

  it('deletes the filter parameter when the last selected filter is removed', () => {
    mockSearchParams = new URLSearchParams('filters=talla:40');

    const { result } = renderHook(() => useCatalogFilters());
    act(() => result.current.toggleFilter('talla:40'));

    expect(mockReplace.mock.calls[0][0]).toBe('/products/7');
  });

  it('removes the page parameter when the filters change', () => {
    mockSearchParams = new URLSearchParams('page=3&sort=price-asc');

    const { result } = renderHook(() => useCatalogFilters());
    act(() => result.current.toggleFilter('color:negro'));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.has('page')).toBe(false);
    expect(params.get('sort')).toBe('price-asc');
    expect(params.get('filters')).toBe('color:negro');
  });

  it('clears all filters while preserving other parameters', () => {
    mockSearchParams = new URLSearchParams('filters=color:negro&sort=price');

    const { result } = renderHook(() => useCatalogFilters());
    act(() => result.current.clearFilters());

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.get('sort')).toBe('price');
    expect(params.has('filters')).toBe(false);
  });

  it('ignores malformed filter tokens', () => {
    const { result } = renderHook(() => useCatalogFilters());

    act(() => result.current.toggleFilter('negro'));
    act(() => result.current.toggleFilter('color:'));

    expect(mockReplace).not.toHaveBeenCalled();
  });
});
