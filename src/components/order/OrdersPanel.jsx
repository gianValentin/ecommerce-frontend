'use client'

import { useState } from 'react'
import OrderDetailView from './OrderDetailView'
import OrdersList from './OrdersList'

export default function OrdersPanel() {
  const [selectedOrderId, setSelectedOrderId] = useState(null)

  if (selectedOrderId) {
    return (
      <OrderDetailView
        orderId={selectedOrderId}
        onBack={() => setSelectedOrderId(null)}
      />
    )
  }

  return (
    <section className="rounded-lg border border-gray-200 p-5 sm:p-7">
      <div className="mb-5 border-b border-gray-200 pb-5">
        <h2 className="text-lg font-semibold text-gray-900">Mis pedidos</h2>
        <p className="mt-1 text-sm text-gray-500">Consulta tus compras y el detalle de cada pedido.</p>
      </div>
      <OrdersList onSelectOrder={setSelectedOrderId} />
    </section>
  )
}
