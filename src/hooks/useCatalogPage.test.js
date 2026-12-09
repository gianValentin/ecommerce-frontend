import { act, renderHook } from '@testing-library/react';
import useCatalogPage, { PAGE_SIZE, parseCatalogPage } from './useCatalogPage';

const mockReplace = jest.fn();
let mockSearchParams = new URLSearchParams();

jest.mock('next/navigation', () => ({
  useRouter: () => ({ replace: mockReplace }),
  usePathname: () => '/products/7',
  useSearchParams: () => mockSearchParams,
}));

describe('useCatalogPage', () => {
  beforeEach(() => {
    mockReplace.mockClear();
    mockSearchParams = new URLSearchParams();
  });

  it('parses 1-based page numbers and falls back to the first page', () => {
    expect(parseCatalogPage('2')).toBe(2);
    expect(parseCatalogPage(null)).toBe(1);
    expect(parseCatalogPage('0')).toBe(1);
    expect(parseCatalogPage('-3')).toBe(1);
    expect(parseCatalogPage('abc')).toBe(1);
    expect(PAGE_SIZE).toBe(24);
  });

  it('reads the page from the URL', () => {
    mockSearchParams = new URLSearchParams('page=3');

    const { result } = renderHook(() => useCatalogPage());

    expect(result.current.page).toBe(3);
  });

  it('updates the page preserving filters and sort', () => {
    mockSearchParams = new URLSearchParams('filters=color:negro&sort=price-asc');

    const { result } = renderHook(() => useCatalogPage());
    act(() => result.current.setPage(2));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.get('page')).toBe('2');
    expect(params.get('filters')).toBe('color:negro');
    expect(params.get('sort')).toBe('price-asc');
    expect(mockReplace.mock.calls[0][1]).toEqual({ scroll: false });
  });

  it('removes the parameter when navigating to the first page', () => {
    mockSearchParams = new URLSearchParams('page=4&filters=talla:40');

    const { result } = renderHook(() => useCatalogPage());
    act(() => result.current.setPage(1));

    const params = new URLSearchParams(mockReplace.mock.calls[0][0].split('?')[1]);
    expect(params.has('page')).toBe(false);
    expect(params.get('filters')).toBe('talla:40');
  });

  it('normalizes invalid page values to the first page', () => {
    mockSearchParams = new URLSearchParams('page=2');

    const { result } = renderHook(() => useCatalogPage());
    act(() => result.current.setPage('invalid'));

    expect(mockReplace.mock.calls[0][0]).toBe('/products/7');
  });
});
