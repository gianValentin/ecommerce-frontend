'use client';

import { Disclosure } from '@headlessui/react';
import { MinusIcon, PlusIcon } from '@heroicons/react/24/outline';

export const productFilters = [
  {
    id: 'color',
    name: 'Color',
    options: [
      { value: 'white', label: 'White', checked: false },
      { value: 'beige', label: 'Beige', checked: false },
      { value: 'blue', label: 'Blue', checked: true },
      { value: 'brown', label: 'Brown', checked: false },
      { value: 'green', label: 'Green', checked: false },
      { value: 'purple', label: 'Purple', checked: false },
    ],
  },
  {
    id: 'size',
    name: 'Size',
    options: [
      { value: '2l', label: '2L', checked: false },
      { value: '6l', label: '6L', checked: false },
      { value: '12l', label: '12L', checked: false },
      { value: '18l', label: '18L', checked: false },
      { value: '20l', label: '20L', checked: false },
      { value: '40l', label: '40L', checked: true },
    ],
  },
];

function FilterOptions({ section, idPrefix }) {
  return (
    <div className="space-y-6">
      {section.options.map((option, optionIndex) => {
        const inputId = `${idPrefix}-${section.id}-${optionIndex}`;

        return (
          <div key={option.value} className="flex items-center">
            <input
              id={inputId}
              name={`${section.id}[]`}
              defaultValue={option.value}
              type="checkbox"
              defaultChecked={option.checked}
              className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
            />
            <label htmlFor={inputId} className="ml-3 min-w-0 flex-1 text-gray-500">
              {option.label}
            </label>
          </div>
        );
      })}
    </div>
  );
}

export default function ProductFilters({ variant = 'sidebar' }) {
  if (variant === 'mobile') {
    return productFilters.map((section) => (
      <Disclosure as="div" key={section.id} className="border-t border-gray-200 px-4 py-6">
        {({ open }) => (
          <>
            <h3 className="-mx-2 -my-3 flow-root">
              <Disclosure.Button className="flex w-full items-center justify-between bg-white px-2 py-3 text-gray-400 hover:text-gray-500">
                <span className="font-medium text-gray-900">{section.name}</span>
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
              <FilterOptions section={section} idPrefix="filter-mobile" />
            </Disclosure.Panel>
          </>
        )}
      </Disclosure>
    ));
  }

  return (
    <div className="space-y-8">
      {productFilters.map((section) => (
        <section key={section.id} aria-labelledby={`filter-heading-${section.id}`}>
          <h3 id={`filter-heading-${section.id}`} className="text-sm font-semibold text-gray-900">
            {section.name}
          </h3>
          <div className="mt-4">
            <FilterOptions section={section} idPrefix="filter" />
          </div>
        </section>
      ))}
    </div>
  );
}
