"use client";

import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { selectCart, replaceCart } from '@/redux/feature/cart/cartSlice';
import {
  useCreateSessionAddressMutation,
  useGetSessionAddressesQuery,
} from '@/redux/feature/user/userApiSlice';
import { useUpdateSessionCartShippingMutation } from '@/redux/feature/cart/cartApiSlice';
import { useGetShippingMethodsQuery } from '@/redux/feature/shipping/shippingApiSlice';

const EMPTY_ADDRESS = {
  addressName: '',
  district: '',
  province: '',
  department: '',
  address: '',
  reference: '',
};

const ADDRESS_FIELDS = [
  { name: 'addressName', label: 'Nombre de dirección', maxLength: 80 },
  { name: 'district', label: 'Distrito', maxLength: 100 },
  { name: 'province', label: 'Provincia', maxLength: 100 },
  { name: 'department', label: 'Departamento', maxLength: 100 },
  { name: 'address', label: 'Dirección', maxLength: 255 },
  { name: 'reference', label: 'Referencia', maxLength: 255, required: false },
];

function formatCost(cost) {
  return Number(cost ?? 0).toFixed(2);
}

function ShippingMethods() {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const { data: methods = [], isLoading: isLoadingMethods, isError: methodsError } =
    useGetShippingMethodsQuery();
  const {
    data: addresses = [],
    isLoading: isLoadingAddresses,
    isError: addressesError,
  } = useGetSessionAddressesQuery();
  const [createAddress, { isLoading: isCreatingAddress }] = useCreateSessionAddressMutation();
  const [updateShipping, { isLoading: isSavingShipping }] = useUpdateSessionCartShippingMutation();
  const [selectedMethodId, setSelectedMethodId] = useState(cart?.shippingMethodId ?? '');
  const [selectedAddressId, setSelectedAddressId] = useState(
    cart?.shippingAddressId ? String(cart.shippingAddressId) : ''
  );
  const [addressForm, setAddressForm] = useState(EMPTY_ADDRESS);
  const [feedback, setFeedback] = useState(null);
  const selectedMethod = methods.find((method) => method.id === selectedMethodId);
  const isBusy = isSavingShipping || isCreatingAddress;

  useEffect(() => {
    setSelectedMethodId(cart?.shippingMethodId ?? '');
    setSelectedAddressId(cart?.shippingAddressId ? String(cart.shippingAddressId) : '');
  }, [cart?.shippingMethodId, cart?.shippingAddressId]);

  const saveShippingSelection = async (shippingMethodId, addressId) => {
    setFeedback(null);
    try {
      const updatedCart = await updateShipping({
        shippingMethodId,
        ...(addressId ? { addressId: Number(addressId) } : {}),
      }).unwrap();
      dispatch(replaceCart(updatedCart));
      setFeedback({ type: 'success', text: 'Método de envío guardado.' });
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error?.data?.message ?? 'No se pudo guardar la selección de envío.',
      });
    }
  };

  const onMethodChange = async (method) => {
    setSelectedMethodId(method.id);
    setFeedback(null);

    if (method.type !== 'DELIVERY') {
      setSelectedAddressId('');
      await saveShippingSelection(method.id);
      return;
    }

    if (selectedAddressId) {
      await saveShippingSelection(method.id, selectedAddressId);
    }
  };

  const onAddressChange = async (addressId) => {
    setSelectedAddressId(addressId);
    if (selectedMethod?.type === 'DELIVERY') {
      await saveShippingSelection(selectedMethod.id, addressId);
    }
  };

  const onCreateAddress = async (event) => {
    event.preventDefault();
    setFeedback(null);
    const payload = Object.fromEntries(
      Object.entries(addressForm).map(([key, value]) => [key, value.trim()])
    );

    try {
      const createdAddress = await createAddress(payload).unwrap();
      setSelectedAddressId(String(createdAddress.id));
      await saveShippingSelection(selectedMethod.id, createdAddress.id);
      setAddressForm(EMPTY_ADDRESS);
    } catch (error) {
      setFeedback({
        type: 'error',
        text: error?.data?.message ?? 'No se pudo crear la dirección.',
      });
    }
  };

  return (
    <section className="mt-8" aria-labelledby="shipping-methods-heading">
      <h2 id="shipping-methods-heading" className="text-lg font-medium">Métodos de envío</h2>
      {isLoadingMethods && <p className="mt-3 text-sm text-gray-500">Cargando métodos disponibles…</p>}
      {methodsError && (
        <p role="alert" className="mt-3 text-sm text-red-600">
          No se pudieron cargar los métodos de envío.
        </p>
      )}
      {!isLoadingMethods && !methodsError && methods.length === 0 && (
        <p className="mt-3 text-sm text-gray-500">No hay métodos de envío disponibles.</p>
      )}

      {methods.length > 0 && (
        <fieldset className="mt-5 grid gap-3">
          <legend className="sr-only">Selecciona un método de envío</legend>
          {methods.map((method) => (
            <label
              key={method.id}
              htmlFor={`shipping-method-${method.id}`}
              className={`flex cursor-pointer items-center justify-between gap-4 rounded-lg border p-4 ${
                selectedMethodId === method.id ? 'border-gray-800 bg-gray-50' : 'border-gray-300'
              }`}
            >
              <span className="flex items-start gap-3">
                <input
                  id={`shipping-method-${method.id}`}
                  type="radio"
                  name="shipping-method"
                  value={method.id}
                  checked={selectedMethodId === method.id}
                  disabled={isBusy}
                  onChange={() => onMethodChange(method)}
                  className="mt-1 accent-indigo-600"
                />
                <span>
                  <span className="block font-semibold">{method.name}</span>
                  <span className="block text-sm text-slate-500">{method.estimatedDelivery}</span>
                  {method.type !== 'DELIVERY' && (
                    <span className="block text-xs text-slate-500">No requiere dirección de entrega</span>
                  )}
                </span>
              </span>
              <span className="whitespace-nowrap text-sm font-medium">
                {Number(method.cost) === 0 ? 'Gratis' : `S/. ${formatCost(method.cost)}`}
              </span>
            </label>
          ))}
        </fieldset>
      )}

      {selectedMethod?.type === 'DELIVERY' && (
        <div className="mt-6 rounded-lg border border-gray-200 p-4">
          <h3 className="font-medium text-gray-900">Dirección de entrega</h3>
          {isLoadingAddresses && <p className="mt-3 text-sm text-gray-500">Cargando tus direcciones…</p>}
          {addressesError && (
            <p role="alert" className="mt-3 text-sm text-red-600">
              No se pudieron cargar tus direcciones.
            </p>
          )}
          {!isLoadingAddresses && !addressesError && addresses.length > 0 && (
            <fieldset className="mt-3 space-y-3">
              <legend className="sr-only">Selecciona una dirección</legend>
              {addresses.map((address) => (
                <label
                  key={address.id}
                  htmlFor={`shipping-address-${address.id}`}
                  className="flex cursor-pointer gap-3 rounded-md border border-gray-200 p-3"
                >
                  <input
                    id={`shipping-address-${address.id}`}
                    type="radio"
                    name="shipping-address"
                    value={address.id}
                    checked={selectedAddressId === String(address.id)}
                    disabled={isBusy}
                    onChange={() => onAddressChange(String(address.id))}
                    className="mt-1 accent-indigo-600"
                  />
                  <span className="text-sm">
                    <span className="block font-medium text-gray-900">{address.addressName}</span>
                    <span className="block text-gray-600">{address.address}</span>
                    <span className="block text-gray-500">
                      {[address.district, address.province, address.department].filter(Boolean).join(', ')}
                    </span>
                    {address.reference && <span className="block text-gray-500">Referencia: {address.reference}</span>}
                  </span>
                </label>
              ))}
            </fieldset>
          )}
          {!isLoadingAddresses && !addressesError && addresses.length === 0 && (
            <form onSubmit={onCreateAddress} className="mt-4 space-y-4">
              <p className="text-sm text-gray-600">
                Aún no tienes direcciones guardadas. Agrega una para continuar con la entrega.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {ADDRESS_FIELDS.map(({ name, label, maxLength, required = true }) => (
                  <div key={name} className={name === 'address' || name === 'reference' ? 'sm:col-span-2' : ''}>
                    <label htmlFor={`checkout-address-${name}`} className="block text-sm font-medium text-gray-700">
                      {label}
                    </label>
                    <input
                      id={`checkout-address-${name}`}
                      name={name}
                      required={required}
                      maxLength={maxLength}
                      value={addressForm[name]}
                      onChange={(event) => setAddressForm({ ...addressForm, [name]: event.target.value })}
                      className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                    />
                  </div>
                ))}
              </div>
              <button
                type="submit"
                disabled={isBusy}
                className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {isBusy ? 'Guardando…' : 'Guardar dirección y continuar'}
              </button>
            </form>
          )}
        </div>
      )}

      {isBusy && <p role="status" className="mt-3 text-sm text-gray-500">Guardando selección…</p>}
      {feedback && (
        <p
          role={feedback.type === 'error' ? 'alert' : 'status'}
          className={`mt-3 text-sm ${feedback.type === 'error' ? 'text-red-600' : 'text-green-700'}`}
        >
          {feedback.text}
        </p>
      )}
    </section>
  );
}

export default ShippingMethods;
