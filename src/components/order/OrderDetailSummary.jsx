import React from 'react'

function formatShippingCost(cost) {
    if (cost === null || cost === undefined) return 'No disponible'
    const amount = Number(cost)
    return amount === 0 ? 'Gratis' : `S/. ${amount.toFixed(2)}`
}

const OrderDetailSummary = ({order}) => {
    return (
        <div className="flex flex-col px-4 py-6 md:p-6 xl:p-8 w-full bg-sand-100 space-y-6">
            <h3 className="text-xl font-semibold leading-5 text-ink-700">Resumen</h3>
            <div className="flex justify-center items-center w-full space-y-4 flex-col border-sand-200 border-b pb-4">
                <div className="flex justify-between w-full">
                    <p className="text-base leading-4 text-ink-700">Subtotal</p>
                    <p className="text-base leading-4 text-ink-600">{`S/. ${order.subTotal}`}</p>
                </div>
                <div className="flex justify-between items-center w-full">
                    <p className="text-base leading-4 text-ink-700">Descuento {/* <span className="bg-sand-200 p-1 text-xs font-medium leading-3 text-ink-700">STUDENT</span> */}</p>
                    <p className="text-base leading-4 text-ink-600">{`S/. 0.0`}</p>
                </div>
                <div className="flex justify-between items-center w-full">
                    <p className="text-base leading-4 text-ink-700">Costo de envío</p>
                    <p className="text-base leading-4 text-ink-600">{formatShippingCost(order?.shippingCost)}</p>
                </div>
            </div>
            <div className="flex justify-between items-center w-full">
                <p className="text-base font-semibold leading-4 text-ink-700">Total</p>
                <p className="text-base font-semibold leading-4 text-ink-600">{`S/. ${order.total}`}</p>
            </div>
        </div>
    )
}

export default OrderDetailSummary
