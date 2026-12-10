'use client';

import { Fragment } from 'react';
import { Dialog, Transition } from '@headlessui/react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import { ALL_CATEGORIES } from '@/constans/status';
import useCategoryTree from '@/hooks/useCategoryTree';
import CategoryTree from './CategoryTree';

export default function CategorySidebar({ open, onClose }) {
  const { tree, isLoading, isError, error } = useCategoryTree();
  const params = useParams();
  const selectedCategoryId = params?.categoryId;
  const allSelected = String(selectedCategoryId) === ALL_CATEGORIES;

  return (
    <Transition.Root show={open} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={onClose}>
        <Transition.Child
          as={Fragment}
          enter="ease-in-out duration-500"
          enterFrom="opacity-0"
          enterTo="opacity-100"
          leave="ease-in-out duration-500"
          leaveFrom="opacity-100"
          leaveTo="opacity-0"
        >
          <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" />
        </Transition.Child>

        <div className="fixed inset-0 overflow-hidden">
          <div className="absolute inset-0 overflow-hidden">
            <div className="pointer-events-none fixed inset-y-0 left-0 flex max-w-full pr-10">
              <Transition.Child
                as={Fragment}
                enter="transform transition ease-in-out duration-500 sm:duration-700"
                enterFrom="-translate-x-full"
                enterTo="translate-x-0"
                leave="transform transition ease-in-out duration-500 sm:duration-700"
                leaveFrom="translate-x-0"
                leaveTo="-translate-x-full"
              >
                <Dialog.Panel className="pointer-events-auto w-screen max-w-md">
                  <div className="flex h-full flex-col overflow-y-scroll bg-white shadow-xl">
                    <div className="flex-1 overflow-y-auto px-4 py-6 sm:px-6">
                      <div className="flex items-start justify-between">
                        <Dialog.Title className="text-lg font-medium text-gray-900">
                          Categorías
                        </Dialog.Title>
                        <div className="ml-3 flex h-7 items-center">
                          <button
                            type="button"
                            className="relative -m-2 p-2 text-gray-400 hover:text-gray-500"
                            onClick={onClose}
                            aria-label="Cerrar catálogo"
                          >
                            <span className="absolute -inset-0.5" />
                            <XMarkIcon className="h-6 w-6" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <nav aria-label="Categorías" className="mt-8">
                        <Link
                          href={`/products/${ALL_CATEGORIES}`}
                          onClick={onClose}
                          aria-current={allSelected ? 'page' : undefined}
                          className={`mb-1 block rounded px-3 py-2 text-sm ${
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
                            onSelect={onClose}
                            variant="sidebar"
                          />
                        )}
                      </nav>
                    </div>
                  </div>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </div>
      </Dialog>
    </Transition.Root>
  );
}
