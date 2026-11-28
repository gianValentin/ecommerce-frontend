import { setAmount } from '@/redux/feature/cart/cartSlice'
import React, { useEffect, useState } from 'react'
import { useDispatch } from 'react-redux'

const MAX_CART_AMOUNT = 10

const Count = ({ product }) => {
    const dispatch = useDispatch()
    const hasStockInformation = Number.isFinite(product?.availableStock)
    const maxAmount = hasStockInformation
        ? Math.min(MAX_CART_AMOUNT, Math.max(0, product.availableStock))
        : MAX_CART_AMOUNT
    const [counter, setCounter] = useState(() => maxAmount === 0 ? 0 : 1)

    useEffect(() => {
        dispatch(setAmount({ amount: counter }))
    },[counter, dispatch])

    useEffect(() => {
        setCounter((current) => maxAmount === 0 ? 0 : Math.min(Math.max(current, 1), maxAmount))
    }, [maxAmount])

    return (
        <div className="mt-10">
            <h3 className="text-sm font-medium text-gray-900">Cantidad</h3>
            <div className="flex flex-row h-10 w-full rounded-lg relative bg-transparent mt-4">
                <button
                    type="button"
                    aria-label="Reducir cantidad"
                    data-action="decrement"
                    disabled={counter <= 1 || maxAmount === 0}
                    className="basis-1/6 rounded-md border-2 border-gray-200 bg-white text-gray-900 hover:bg-gray-50 h-full w-20 rounded-l cursor-pointer outline-none disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => setCounter((current) => Math.max(1, current - 1))}
                >
                    <span className="m-auto text-2xl font-thin">−</span>
                </button>
                <input
                    type="number"
                    aria-label="Cantidad"
                    min={maxAmount === 0 ? 0 : 1}
                    max={maxAmount}
                    className="basis-1/6 focus:outline-none text-center w-full bg-white text-gray-900 md:text-basecursor-default flex items-center outline-none"
                    name="custom-input-number"
                    value={counter}
                    readOnly
                />
                <button
                    type="button"
                    aria-label="Aumentar cantidad"
                    data-action="increment"
                    disabled={counter >= maxAmount || maxAmount === 0}
                    className="basis-1/6 rounded-md border-2 border-gray-200 bg-white text-gray-900 hover:bg-gray-50 h-full w-20 rounded-r cursor-pointer disabled:cursor-not-allowed disabled:opacity-50"
                    onClick={() => setCounter((current) => Math.min(maxAmount, current + 1))}
                >
                    <span className="m-auto text-2xl font-thin">+</span>
                </button>
            </div>
            {hasStockInformation && (
                <p className="mt-2 text-sm text-gray-500" role="status">
                    {maxAmount === 0
                        ? 'Producto agotado.'
                        : `${product.availableStock} ${product.availableStock === 1 ? 'unidad disponible' : 'unidades disponibles'}.`}
                </p>
            )}
        </div>
    )
}

export default Count
