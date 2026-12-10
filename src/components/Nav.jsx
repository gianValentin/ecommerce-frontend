"use client";

import { Fragment, useEffect, useState } from 'react';
import { Disclosure, Menu, Transition } from '@headlessui/react';
import { Bars3Icon, BellIcon, ShoppingCartIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import logo from '../../public/logo.png';
import Image from 'next/image';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { removeCart, setStatusCart } from '@/redux/feature/cart/cartSlice';
import { usePathname, useRouter } from 'next/navigation';
import { logOut, setModalAuthStatus } from '@/redux/feature/auth/authSlice';
import { LOGOUT, OPEN_LOGIN, OPEN_REGISTER, OPTION_ORDER, OPTION_PROFILE } from '@/constans/status';
import { removeUserSession, selectUserSession } from '@/redux/feature/user/userSlice';
import { useLogoutMutation } from '@/redux/feature/auth/authApiSlice';
import CategorySidebar from '@/components/category/CategorySidebar';
import CategoryAccordion from '@/components/category/CategoryAccordion';
import ProductSearch from '@/components/product/ProductSearch';

const menuItemProfile = [
    [
        { name: 'Iniciar Sesión', option: OPEN_LOGIN },
        { name: 'Registro', option: OPEN_REGISTER }
    ],
    [
        { name: 'Perfil', option: OPTION_PROFILE },
        { name: 'Pedidos', option: OPTION_ORDER },
        { name: 'Cerrar Sesión', option: LOGOUT }
    ]
]

function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}

function Nav() {
    const dispatch = useDispatch()
    const router = useRouter()
    const pathname = usePathname()

    const [logout] = useLogoutMutation()
    const [isCatalogOpen, setIsCatalogOpen] = useState(false)

    const userSession = useSelector(selectUserSession)
    const isCatalogActive = Boolean(pathname?.startsWith('/products'))

    useEffect(() => {
        setIsCatalogOpen(false)
    }, [pathname])

    const openCart = (open) => {
        if (open) {
            dispatch(setStatusCart('opened'))
        }
    }

    const onMenuItemProfileClick = async (option) => {
        if (option === OPEN_LOGIN || option === OPEN_REGISTER) {
            dispatch(setModalAuthStatus(option))
        } else if (option === LOGOUT) {
            try {
                await logout().unwrap()
            } catch (error) {
                console.error('Logout request failed', error)
            } finally {
                dispatch(logOut())
                dispatch(removeUserSession())
                dispatch(removeCart())
            }
        }else if( option === OPTION_ORDER){
            router.push('/orders')
        } else if (option === OPTION_PROFILE) {
            router.push('/profile')
        }
    }

    const loadMenuItemProfile = menuItemProfile[!userSession ? 0 : 1].map(item =>
        <Menu.Item key={item.name}>
            {({ active }) => (
                <a
                    onClick={e => onMenuItemProfileClick(item.option)}
                    className={classNames(active ? 'bg-sand-100' : '', 'block px-4 py-2 text-sm text-ink-700 cursor-pointer')}
                >
                    {item.name}
                </a>
            )}
        </Menu.Item>
    )

    return (
        <Disclosure as="nav" className="bg-ink-900">
            {({ open, close }) => (
                <>
                    <div className="w-full px-4 sm:px-6 lg:px-8">
                        <div className="relative flex h-16 items-center justify-between xl:grid xl:grid-cols-[minmax(0,1fr)_50rem_minmax(0,1fr)]">
                            <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
                                {/* Mobile menu button*/}
                                <Disclosure.Button className="relative inline-flex items-center justify-center rounded-md p-2 text-sand-300 hover:bg-ink-800 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                                    <span className="absolute -inset-0.5" />
                                    <span className="sr-only">Open main menu</span>
                                    {open ? (
                                        <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                                    ) : (
                                        <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                                    )}
                                </Disclosure.Button>
                            </div>
                            <div className="flex min-w-0 flex-1 items-center justify-center sm:items-stretch sm:justify-start xl:justify-self-start">
                                <div className="flex flex-shrink-0 items-center">
                                    <Link href={'/'}>
                                        <Image
                                            className="h-8 w-auto"
                                            src={logo}
                                            alt="Your Company"
                                        />
                                    </Link>
                                </div>
                                <div className="hidden sm:ml-6 sm:block">
                                    <button
                                        type="button"
                                        aria-expanded={isCatalogOpen}
                                        aria-controls="catalog-sidebar"
                                        aria-label={isCatalogOpen ? 'Catálogo abierto' : 'Abrir catálogo'}
                                        aria-disabled={isCatalogOpen}
                                        onClick={() => {
                                            if (!isCatalogOpen) setIsCatalogOpen(true)
                                        }}
                                        className={`inline-flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium focus:outline-none focus-visible:ring-2 focus-visible:ring-white ${
                                            isCatalogActive || isCatalogOpen
                                                ? 'bg-ink-800 text-white'
                                                : 'text-sand-200 hover:bg-ink-800 hover:text-white'
                                        }`}
                                    >
                                        {isCatalogOpen ? (
                                            <XMarkIcon className="h-5 w-5" aria-hidden="true" />
                                        ) : (
                                            <Bars3Icon className="h-5 w-5" aria-hidden="true" />
                                        )}
                                        <span className="hidden sm:inline xl:hidden 2xl:inline">
                                            Catálogo
                                        </span>
                                    </button>
                                </div>
                            </div>
                            <div className="hidden xl:block xl:w-full xl:justify-self-center">
                                <ProductSearch instanceId="desktop" />
                            </div>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0 xl:justify-self-end">
                                {/* Button Cart */}
                                <button
                                    type="button"
                                    className="relative rounded-full bg-ink-900 p-1 text-sand-300 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-ink-900"
                                    onClick={e => openCart(true)}
                                >
                                    <span className="absolute -inset-1.5" />
                                    <span className="sr-only">View cart</span>
                                    <ShoppingCartIcon className="h-6 w-6" aria-hidden="true" />
                                </button>

                                {/* Profile dropdown */}
                                <Menu as="div" className="relative ml-3">
                                    <div>
                                        <Menu.Button className="relative flex rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-ink-900 text-sand-300 hover:text-white">
                                            <span className="absolute -inset-1.5" />
                                            <span className="sr-only">Open user menu</span>
                                            <UserIcon className="h-6 w-6" aria-hidden="true" />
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
                                        <Menu.Items className="absolute right-0 z-10 mt-2 w-48 origin-top-right rounded-md bg-white py-1 shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                                            {loadMenuItemProfile}
                                        </Menu.Items>
                                    </Transition>
                                </Menu>
                            </div>
                        </div>

                        <div className="pb-3 xl:hidden">
                            <ProductSearch instanceId="mobile" />
                        </div>
                    </div>

                    <CategorySidebar
                        open={isCatalogOpen}
                        onClose={() => setIsCatalogOpen(false)}
                    />

                    <Disclosure.Panel className="sm:hidden">
                        <div className="space-y-1 px-2 pb-3 pt-2">
                            <CategoryAccordion onSelect={close} />
                        </div>
                    </Disclosure.Panel>
                </>
            )}
        </Disclosure>
    )
}

export default Nav
