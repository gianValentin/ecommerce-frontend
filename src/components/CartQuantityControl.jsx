"use client";

export default function CartQuantityControl({
  amount,
  availableStock,
  productName,
  label = 'Cantidad',
  disabled = false,
  onChange,
}) {
  const hasKnownStock = Number.isFinite(availableStock);
  const decrementDisabled = disabled || amount <= 1;
  const incrementDisabled = disabled || (hasKnownStock && amount >= availableStock);

  return (
    <div className="mt-2 inline-flex items-center gap-2" role="group" aria-label={`Cantidad de ${productName}`}>
      <button
        type="button"
        aria-label={`Disminuir cantidad de ${productName}`}
        disabled={decrementDisabled}
        onClick={() => onChange(amount - 1)}
        className="inline-flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span aria-hidden="true">−</span>
      </button>
      <span className="min-w-20 text-center text-sm text-gray-600" aria-live="polite">
        {label}: {amount}
      </span>
      <button
        type="button"
        aria-label={`Aumentar cantidad de ${productName}`}
        disabled={incrementDisabled}
        onClick={() => onChange(amount + 1)}
        className="inline-flex h-8 w-8 items-center justify-center rounded border border-gray-300 text-gray-700 hover:bg-gray-100 disabled:cursor-not-allowed disabled:opacity-50"
      >
        <span aria-hidden="true">+</span>
      </button>
    </div>
  );
}
