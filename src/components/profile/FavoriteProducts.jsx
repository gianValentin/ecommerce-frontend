'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import {
  useDeleteSessionFavoriteMutation,
  useGetSessionFavoritesQuery,
} from '@/redux/feature/user/userApiSlice'

export default function FavoriteProducts() {
  const [removeError, setRemoveError] = useState('')
  const {
    data: favorites = [],
    isLoading,
    isError,
  } = useGetSessionFavoritesQuery()
  const [deleteFavorite, { isLoading: isDeleting }] = useDeleteSessionFavoriteMutation()

  const onRemoveFavorite = async (productId) => {
    setRemoveError('')
    try {
      await deleteFavorite(productId).unwrap()
    } catch {
      setRemoveError('No se pudo quitar el producto de favoritos. Inténtalo nuevamente.')
    }
  }

  return (
    <section className="rounded-lg border border-gray-200 p-5 sm:p-7">
      <h2 className="text-lg font-semibold text-gray-900">Favoritos</h2>
      {isLoading && <p role="status" className="mt-2 text-sm text-gray-500">Cargando favoritos…</p>}
      {isError && <p role="alert" className="mt-2 text-sm text-red-600">No se pudieron cargar tus favoritos.</p>}
      {removeError && <p role="alert" className="mt-2 text-sm text-red-600">{removeError}</p>}
      {!isLoading && !isError && favorites.length === 0 && (
        <p className="mt-2 text-sm text-gray-500">No hay productos favoritos disponibles.</p>
      )}
      {favorites.length > 0 && (
        <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {favorites.map((product) => {
            const imageUrl = product.images?.find((image) => image?.url)?.url
            return (
              <li key={product.id} className="rounded-lg border border-gray-200 p-4">
                <Link href={`/pdp/${product.id}`} className="group">
                  <div className="relative aspect-square overflow-hidden rounded-md bg-gray-100">
                    {imageUrl ? (
                      <Image
                        src={imageUrl}
                        alt={product.name}
                        fill
                        sizes="(max-width: 640px) 100vw, 33vw"
                        className="object-cover group-hover:opacity-80"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gray-500">
                        Sin imagen
                      </div>
                    )}
                  </div>
                  <h3 className="mt-3 font-medium text-gray-900">{product.name}</h3>
                  <p className="mt-1 text-sm text-gray-700">
                    S/. {Number(product.price?.price ?? 0).toFixed(2)}
                  </p>
                </Link>
                <button
                  type="button"
                  onClick={() => onRemoveFavorite(product.id)}
                  disabled={isDeleting}
                  className="mt-3 text-sm font-medium text-red-600 hover:text-red-500 disabled:opacity-60"
                >
                  Quitar {product.name} de favoritos
                </button>
              </li>
            )
          })}
        </ul>
      )}
    </section>
  )
}
