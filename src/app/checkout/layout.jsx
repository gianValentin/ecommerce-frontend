"use client";

import { OPEN_LOGIN, OPEN_REGISTER } from "@/constans/status";
import { setModalAuthStatus } from "@/redux/feature/auth/authSlice";
import { selectCart } from "@/redux/feature/cart/cartSlice";
import { selectUserSession } from "@/redux/feature/user/userSlice";
import { useDispatch, useSelector } from "react-redux";

export default function Layout({ children }) {
    const dispatch = useDispatch()
    const userSession = useSelector(selectUserSession)
    const cart = useSelector(selectCart)

    let content;
    if (!userSession) {
        content = (
            <div className='bg-sand-50'>
                <div className="mx-auto max-w-2xl py-3 sm:py-6 lg:max-w-7xl grid lg:grid-cols-2">
                    <div className="pt-8">
                        <p className="text-xl font-medium">Inicia session para realizar el checkout</p>
                        <p className="text-ink-400">
                            {'Puedes '}
                            <a onClick={e => dispatch(setModalAuthStatus(OPEN_LOGIN))} className="cursor-pointer font-semibold leading-6 text-clay-700 hover:text-clay-600">
                                {'Iniciar Sesión'}
                            </a>
                            {' o '}
                            <a onClick={e => dispatch(setModalAuthStatus(OPEN_REGISTER))} className="cursor-pointer font-semibold leading-6 text-clay-700 hover:text-clay-600">
                                {'Registrarte'}
                            </a>
                            {' desde aquí.'}
                        </p>
                    </div>
                </div>
            </div >)
    } else if (!cart || !cart?.entries.length > 0) {
        content = (
            <div className='bg-sand-50'>
                <div className="mx-auto max-w-2xl py-3 sm:py-6 lg:max-w-7xl grid lg:grid-cols-2">
                    <div className="pt-8">
                        <p className="text-xl font-medium">No tienes productos en tu carrito de compra</p>
                        <p className="text-ink-400">Para proceder con el checkout necesitas almenos 1 producto en el carrito de compras.</p>
                    </div>
                </div>
            </div>)
    } else {
        content = (
            <div className='bg-sand-50'>
                <div className="mx-auto max-w-2xl py-3 sm:py-6 lg:max-w-7xl grid lg:grid-cols-2">
                    {children}
                </div>
            </div>)
    }

    return content
}