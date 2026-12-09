'use client';

import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useCallback, useMemo } from 'react';

export const PAGE_QUERY_PARAM = 'page';
export const PAGE_SIZE = 24;

export function parseCatalogPage(value) {
  const page = Number(value);
  return Number.isInteger(page) && page > 0 ? page : 1;
}

export default function useCatalogPage() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const page = useMemo(
    () => parseCatalogPage(searchParams.get(PAGE_QUERY_PARAM)),
    [searchParams],
  );

  const setPage = useCallback(
    (nextPage) => {
      const normalizedPage = Math.max(1, Math.trunc(Number(nextPage)) || 1);
      const params = new URLSearchParams(searchParams.toString());

      if (normalizedPage === 1) {
        params.delete(PAGE_QUERY_PARAM);
      } else {
        params.set(PAGE_QUERY_PARAM, String(normalizedPage));
      }

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });
    },
    [pathname, router, searchParams],
  );

  return { page, setPage };
}
