"use client"
import { useGetOrdersQuery } from '@/redux/feature/order/orderApiSlice';
import Link from 'next/link';

const OrdersList = ({ onSelectOrder }) => {
    const {
        data: ordersData,
        isLoading,
        isSuccess,
        isError,
        error
    } = useGetOrdersQuery()

    const orders = ordersData?.ids?.map((id) => ordersData.entities[id]).filter(Boolean) ?? []

    let listContent;
    if (isLoading) {
        listContent = <p role="status">Cargando pedidos…</p>
    } else if (isSuccess) {
        listContent = orders.length ? orders.map((order) => {
            const shortOrderId = order.id?.substring(0, 8) ?? '—'
            const detailAction = onSelectOrder ? (
                <button
                    type="button"
                    onClick={() => onSelectOrder(order.id)}
                    className="text-sm font-semibold text-indigo-600 hover:text-indigo-500"
                    aria-label={`Detalle del pedido ${shortOrderId}`}
                >
                    Detalle
                </button>
            ) : (
                <Link href={`/orders/${order.id}`} className="text-sm font-semibold text-indigo-600 hover:text-indigo-500">
                    Detalle
                </Link>
            )

            return (
                <article key={order.id} className="flex w-full flex-col items-start justify-between gap-5 border-b border-gray-200 py-5 first:pt-0 last:border-b-0 last:pb-0 sm:flex-row sm:items-center">
                    <div className="min-w-0">
                        <h3 className="text-lg font-semibold text-gray-800">
                            Pedido <span className="text-indigo-600">#{shortOrderId}</span>
                        </h3>
                        <p className="mt-2 text-sm text-gray-600">
                            Fecha: {order.createAt ? new Date(order.createAt).toLocaleDateString() : 'No disponible'}
                        </p>
                    </div>
                    <div className="flex w-full items-center justify-between gap-4 sm:w-auto sm:justify-end">
                        <p className="text-sm text-gray-600">
                            {order.entries?.length ?? 0} productos
                        </p>
                        <p className="text-sm font-semibold text-gray-800">{`S/. ${order.total ?? order.subTotal ?? '0.00'}`}</p>
                        {detailAction}
                    </div>
                </article>
            )
        }) : (
            <p className="py-4 text-sm text-gray-500">Aún no tienes pedidos.</p>
        )
    } else if (isError) {
        listContent = (
            <p role="alert" className="py-4 text-sm text-red-700">
                {error?.data?.message ?? error?.error ?? 'No se pudieron cargar tus pedidos.'}
            </p>
        )
    }

    return (
        <div className="w-full rounded-md bg-gray-50 px-4 py-4 md:p-6">
            {listContent}
        </div>
    )
}

export default OrdersList
