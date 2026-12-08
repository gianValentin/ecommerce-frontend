'use client'

import { useState } from 'react'
import { StarIcon } from '@heroicons/react/24/solid'
import { useDispatch, useSelector } from 'react-redux'
import { OPEN_LOGIN } from '@/constans/status'
import { setModalAuthStatus } from '@/redux/feature/auth/authSlice'
import {
  useCreateProductReviewMutation,
  useGetProductReviewsQuery,
} from '@/redux/feature/product/productApiSlice'
import { selectUserSession } from '@/redux/feature/user/userSlice'

function formatReviewDate(value) {
  if (!value) return ''
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleDateString('es-PE')
}

function RatingStars({ rating, label }) {
  return (
    <span role="img" className="inline-flex items-center gap-0.5" aria-label={label}>
      {[1, 2, 3, 4, 5].map((star) => (
        <StarIcon
          key={star}
          aria-hidden="true"
          className={`h-4 w-4 ${star <= rating ? 'text-amber-400' : 'text-gray-200'}`}
        />
      ))}
    </span>
  )
}

export default function Reviews({ product }) {
  const dispatch = useDispatch()
  const userSession = useSelector(selectUserSession)
  const role = useSelector((state) => state.auth.role)
  const [rating, setRating] = useState(5)
  const [reviewText, setReviewText] = useState('')
  const [feedback, setFeedback] = useState('')
  const [errorMessage, setErrorMessage] = useState('')
  const {
    data: reviews = [],
    isLoading,
    isError,
  } = useGetProductReviewsQuery(product?.id, { skip: product?.id == null })
  const [createReview, { isLoading: isSubmitting }] = useCreateProductReviewMutation()

  const onSubmitReview = async (event) => {
    event.preventDefault()
    if (!userSession || role !== 'USER') return

    setFeedback('')
    setErrorMessage('')
    try {
      await createReview({
        productId: product.id,
        rating,
        review: reviewText.trim(),
      }).unwrap()
      setReviewText('')
      setRating(5)
      setFeedback('Gracias por compartir tu valoración.')
    } catch (requestError) {
      setErrorMessage(requestError?.status === 409
        ? 'Ya registraste una valoración para este producto.'
        : 'No se pudo enviar tu valoración. Inténtalo nuevamente.')
    }
  }

  return (
    <section aria-label="Opiniones y envío de valoración" className="mt-6">
      <div id="product-reviews" className="mt-6 space-y-5">
        <h4 className="text-base font-semibold text-gray-900">Opiniones de clientes</h4>
        {isLoading && <p role="status" className="text-sm text-gray-500">Cargando valoraciones…</p>}
        {isError && <p role="alert" className="text-sm text-red-600">No se pudieron cargar las valoraciones.</p>}
        {!isLoading && !isError && reviews.length === 0 && (
          <p className="text-sm text-gray-500">Este producto todavía no tiene valoraciones.</p>
        )}
        {reviews.length > 0 && (
          <ul className="divide-y divide-gray-200">
            {reviews.map((item) => {
              const date = formatReviewDate(item.createAt)
              return (
                <li key={item.id} className="py-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="font-medium text-gray-900">{item.username}</p>
                    {date && (
                      <time dateTime={item.createAt} className="text-xs text-gray-500">
                        {date}
                      </time>
                    )}
                  </div>
                  <RatingStars rating={item.rating} label={`${item.rating} de 5 estrellas`} />
                  <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-gray-700">{item.review}</p>
                </li>
              )
            })}
          </ul>
        )}
      </div>

      {!userSession ? (
        <div className="mt-6 border-t border-gray-200 pt-5">
          <p className="text-sm text-gray-600">Inicia sesión como cliente para valorar este producto.</p>
          <button
            type="button"
            onClick={() => dispatch(setModalAuthStatus(OPEN_LOGIN))}
            className="mt-2 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Iniciar sesión
          </button>
        </div>
      ) : role === 'USER' ? (
        <form onSubmit={onSubmitReview} className="mt-6 space-y-4 border-t border-gray-200 pt-5">
          <h4 className="font-semibold text-gray-900">Deja tu valoración</h4>
          <fieldset>
            <legend className="mb-2 text-sm font-medium text-gray-700">Clasificación</legend>
            <div role="radiogroup" aria-label="Clasificación" className="flex items-center gap-1">
              {[1, 2, 3, 4, 5].map((value) => (
                <button
                  key={value}
                  type="button"
                  role="radio"
                  aria-label={`${value} ${value === 1 ? 'estrella' : 'estrellas'}`}
                  aria-checked={rating === value}
                  onClick={() => setRating(value)}
                  className="rounded p-1 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                >
                  <StarIcon
                    aria-hidden="true"
                    className={`h-6 w-6 ${value <= rating ? 'text-amber-400' : 'text-gray-300'}`}
                  />
                </button>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="product-review" className="mb-1 block text-sm font-medium text-gray-700">
              Reseña
            </label>
            <textarea
              id="product-review"
              value={reviewText}
              onChange={(event) => setReviewText(event.target.value)}
              required
              maxLength={2000}
              rows={4}
              className="block w-full rounded-md border border-gray-300 px-3 py-2 text-sm shadow-sm focus:border-indigo-500 focus:outline-none focus:ring-1 focus:ring-indigo-500"
            />
          </div>
          <button
            type="submit"
            disabled={isSubmitting || !reviewText.trim()}
            className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {isSubmitting ? 'Enviando…' : 'Enviar valoración'}
          </button>
          {feedback && <p role="status" className="text-sm text-green-700">{feedback}</p>}
          {errorMessage && <p role="alert" className="text-sm text-red-600">{errorMessage}</p>}
        </form>
      ) : (
        <p className="mt-6 border-t border-gray-200 pt-5 text-sm text-gray-500">
          Solo los clientes con rol USER pueden valorar productos.
        </p>
      )}
    </section>
  )
}
