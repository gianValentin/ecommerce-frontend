'use client';

import { PhotoIcon, MagnifyingGlassIcon, XMarkIcon } from '@heroicons/react/24/outline';
import Image from 'next/image';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { Suspense, useCallback, useEffect, useId, useRef, useState } from 'react';
import { ALL_CATEGORIES } from '@/constans/status';
import useDebouncedValue, { SEARCH_DEBOUNCE_MS } from '@/hooks/useDebouncedValue';
import { SEARCH_QUERY_PARAM } from '@/hooks/useCatalogSearch';
import { useSearchProductsQuery } from '@/redux/feature/product/productApiSlice';

function SearchUrlSync({ onQueryChange }) {
  const searchParams = useSearchParams();
  const urlQuery = searchParams.get(SEARCH_QUERY_PARAM) ?? '';

  useEffect(() => {
    onQueryChange(urlQuery);
  }, [onQueryChange, urlQuery]);

  return null;
}

function variantLabel(product) {
  if (!product.matchedVariant) return product.code;
  const label = [product.matchedVariant.color, product.matchedVariant.size]
    .filter(Boolean)
    .join(' · ');
  return label || product.matchedVariant.code;
}

export default function ProductSearch({ instanceId = 'product-search' }) {
  const router = useRouter();
  const pathname = usePathname();
  const generatedId = useId();
  const inputId = `${instanceId}-${generatedId}-input`;
  const listboxId = `${instanceId}-${generatedId}-listbox`;
  const containerRef = useRef(null);
  const [query, setQuery] = useState('');
  const [isOpen, setIsOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const trimmedQuery = query.trim();
  const debouncedQuery = useDebouncedValue(trimmedQuery, SEARCH_DEBOUNCE_MS);
  const hasSearchTerm = trimmedQuery.length >= 2;
  const shouldSearch = isOpen && debouncedQuery.length >= 2;
  const isWaitingForDebounce = trimmedQuery !== debouncedQuery;

  const {
    data,
    isFetching,
    isError,
  } = useSearchProductsQuery(
    { q: debouncedQuery, limit: 8 },
    { skip: !shouldSearch },
  );

  const items = data?.items ?? [];
  const total = data?.total ?? 0;
  const showDropdown = isOpen && trimmedQuery.length > 0;
  const showLoading = hasSearchTerm && (isWaitingForDebounce || isFetching);

  useEffect(() => {
    setActiveIndex(-1);
  }, [debouncedQuery, data]);

  useEffect(() => {
    setIsOpen(false);
    setActiveIndex(-1);
  }, [pathname]);

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (containerRef.current && !containerRef.current.contains(event.target)) {
        setIsOpen(false);
        setActiveIndex(-1);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  const handleUrlQueryChange = useCallback((urlQuery) => {
    setQuery(urlQuery);
  }, []);

  const navigateToCatalog = useCallback(() => {
    if (trimmedQuery.length < 2) return;
    setIsOpen(false);
    setActiveIndex(-1);
    router.push(
      `/products/${ALL_CATEGORIES}?${SEARCH_QUERY_PARAM}=${encodeURIComponent(trimmedQuery)}`,
    );
  }, [router, trimmedQuery]);

  const openProduct = useCallback((product) => {
    setIsOpen(false);
    setActiveIndex(-1);
    setQuery('');
    router.push(`/pdp/${product.id}`);
  }, [router]);

  const handleKeyDown = (event) => {
    if (event.key === 'Escape') {
      setIsOpen(false);
      setActiveIndex(-1);
      return;
    }
    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setIsOpen(true);
      if (items.length > 0) {
        setActiveIndex((current) => Math.min(current + 1, items.length - 1));
      }
      return;
    }
    if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex((current) => Math.max(current - 1, -1));
      return;
    }
    if (event.key === 'Enter') {
      event.preventDefault();
      if (activeIndex >= 0 && items[activeIndex]) {
        openProduct(items[activeIndex]);
      } else {
        navigateToCatalog();
      }
    }
  };

  const clearSearch = () => {
    setQuery('');
    setIsOpen(false);
    setActiveIndex(-1);
  };

  return (
    <div ref={containerRef} className="relative w-full">
      <label htmlFor={inputId} className="sr-only">
        Buscar productos
      </label>
      <div className="relative">
        <MagnifyingGlassIcon
          className="pointer-events-none absolute left-3 top-1/2 h-5 w-5 -translate-y-1/2 text-gray-400"
          aria-hidden="true"
        />
        <input
          id={inputId}
          type="text"
          role="combobox"
          aria-autocomplete="list"
          aria-expanded={showDropdown}
          aria-controls={showDropdown ? listboxId : undefined}
          aria-activedescendant={
            activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined
          }
          autoComplete="off"
          spellCheck="false"
          inputMode="search"
          enterKeyHint="search"
          placeholder="Buscar productos..."
          value={query}
          onChange={(event) => {
            setQuery(event.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          onKeyDown={handleKeyDown}
          className="w-full rounded-md border-0 bg-gray-700 py-2 pl-10 pr-10 text-sm text-white placeholder:text-gray-400 focus:bg-gray-900 focus:outline-none focus:ring-2 focus:ring-white"
        />
        {query && (
          <button
            type="button"
            aria-label="Limpiar búsqueda"
            onClick={clearSearch}
            className="absolute right-2 top-1/2 -translate-y-1/2 rounded p-1 text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white"
          >
            <XMarkIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </div>

      <Suspense fallback={null}>
        <SearchUrlSync onQueryChange={handleUrlQueryChange} />
      </Suspense>

      {showDropdown && (
        <div
          id={listboxId}
          role="listbox"
          aria-label="Resultados de búsqueda"
          className="absolute left-0 right-0 z-50 mt-2 max-h-96 overflow-y-auto rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5"
        >
          {!hasSearchTerm && (
            <p className="px-3 py-2 text-sm text-gray-500">
              Escribe al menos 2 caracteres.
            </p>
          )}

          {showLoading && items.length === 0 && (
            <p role="status" className="px-3 py-2 text-sm text-gray-500">
              Buscando…
            </p>
          )}

          {hasSearchTerm && isError && (
            <p role="alert" className="px-3 py-2 text-sm text-red-600">
              No se pudo buscar. Inténtalo de nuevo.
            </p>
          )}

          {hasSearchTerm && !showLoading && !isError && items.length === 0 && (
            <p className="px-3 py-2 text-sm text-gray-500">
              No encontramos productos para “{debouncedQuery}”.
            </p>
          )}

          {items.map((product, index) => (
            <Link
              key={product.id}
              id={`${listboxId}-option-${index}`}
              href={`/pdp/${product.id}`}
              role="option"
              aria-selected={index === activeIndex}
              onClick={clearSearch}
              onMouseEnter={() => setActiveIndex(index)}
              className={`flex items-center gap-3 px-3 py-2 ${
                index === activeIndex ? 'bg-indigo-50' : 'hover:bg-gray-50'
              }`}
            >
              <span className="flex h-10 w-10 flex-none items-center justify-center overflow-hidden rounded bg-gray-100">
                {product.imageUrl ? (
                  <Image
                    src={product.imageUrl}
                    alt=""
                    width={40}
                    height={40}
                    className="h-10 w-10 object-cover"
                  />
                ) : (
                  <PhotoIcon className="h-5 w-5 text-gray-400" aria-hidden="true" />
                )}
              </span>
              <span className="min-w-0 flex-1">
                <span className="block truncate text-sm font-medium text-gray-900">
                  {product.name}
                </span>
                <span className="block truncate text-xs text-gray-500">
                  {variantLabel(product)}
                </span>
              </span>
              {product.price != null && (
                <span className="flex-none text-sm font-semibold text-gray-900">
                  {`S/. ${product.price}`}
                </span>
              )}
            </Link>
          ))}

          {hasSearchTerm && !isError && total > 0 && (
            <button
              type="button"
              onClick={navigateToCatalog}
              className="mt-1 block w-full border-t border-gray-100 px-3 py-2 text-left text-sm font-medium text-indigo-600 hover:bg-indigo-50"
            >
              {`Ver todos los resultados (${total})`}
            </button>
          )}
        </div>
      )}
    </div>
  );
}
