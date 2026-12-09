'use client';

import { Popover } from '@headlessui/react';
import { ChevronDownIcon } from '@heroicons/react/20/solid';
import Link from 'next/link';
import { useParams, usePathname } from 'next/navigation';
import { ALL_CATEGORIES } from '@/constans/status';
import useCategoryTree from '@/hooks/useCategoryTree';
import CategoryTree from './CategoryTree';

export default function CategoryDropdown() {
  const { tree, isLoading, isError, error } = useCategoryTree();
  const params = useParams();
  const pathname = usePathname();
  const selectedCategoryId = params?.categoryId;
  const allSelected = String(selectedCategoryId) === ALL_CATEGORIES;
  const isCatalogActive = Boolean(pathname?.startsWith('/products'));

  return (
    <Popover className="relative">
      {({ open, close }) => (
        <>
          <Popover.Button
            className={`inline-flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
              isCatalogActive
                ? 'bg-gray-900 text-white'
                : 'text-gray-300 hover:bg-gray-700 hover:text-white'
            }`}
          >
            Catálogo
            <ChevronDownIcon
              className={`h-4 w-4 transition-transform ${open ? 'rotate-180' : ''}`}
              aria-hidden="true"
            />
          </Popover.Button>

          <Popover.Panel className="absolute left-0 z-30 mt-2 max-h-[calc(100vh-6rem)] w-72 origin-top-left overflow-y-auto rounded-md bg-white py-2 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
            <nav aria-label="Categorías">
              <Link
                href={`/products/${ALL_CATEGORIES}`}
                onClick={close}
                aria-current={allSelected ? 'page' : undefined}
                className={`mx-2 mb-1 block rounded px-3 py-2 text-sm ${
                  allSelected
                    ? 'bg-indigo-50 font-semibold text-indigo-700'
                    : 'text-gray-700 hover:bg-gray-50 hover:text-indigo-600'
                }`}
              >
                Todas las categorías
              </Link>

              {isLoading && (
                <p role="status" className="px-3 py-2 text-sm text-gray-500">
                  Cargando categorías…
                </p>
              )}
              {isError && (
                <p role="alert" className="px-3 py-2 text-sm text-red-600">
                  {error?.data?.message ?? error?.error ?? 'No se pudieron cargar las categorías.'}
                </p>
              )}
              {!isLoading && !isError && (
                <CategoryTree
                  categories={tree}
                  selectedCategoryId={selectedCategoryId}
                  onSelect={close}
                />
              )}
            </nav>
          </Popover.Panel>
        </>
      )}
    </Popover>
  );
}
