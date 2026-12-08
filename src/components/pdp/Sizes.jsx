export default function Sizes({ sizes = [], selectedSize, onChange }) {
  if (sizes.length === 0) return null

  return (
    <fieldset className="mt-6">
      <legend className="text-sm font-medium text-gray-900">Talla</legend>
      <div role="radiogroup" aria-label="Talla" className="mt-3 flex flex-wrap gap-2">
        {sizes.map((size) => (
          <button
            key={size.name}
            type="button"
            role="radio"
            aria-label={`Talla ${size.name}`}
            aria-checked={selectedSize === size.name}
            disabled={!size.available}
            onClick={() => onChange(size.name)}
            className={`min-w-12 rounded-md border px-3 py-2 text-sm font-medium uppercase ${
              selectedSize === size.name
                ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                : 'border-gray-300 text-gray-700'
            } disabled:cursor-not-allowed disabled:opacity-40`}
          >
            {size.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
