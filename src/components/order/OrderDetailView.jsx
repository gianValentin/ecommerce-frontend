'use client'

import { useGetSingleOrderQuery } from '@/redux/feature/order/orderApiSlice'
import OrderDetailEntries from './OrderDetailEntries'
import OrderDetailShipping from './OrderDetailShipping'
import OrderDetailSummary from './OrderDetailSummary'

export default function OrderDetailView({ orderId, onBack }) {
  const {
    data: order,
    isLoading,
    isSuccess,
    isError,
    error,
  } = useGetSingleOrderQuery(orderId)

  return (
    <section className="rounded-lg border border-gray-200 p-5 sm:p-7">
      {onBack && (
        <button
          type="button"
          onClick={onBack}
          className="mb-5 text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          Volver a mis pedidos
        </button>
      )}

      {isLoading && <p role="status">Cargando detalle del pedido…</p>}

      {isError && (
        <p role="alert" className="text-sm text-red-700">
          {error?.data?.message ?? error?.error ?? 'No se pudo cargar el detalle del pedido.'}
        </p>
      )}

      {isSuccess && order && (
        <>
          <div className="mb-6 border-b border-gray-200 pb-5">
            <h2 className="text-xl font-semibold text-gray-900">
              Pedido <span className="text-indigo-600">#{order.id?.substring(0, 8) ?? '—'}</span>
            </h2>
            <p className="mt-2 text-sm text-gray-600">
              Fecha del pedido: {order.createAt ? new Date(order.createAt).toLocaleDateString() : 'No disponible'}
            </p>
          </div>

          <div className="space-y-5">
            <OrderDetailEntries order={order} />
            <div className="grid gap-5 md:grid-cols-2">
              <OrderDetailSummary order={order} />
              <OrderDetailShipping order={order} />
            </div>
          </div>
        </>
      )}
    </section>
  )
}
