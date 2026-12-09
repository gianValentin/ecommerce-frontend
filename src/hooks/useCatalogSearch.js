'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export const SEARCH_QUERY_PARAM = 'q';

export function parseCatalogSearch(value) {
  return (value ?? '').trim();
}

export default function useCatalogSearch() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const query = useMemo(
    () => parseCatalogSearch(searchParams.get(SEARCH_QUERY_PARAM)),
    [searchParams],
  );

  const clearSearch = useCallback(() => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete(SEARCH_QUERY_PARAM);
    params.delete('page');

    const queryString = params.toString();
    router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
  }, [pathname, router, searchParams]);

  return { query, clearSearch };
}
