"use client";

import { Fragment } from 'react';
import { Disclosure, Menu, Transition } from '@headlessui/react';
import { Bars3Icon, ShoppingCartIcon, UserIcon, XMarkIcon } from '@heroicons/react/24/outline';
import logo from '../../public/logo.png';
import Image from 'next/image';
import Link from 'next/link';
import { useDispatch, useSelector } from 'react-redux';
import { removeCart, setStatusCart } from '@/redux/feature/cart/cartSlice';
import { usePathname, useRouter } from 'next/navigation';
import { logOut, setModalAuthStatus } from '@/redux/feature/auth/authSlice';
import { ALL_CATEGORIES, LOGOUT, OPEN_LOGIN, OPEN_REGISTER, OPTION_ORDER, OPTION_PROFILE } from '@/constans/status';
import { removeUserSession, selectUserSession } from '@/redux/feature/user/userSlice';
import { useLogoutMutation } from '@/redux/feature/auth/authApiSlice';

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

const navigation = [    
    { name: 'Catálogo', href: `/products/${ALL_CATEGORIES}`, current: false }
]

function classNames(...classes) {
    return classes.filter(Boolean).join(' ')
}

function Nav() {
    const dispatch = useDispatch()
    const pathname = usePathname()
    const router = useRouter()

    const [logout] = useLogoutMutation()

    const userSession = useSelector(selectUserSession)

    navigation.map(nav => nav.href === pathname ? nav.current = true : nav.current = false)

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
                    className={classNames(active ? 'bg-gray-100' : '', 'block px-4 py-2 text-sm text-gray-700 cursor-pointer')}
                >
                    {item.name}
                </a>
            )}
        </Menu.Item>
    )

    return (
        <Disclosure as="nav" className="bg-gray-800">
            {({ open }) => (
                <>
                    <div className="mx-auto max-w-7xl px-2 sm:px-6 lg:px-8">
                        <div className="relative flex h-16 items-center justify-between">
                            <div className="absolute inset-y-0 left-0 flex items-center sm:hidden">
                                {/* Mobile menu button*/}
                                <Disclosure.Button className="relative inline-flex items-center justify-center rounded-md p-2 text-gray-400 hover:bg-gray-700 hover:text-white focus:outline-none focus:ring-2 focus:ring-inset focus:ring-white">
                                    <span className="absolute -inset-0.5" />
                                    <span className="sr-only">Open main menu</span>
                                    {open ? (
                                        <XMarkIcon className="block h-6 w-6" aria-hidden="true" />
                                    ) : (
                                        <Bars3Icon className="block h-6 w-6" aria-hidden="true" />
                                    )}
                                </Disclosure.Button>
                            </div>
                            <div className="flex flex-1 items-center justify-center sm:items-stretch sm:justify-start">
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
                                    <div className="flex space-x-4">
                                        {navigation.map((item) => (
                                            <Link
                                                key={item.name}
                                                href={item.href}
                                                className={classNames(
                                                    item.current ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                                                    'rounded-md px-3 py-2 text-sm font-medium'
                                                )}
                                                aria-current={item.current ? 'page' : undefined}
                                            >
                                                {item.name}
                                            </Link>
                                        ))}
                                    </div>
                                </div>
                            </div>
                            <div className="absolute inset-y-0 right-0 flex items-center pr-2 sm:static sm:inset-auto sm:ml-6 sm:pr-0">
                                {/* Button Cart */}
                                <button
                                    type="button"
                                    className="relative rounded-full bg-gray-800 p-1 text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800"
                                    onClick={e => openCart(true)}
                                >
                                    <span className="absolute -inset-1.5" />
                                    <span className="sr-only">View cart</span>
                                    <ShoppingCartIcon className="h-6 w-6" aria-hidden="true" />
                                </button>

                                {/* <button
                                    type="button"
                                    className="relative rounded-full bg-gray-800 p-1 text-gray-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800"
                                    onClick={e => setOpen(true)}
                                >
                                    <span className="absolute -inset-1.5" />
                                    <span className="sr-only">View notifications</span>
                                    <BellIcon className="h-6 w-6" aria-hidden="true" />
                                </button> */}

                                {/* Profile dropdown */}
                                <Menu as="div" className="relative ml-3">
                                    <div>
                                        <Menu.Button className="relative flex rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2 focus:ring-offset-gray-800 text-gray-400 hover:text-white">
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
                    </div>

                    <Disclosure.Panel className="sm:hidden">
                        <div className="space-y-1 px-2 pb-3 pt-2">
                            {navigation.map((item) => (
                                <Disclosure.Button
                                    key={item.name}
                                    as="a"
                                    href={item.href}
                                    className={classNames(
                                        item.current ? 'bg-gray-900 text-white' : 'text-gray-300 hover:bg-gray-700 hover:text-white',
                                        'block rounded-md px-3 py-2 text-base font-medium'
                                    )}
                                    aria-current={item.current ? 'page' : undefined}
                                >
                                    {item.name}
                                </Disclosure.Button>
                            ))}
                        </div>
                    </Disclosure.Panel>
                </>
            )}
        </Disclosure>
    )
}

export default Nav
