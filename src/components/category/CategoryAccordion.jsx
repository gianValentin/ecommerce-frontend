'use client';

import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ALL_CATEGORIES } from '@/constans/status';
import useCategoryTree from '@/hooks/useCategoryTree';
import CategoryTree from './CategoryTree';

export default function CategoryAccordion({ onSelect }) {
  const { tree, isLoading, isError, error } = useCategoryTree();
  const params = useParams();
  const selectedCategoryId = params?.categoryId;
  const allSelected = String(selectedCategoryId) === ALL_CATEGORIES;

  return (
    <nav aria-label="Categorías">
      <Link
        href={`/products/${ALL_CATEGORIES}`}
        onClick={onSelect}
        aria-current={allSelected ? 'page' : undefined}
        className={`block rounded-md px-3 py-2 text-base font-medium ${
          allSelected
            ? 'bg-gray-900 text-white'
            : 'text-gray-300 hover:bg-gray-700 hover:text-white'
        }`}
      >
        Todas las categorías
      </Link>

      {isLoading && (
        <p role="status" className="px-3 py-2 text-sm text-gray-400">
          Cargando categorías…
        </p>
      )}
      {isError && (
        <p role="alert" className="px-3 py-2 text-sm text-red-400">
          {error?.data?.message ?? error?.error ?? 'No se pudieron cargar las categorías.'}
        </p>
      )}
      {!isLoading && !isError && (
        <CategoryTree
          categories={tree}
          selectedCategoryId={selectedCategoryId}
          onSelect={onSelect}
          variant="accordion"
        />
      )}
    </nav>
  );
}
