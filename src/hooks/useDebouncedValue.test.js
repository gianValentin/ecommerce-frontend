import { act, renderHook } from '@testing-library/react';
import useDebouncedValue, { SEARCH_DEBOUNCE_MS } from './useDebouncedValue';

describe('useDebouncedValue', () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it('only publishes the value after the debounce delay', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value),
      { initialProps: { value: 'za' } },
    );

    expect(result.current).toBe('za');

    rerender({ value: 'zapatillas' });
    expect(result.current).toBe('za');

    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS - 1);
    });
    expect(result.current).toBe('za');

    act(() => {
      jest.advanceTimersByTime(1);
    });
    expect(result.current).toBe('zapatillas');
  });

  it('cancels a pending update when the value changes again', () => {
    const { result, rerender } = renderHook(
      ({ value }) => useDebouncedValue(value),
      { initialProps: { value: 'za' } },
    );

    rerender({ value: 'zap' });
    act(() => {
      jest.advanceTimersByTime(100);
    });
    rerender({ value: 'zapatillas' });
    act(() => {
      jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
    });

    expect(result.current).toBe('zapatillas');
  });
});
