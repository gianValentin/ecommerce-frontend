export default function Colors({ colors = [], selectedColor, onChange }) {
  if (colors.length === 0) return null

  return (
    <fieldset>
      <legend className="text-sm font-medium text-gray-900">Color</legend>
      <div role="radiogroup" aria-label="Color" className="mt-3 flex flex-wrap gap-3">
        {colors.map((color) => (
          <button
            key={color.name}
            type="button"
            role="radio"
            aria-label={color.name}
            aria-checked={selectedColor === color.name}
            onClick={() => onChange(color.name)}
            className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-sm ${
              selectedColor === color.name
                ? 'border-indigo-600 ring-1 ring-indigo-600'
                : 'border-gray-300'
            }`}
          >
            <span
              aria-hidden="true"
              className="h-5 w-5 rounded-full border border-black/10"
              style={{ backgroundColor: color.hex ?? '#e5e7eb' }}
            />
            {color.name}
          </button>
        ))}
      </div>
    </fieldset>
  )
}
