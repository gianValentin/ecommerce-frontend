'use client';

function getPageItems(page, totalPages) {
  const pages = new Set([1, totalPages, page - 1, page, page + 1]);
  const sortedPages = [...pages]
    .filter((candidate) => candidate >= 1 && candidate <= totalPages)
    .sort((first, second) => first - second);

  const items = [];
  let previousPage = 0;
  for (const currentPage of sortedPages) {
    if (currentPage - previousPage > 1) items.push('ellipsis');
    items.push(currentPage);
    previousPage = currentPage;
  }
  return items;
}

export default function ProductPagination({
  page,
  totalPages,
  onPageChange,
  disabled = false,
}) {
  if (totalPages <= 1) return null;

  const items = getPageItems(page, totalPages);

  return (
    <nav aria-label="Paginación de productos" className="mt-12 border-t border-gray-200 pt-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => onPageChange(page - 1)}
          disabled={disabled || page <= 1}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Anterior
        </button>

        <ul className="flex items-center gap-1">
          {items.map((item, index) =>
            item === 'ellipsis' ? (
              <li key={`ellipsis-${index}`} className="px-2 text-sm text-gray-400" aria-hidden="true">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  onClick={() => onPageChange(item)}
                  disabled={disabled}
                  aria-label={`Ir a la página ${item}`}
                  aria-current={item === page ? 'page' : undefined}
                  className={`min-w-9 rounded-md px-2 py-2 text-sm font-medium disabled:cursor-not-allowed disabled:opacity-50 ${
                    item === page
                      ? 'bg-indigo-600 text-white'
                      : 'text-gray-700 hover:bg-gray-50'
                  }`}
                >
                  {item}
                </button>
              </li>
            ),
          )}
        </ul>

        <button
          type="button"
          onClick={() => onPageChange(page + 1)}
          disabled={disabled || page >= totalPages}
          className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-50"
        >
          Siguiente
        </button>
      </div>
    </nav>
  );
}
