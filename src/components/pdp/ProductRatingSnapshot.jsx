'use client'

import { StarIcon } from '@heroicons/react/24/solid'
import { useGetProductReviewsQuery } from '@/redux/feature/product/productApiSlice'

export default function ProductRatingSnapshot({ product }) {
  const { data: reviews = [] } = useGetProductReviewsQuery(
    product?.id,
    { skip: product?.id == null }
  )
  const average = Number(product?.ratingSnapshot ?? 0)
  const roundedAverage = Math.round(average)

  return (
    <div aria-label="Clasificación promedio del producto" className="mt-4">
      <h3 className="sr-only">Clasificación promedio</h3>
      <div className="flex items-center gap-2">
        <span
          role="img"
          aria-label={`${average.toFixed(2)} de 5 estrellas`}
          className="inline-flex items-center gap-0.5"
        >
          {[1, 2, 3, 4, 5].map((star) => (
            <StarIcon
              key={star}
              aria-hidden="true"
              className={`h-4 w-4 ${star <= roundedAverage ? 'text-amber-400' : 'text-gray-200'}`}
            />
          ))}
        </span>
        <p className="text-sm font-medium text-gray-700">{average.toFixed(2)} de 5</p>
        <a
          href="#product-reviews"
          className="text-sm font-medium text-indigo-600 hover:text-indigo-500"
        >
          {reviews.length} {reviews.length === 1 ? 'valoración' : 'valoraciones'}
        </a>
      </div>
    </div>
  )
}
