const HtmlContent = ({ html }) => (
  <div
    className="text-sm leading-6 text-gray-700 [&_a]:text-indigo-600 [&_a]:underline [&_h1]:mb-3 [&_h1]:text-xl [&_h1]:font-semibold [&_h2]:mb-3 [&_h2]:text-lg [&_h2]:font-semibold [&_li]:ml-5 [&_ol]:list-decimal [&_p]:mb-3 [&_ul]:list-disc"
    dangerouslySetInnerHTML={{ __html: html }}
  />
)

const Descriptions = ({ product }) => {
  const detail = product?.productDetail
  const specifications = Array.isArray(detail?.especificaciones)
    ? [...detail.especificaciones].sort((first, second) => (first.orden ?? 0) - (second.orden ?? 0))
    : []
  const hasContent = Boolean(detail?.descripciones || detail?.detalleGarantia || specifications.length)

  if (!hasContent) {
    return (
      <p className="text-sm text-gray-500">
        No hay información detallada disponible para este producto.
      </p>
    )
  }

  return (
    <div className="space-y-10">
      {detail.descripciones && (
        <section aria-labelledby="product-description-heading">
          <h2 id="product-description-heading" className="mb-4 text-lg font-semibold text-gray-900">
            Descripción
          </h2>
          <HtmlContent html={detail.descripciones} />
        </section>
      )}

      {specifications.length > 0 && (
        <section aria-labelledby="product-specifications-heading">
          <h2 id="product-specifications-heading" className="mb-4 text-lg font-semibold text-gray-900">
            Especificaciones
          </h2>
          <dl className="divide-y divide-gray-200 rounded-md border border-gray-200">
            {specifications.map((specification) => (
              <div
                key={specification.id ?? `${specification.nombre}-${specification.orden}`}
                className="grid gap-1 px-4 py-3 sm:grid-cols-3 sm:gap-4"
              >
                <dt className="text-sm font-medium text-gray-700">{specification.nombre}</dt>
                <dd className="text-sm text-gray-600 sm:col-span-2">{specification.valor}</dd>
              </div>
            ))}
          </dl>
        </section>
      )}

      {detail.detalleGarantia && (
        <section aria-labelledby="product-warranty-heading">
          <h2 id="product-warranty-heading" className="mb-4 text-lg font-semibold text-gray-900">
            Garantía
          </h2>
          <HtmlContent html={detail.detalleGarantia} />
        </section>
      )}
    </div>
  )
}

export default Descriptions
