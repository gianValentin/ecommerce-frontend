export default function StockAvailability({ availableStock, className = '' }) {
  if (!Number.isFinite(availableStock)) return null

  const unavailable = availableStock <= 0
  const label = unavailable
    ? 'Agotado'
    : availableStock === 1
      ? 'Última unidad disponible'
      : `${availableStock} disponibles`

  return (
    <span
      role="status"
      className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium ${
        unavailable ? 'bg-red-50 text-red-700' : 'bg-emerald-50 text-emerald-700'
      } ${className}`}
    >
      {label}
    </span>
  )
}
