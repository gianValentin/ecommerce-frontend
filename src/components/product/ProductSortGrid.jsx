import { Menu, Transition } from '@headlessui/react'
import { ChevronDownIcon } from '@heroicons/react/24/outline'
import { Fragment } from 'react'

export const sortOptions = [
    { value: 'newest', label: 'Más recientes' },
    { value: 'rating', label: 'Mejor valorados' },
    { value: 'price-asc', label: 'Precio: menor a mayor' },
    { value: 'price-desc', label: 'Precio: mayor a menor' },
    { value: 'name-asc', label: 'Nombre: A-Z' },
]

function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}

const ProductSortGrid = ({ value = 'newest', onChange = () => {} }) => {
    const currentOption = sortOptions.find((option) => option.value === value) ?? sortOptions[0]

    return (
        <Menu as="div" className="relative inline-block text-left">
            <div>
                <Menu.Button
                    className="group inline-flex items-center justify-center text-sm font-medium text-gray-700 hover:text-gray-900"
                    aria-label={`Ordenar por: ${currentOption.label}`}
                >
                    <span className="hidden sm:inline">Ordenar:</span>
                    <span className="ml-1 sm:ml-2">{currentOption.label}</span>
                    <ChevronDownIcon
                        className="-mr-1 ml-1 h-5 w-5 flex-shrink-0 text-gray-400 group-hover:text-gray-500"
                        aria-hidden="true"
                    />
                </Menu.Button>
            </div>

            <Transition
                as={Fragment}
                enter="transition ease-out duration-100"
                enterFrom="transform opacity-0 scale-95"
                enterTo="transform opacity-100 scale-100"
                leave="transition ease-in duration-75"
                leaveFrom="transform opacity-100 scale-100"
                leaveTo="transform opacity-0 scale-95"
            >
                <Menu.Items className="absolute right-0 z-10 mt-2 w-56 origin-top-right rounded-md bg-white py-1 shadow-2xl ring-1 ring-black ring-opacity-5 focus:outline-none">
                    {sortOptions.map((option) => (
                        <Menu.Item key={option.value}>
                            {({ active, close }) => (
                                <button
                                    type="button"
                                    onClick={() => {
                                        onChange(option.value)
                                        close()
                                    }}
                                    aria-current={option.value === value ? 'true' : undefined}
                                    className={classNames(
                                        option.value === value ? 'font-medium text-gray-900' : 'text-gray-500',
                                        active ? 'bg-gray-100' : '',
                                        'block w-full px-4 py-2 text-left text-sm'
                                    )}
                                >
                                    {option.label}
                                </button>
                            )}
                        </Menu.Item>
                    ))}
                </Menu.Items>
            </Transition>
        </Menu>
    )
}

export default ProductSortGrid
