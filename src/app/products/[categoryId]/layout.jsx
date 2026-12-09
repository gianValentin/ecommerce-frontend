"use client";

import { Fragment, useState } from 'react'
import { Dialog, Disclosure, Menu, Transition } from '@headlessui/react'
import { XMarkIcon } from '@heroicons/react/24/outline'
import { ChevronDownIcon, FunnelIcon, MinusIcon, PlusIcon, Squares2X2Icon } from '@heroicons/react/20/solid'
import ProductMobileFilter from '@/components/product/ProductMobileFilter';
import ProductSortGrid from '@/components/product/ProductSortGrid';
import ProductFilter from '@/components/product/ProductFilter';
import { useGetFiltersQuery } from '@/redux/feature/filter/filterApiSlice';
import useCatalogFilters from '@/hooks/useCatalogFilters';
import useCatalogSearch from '@/hooks/useCatalogSearch';
import useCatalogSort from '@/hooks/useCatalogSort';

export default function Example({ children }) {
    const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
    const { selectedFilters, toggleFilter, clearFilters } = useCatalogFilters()
    const { sort, setSort } = useCatalogSort()
    const { query, clearSearch } = useCatalogSearch()
    const { data: filters = [], isLoading, isError, error } = useGetFiltersQuery()
    const filterProps = {
        filters,
        selectedFilters,
        onToggle: toggleFilter,
        onClear: clearFilters,
        isLoading,
        isError,
        error,
    }

    return (
        <div className="bg-white">
            <div>
                {/* Mobile filter dialog */}
                <ProductMobileFilter
                    {...filterProps}
                    mobileFiltersOpen={mobileFiltersOpen}
                    setMobileFiltersOpen={setMobileFiltersOpen} />

                <main className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
                    <div className="flex items-baseline justify-between border-b border-gray-200 pb-6 pt-24">
                        <div className="min-w-0">
                            <h1 className="text-4xl font-bold tracking-tight text-gray-900">
                                {query ? `Resultados para “${query}”` : 'Lista de Productos'}
                            </h1>
                            {query && (
                                <button
                                    type="button"
                                    onClick={clearSearch}
                                    className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-800"
                                >
                                    Limpiar búsqueda
                                </button>
                            )}
                        </div>

                        <div className="flex items-center">
                            {/* Sort */}
                            <ProductSortGrid value={sort} onChange={setSort} />
                            <button
                                type="button"
                                className="-m-2 ml-4 p-2 text-gray-400 hover:text-gray-500 sm:ml-6 lg:hidden"
                                onClick={() => setMobileFiltersOpen(true)}
                            >
                                <span className="sr-only">Filters</span>
                                <FunnelIcon className="h-5 w-5" aria-hidden="true" />
                            </button>
                        </div>
                    </div>

                    <section aria-labelledby="products-heading" className="pb-24 pt-6">
                        <h2 id="products-heading" className="sr-only">
                            Products
                        </h2>

                        <div className="grid grid-cols-1 gap-x-8 gap-y-10 lg:grid-cols-4">
                            {/* Filters */}
                            <ProductFilter {...filterProps} />

                            {/* Product grid */}
                            <div className="lg:col-span-3">{children}</div>
                        </div>
                    </section>
                </main>
            </div>
        </div>
    )
}