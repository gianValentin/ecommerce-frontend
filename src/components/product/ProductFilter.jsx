'use client';

import ProductFilters from './ProductFilters';

const ProductFilter = (filtersProps) => (
  <aside aria-label="Filtros" className="hidden lg:block">
    <h2 className="text-sm font-semibold text-gray-900">Filtros</h2>
    <div className="mt-6">
      <ProductFilters {...filtersProps} />
    </div>
  </aside>
);

export default ProductFilter;
