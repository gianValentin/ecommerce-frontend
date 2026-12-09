'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export const FILTERS_QUERY_PARAM = 'filters';

const FILTER_TOKEN_PATTERN = /^[a-z0-9]+(?:-[a-z0-9]+)*:[a-z0-9]+(?:-[a-z0-9]+)*$/;

export function parseFilterTokens(value) {
  if (!value) return [];

  const tokens = value
    .split(',')
    .map((token) => token.trim().toLowerCase())
    .filter((token) => FILTER_TOKEN_PATTERN.test(token));

  return [...new Set(tokens)];
}

export default function useCatalogFilters() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const selectedFilters = useMemo(
    () => parseFilterTokens(searchParams.get(FILTERS_QUERY_PARAM)),
    [searchParams],
  );

  const updateFilters = useCallback(
    (nextFilters) => {
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');
      if (nextFilters.length > 0) {
        params.set(FILTERS_QUERY_PARAM, nextFilters.join(','));
      } else {
        params.delete(FILTERS_QUERY_PARAM);
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  const toggleFilter = useCallback(
    (token) => {
      const normalizedToken = token?.trim().toLowerCase();
      if (!FILTER_TOKEN_PATTERN.test(normalizedToken ?? '')) return;

      const nextFilters = selectedFilters.includes(normalizedToken)
        ? selectedFilters.filter((current) => current !== normalizedToken)
        : [...selectedFilters, normalizedToken];
      updateFilters(nextFilters);
    },
    [selectedFilters, updateFilters],
  );

  const clearFilters = useCallback(() => updateFilters([]), [updateFilters]);

  return { selectedFilters, toggleFilter, clearFilters };
}
