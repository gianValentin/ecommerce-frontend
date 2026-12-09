'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export const SORT_QUERY_PARAM = 'sort';
export const DEFAULT_SORT = 'newest';

export const CATALOG_SORTS = ['newest', 'rating', 'price-asc', 'price-desc', 'name-asc'];

export function parseCatalogSort(value) {
  const normalized = value?.trim().toLowerCase();
  return CATALOG_SORTS.includes(normalized) ? normalized : DEFAULT_SORT;
}

export default function useCatalogSort() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sort = useMemo(
    () => parseCatalogSort(searchParams.get(SORT_QUERY_PARAM)),
    [searchParams],
  );

  const setSort = useCallback(
    (nextSort) => {
      const normalizedSort = parseCatalogSort(nextSort);
      const params = new URLSearchParams(searchParams.toString());
      params.delete('page');

      if (normalizedSort === DEFAULT_SORT) {
        params.delete(SORT_QUERY_PARAM);
      } else {
        params.set(SORT_QUERY_PARAM, normalizedSort);
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { sort, setSort };
}
