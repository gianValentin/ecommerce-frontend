"use client";

import { useState } from 'react';
import {
  useCreateSessionAddressMutation,
  useDeleteSessionAddressMutation,
  useSetSessionDefaultAddressMutation,
  useUpdateSessionAddressMutation,
} from '@/redux/feature/user/userApiSlice';

const EMPTY_ADDRESS = {
  addressName: '',
  district: '',
  province: '',
  department: '',
  address: '',
  reference: '',
};

const FIELDS = [
  { name: 'addressName', label: 'Nombre de dirección' },
  { name: 'district', label: 'Distrito' },
  { name: 'province', label: 'Provincia' },
  { name: 'department', label: 'Departamento' },
  { name: 'address', label: 'Dirección' },
  { name: 'reference', label: 'Referencia', required: false },
];

function getErrorMessage(error) {
  return error?.data?.message ?? 'No se pudo completar la operación. Inténtalo nuevamente.';
}

export default function AddressManager({ addresses = [], isLoading = false, loadError }) {
  const [createAddress, { isLoading: isCreating }] = useCreateSessionAddressMutation();
  const [updateAddress, { isLoading: isUpdating }] = useUpdateSessionAddressMutation();
  const [setDefaultAddress, { isLoading: isSettingDefault }] = useSetSessionDefaultAddressMutation();
  const [deleteAddress, { isLoading: isDeleting }] = useDeleteSessionAddressMutation();
  const [formOpen, setFormOpen] = useState(false);
  const [editingAddressId, setEditingAddressId] = useState(null);
  const [form, setForm] = useState(EMPTY_ADDRESS);
  const [confirmDeleteId, setConfirmDeleteId] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const isMutating = isCreating || isUpdating || isSettingDefault || isDeleting;

  const openNewAddressForm = () => {
    setEditingAddressId(null);
    setForm(EMPTY_ADDRESS);
    setFormOpen(true);
    setFeedback(null);
  };

  const openEditAddressForm = (address) => {
    setEditingAddressId(address.id);
    setForm({
      addressName: address.addressName ?? '',
      district: address.district ?? '',
      province: address.province ?? '',
      department: address.department ?? '',
      address: address.address ?? '',
      reference: address.reference ?? '',
    });
    setFormOpen(true);
    setFeedback(null);
  };

  const closeForm = () => {
    setFormOpen(false);
    setEditingAddressId(null);
    setForm(EMPTY_ADDRESS);
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    const payload = Object.fromEntries(
      Object.entries(form).map(([key, value]) => [key, value.trim()])
    );

    try {
      if (editingAddressId !== null) {
        await updateAddress({ addressId: editingAddressId, ...payload }).unwrap();
        setFeedback({ type: 'success', text: 'Dirección actualizada.' });
      } else {
        await createAddress(payload).unwrap();
        setFeedback({ type: 'success', text: 'Dirección agregada.' });
      }
      closeForm();
    } catch (error) {
      setFeedback({ type: 'error', text: getErrorMessage(error) });
    }
  };

  const onSetDefault = async (addressId) => {
    setFeedback(null);
    try {
      await setDefaultAddress(addressId).unwrap();
      setFeedback({ type: 'success', text: 'Dirección predeterminada actualizada.' });
    } catch (error) {
      setFeedback({ type: 'error', text: getErrorMessage(error) });
    }
  };

  const onDelete = async (addressId) => {
    setFeedback(null);
    try {
      await deleteAddress(addressId).unwrap();
      setConfirmDeleteId(null);
      setFeedback({ type: 'success', text: 'Dirección eliminada.' });
    } catch (error) {
      setFeedback({ type: 'error', text: getErrorMessage(error) });
    }
  };

  return (
    <section className="rounded-lg border border-gray-200 p-5 sm:p-7">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-gray-900">Direcciones</h2>
          <p className="mt-1 text-sm text-gray-500">
            Administra tus direcciones y elige cuál usar como predeterminada.
          </p>
        </div>
        {!formOpen && (
          <button
            type="button"
            onClick={openNewAddressForm}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
          >
            Agregar dirección
          </button>
        )}
      </div>

      {loadError && (
        <p role="alert" className="mt-5 text-sm text-red-600">
          No se pudieron cargar tus direcciones.
        </p>
      )}
      {isLoading && <p className="mt-5 text-sm text-gray-500">Cargando direcciones…</p>}
      {!isLoading && !loadError && addresses.length === 0 && !formOpen && (
        <p className="mt-5 text-sm text-gray-500">Todavía no tienes direcciones guardadas.</p>
      )}

      {addresses.length > 0 && (
        <ul className="mt-6 space-y-4">
          {addresses.map((address) => (
            <li key={address.id} className="rounded-md border border-gray-200 p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-medium text-gray-900">{address.addressName}</h3>
                    {address.isDefault && (
                      <span className="rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                        Predeterminada
                      </span>
                    )}
                  </div>
                  <address className="mt-2 space-y-1 text-sm not-italic leading-6 text-gray-600">
                    <p>{address.address}</p>
                    <p>{[address.district, address.province, address.department].filter(Boolean).join(', ')}</p>
                    {address.reference && <p>Referencia: {address.reference}</p>}
                  </address>
                </div>
                <div className="flex flex-wrap gap-3 text-sm">
                  {!address.isDefault && (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => onSetDefault(address.id)}
                      className="font-medium text-indigo-600 hover:text-indigo-500 disabled:opacity-50"
                    >
                      Usar como predeterminada
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={isMutating}
                    onClick={() => openEditAddressForm(address)}
                    className="font-medium text-gray-700 hover:text-gray-900 disabled:opacity-50"
                  >
                    Editar
                  </button>
                  {confirmDeleteId === address.id ? (
                    <>
                      <span className="text-gray-600">¿Eliminar?</span>
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => onDelete(address.id)}
                        className="font-medium text-red-600 disabled:opacity-50"
                      >
                        Confirmar
                      </button>
                      <button
                        type="button"
                        onClick={() => setConfirmDeleteId(null)}
                        className="text-gray-600"
                      >
                        Cancelar
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => setConfirmDeleteId(address.id)}
                      className="font-medium text-red-600 hover:text-red-500 disabled:opacity-50"
                    >
                      Eliminar
                    </button>
                  )}
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      {formOpen && (
        <form onSubmit={onSubmit} className="mt-6 space-y-4 rounded-md bg-gray-50 p-4">
          <h3 className="font-semibold text-gray-900">
            {editingAddressId === null ? 'Nueva dirección' : 'Editar dirección'}
          </h3>
          <div className="grid gap-4 sm:grid-cols-2">
            {FIELDS.map(({ name, label, required = true }) => (
              <div key={name} className={name === 'address' || name === 'reference' ? 'sm:col-span-2' : ''}>
                <label htmlFor={`address-${name}`} className="block text-sm font-medium text-gray-700">
                  {label}
                </label>
                <input
                  id={`address-${name}`}
                  name={name}
                  value={form[name]}
                  required={required}
                  maxLength={name === 'addressName' ? 80 : name === 'district' || name === 'province' || name === 'department' ? 100 : 255}
                  onChange={(event) => setForm({ ...form, [name]: event.target.value })}
                  className="mt-1 block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>
            ))}
          </div>
          <div className="flex gap-3">
            <button
              type="submit"
              disabled={isMutating}
              className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
            >
              {isMutating ? 'Guardando…' : 'Guardar dirección'}
            </button>
            <button
              type="button"
              disabled={isMutating}
              onClick={closeForm}
              className="rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700"
            >
              Cancelar
            </button>
          </div>
        </form>
      )}

      {feedback && (
        <p role={feedback.type === 'error' ? 'alert' : 'status'} className={`mt-4 text-sm ${feedback.type === 'error' ? 'text-red-600' : 'text-green-700'}`}>
          {feedback.text}
        </p>
      )}
    </section>
  );
}
