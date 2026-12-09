'use client';

import { Disclosure } from '@headlessui/react';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';

function filterToken(filter, option) {
  return `${filter.code}:${option.code}`;
}

function FilterOptions({ filter, idPrefix, selectedFilters, onToggle }) {
  return (
    <div className="space-y-4">
      {filter.options.map((option) => {
        const token = filterToken(filter, option);
        const inputId = `${idPrefix}-${filter.code}-${option.code}`;
        const isSelected = selectedFilters.includes(token);

        return (
          <div key={option.id ?? token} className="flex items-center">
            <input
              id={inputId}
              type="checkbox"
              checked={isSelected}
              onChange={() => onToggle(token)}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            {filter.type === 'COLOR' && (
              <span
                aria-hidden="true"
                className="ml-3 h-4 w-4 flex-none rounded-full border border-gray-300"
                style={{ backgroundColor: option.colorHex ?? '#e5e7eb' }}
              />
            )}
            <label
              htmlFor={inputId}
              className={`min-w-0 flex-1 text-sm text-gray-600 ${filter.type === 'COLOR' ? 'ml-2' : 'ml-3'}`}
            >
              {option.name}
            </label>
          </div>
        );
      })}
    </div>
  );
}

function ClearFiltersButton({ selectedFilters, onClear, className = '' }) {
  if (selectedFilters.length === 0) return null;

  return (
    <button
      type="button"
      onClick={onClear}
      className={`text-sm font-medium text-indigo-600 hover:text-indigo-800 ${className}`}
    >
      Limpiar filtros ({selectedFilters.length})
    </button>
  );
}

export default function ProductFilters({
  variant = 'sidebar',
  filters = [],
  selectedFilters = [],
  onToggle = () => {},
  onClear = () => {},
  isLoading = false,
  isError = false,
  error,
}) {
  if (isLoading) {
    return (
      <p role="status" className="text-sm text-gray-500">
        Cargando filtros…
      </p>
    );
  }

  if (isError) {
    return (
      <p role="alert" className="text-sm text-red-600">
        {error?.data?.message ?? error?.error ?? 'No se pudieron cargar los filtros.'}
      </p>
    );
  }

  if (filters.length === 0) {
    return <p className="text-sm text-gray-500">No hay filtros disponibles.</p>;
  }

  if (variant === 'mobile') {
    return (
      <>
        {filters.map((filter) => (
          <Disclosure as="div" key={filter.id} className="border-t border-gray-200 px-4 py-6">
            {({ open }) => (
              <>
                <h3 className="-mx-2 -my-3 flow-root">
                  <Disclosure.Button className="flex w-full items-center justify-between bg-white px-2 py-3 text-gray-400 hover:text-gray-500">
                    <span className="font-medium text-gray-900">{filter.name}</span>
                    <span className="ml-6 flex items-center">
                      {open ? (
                        <MinusIcon className="h-5 w-5" aria-hidden="true" />
                      ) : (
                        <PlusIcon className="h-5 w-5" aria-hidden="true" />
                      )}
                    </span>
                  </Disclosure.Button>
                </h3>
                <Disclosure.Panel className="pt-6">
                  <FilterOptions
                    filter={filter}
                    idPrefix="filter-mobile"
                    selectedFilters={selectedFilters}
                    onToggle={onToggle}
                  />
                </Disclosure.Panel>
              </>
            )}
          </Disclosure>
        ))}
        <div className="px-4 pt-2">
          <ClearFiltersButton selectedFilters={selectedFilters} onClear={onClear} />
        </div>
      </>
    );
  }

  return (
    <div className="space-y-8">
      {filters.map((filter) => (
        <fieldset key={filter.id}>
          <legend className="text-sm font-semibold text-gray-900">{filter.name}</legend>
          <div className="mt-4">
            <FilterOptions
              filter={filter}
              idPrefix="filter"
              selectedFilters={selectedFilters}
              onToggle={onToggle}
            />
          </div>
        </fieldset>
      ))}
      <ClearFiltersButton selectedFilters={selectedFilters} onClear={onClear} />
    </div>
  );
}
