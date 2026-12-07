function formatCost(cost) {
  const amount = Number(cost ?? 0);
  return amount === 0 ? 'Gratis' : `S/. ${amount.toFixed(2)}`;
}

export default function OrderDetailShipping({ order }) {
  const hasDeliveryAddress = order?.shippingMethodType === 'DELIVERY';
  const hasMethod = Boolean(order?.shippingMethodName);

  return (
    <section
      aria-label="Información de envío"
      className="flex w-full flex-col justify-center space-y-5 bg-gray-50 px-4 py-6 md:p-6 xl:p-8"
    >
      <div>
        <h3 className="text-xl font-semibold leading-5 text-gray-800">Método de envío</h3>
        {hasMethod ? (
          <div className="mt-4 rounded-lg border border-gray-300 bg-white p-4">
            <p className="font-semibold text-gray-900">{order.shippingMethodName}</p>
            <p className="mt-1 text-sm text-gray-500">
              {hasDeliveryAddress ? 'Entrega a domicilio' : 'No requiere dirección de entrega'}
            </p>
            <p className="mt-2 text-sm font-medium text-gray-800">
              Costo de envío: {formatCost(order.shippingCost)}
            </p>
          </div>
        ) : (
          <p className="mt-3 text-sm text-gray-500">
            No hay información del método de envío para este pedido.
          </p>
        )}
      </div>

      {hasDeliveryAddress && (
        <div>
          <h4 className="text-base font-semibold leading-5 text-gray-800">Dirección de envío</h4>
          {order.shippingAddressId ? (
            <address className="mt-3 space-y-1 rounded-lg border border-gray-300 bg-white p-4 text-sm not-italic leading-6 text-gray-600">
              {order.shippingAddressName && <p className="font-medium text-gray-900">{order.shippingAddressName}</p>}
              {order.shippingAddress && <p>{order.shippingAddress}</p>}
              {[order.shippingDistrict, order.shippingProvince, order.shippingDepartment]
                .filter(Boolean)
                .length > 0 && (
                <p>
                  {[order.shippingDistrict, order.shippingProvince, order.shippingDepartment]
                    .filter(Boolean)
                    .join(', ')}
                </p>
              )}
              {order.shippingReference && <p>Referencia: {order.shippingReference}</p>}
            </address>
          ) : (
            <p className="mt-3 text-sm text-gray-500">
              No se guardó una dirección de entrega para este pedido.
            </p>
          )}
        </div>
      )}
    </section>
  );
}
