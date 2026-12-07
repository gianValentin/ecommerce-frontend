'use client'

import { useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { useDispatch, useSelector } from 'react-redux'
import { OPEN_LOGIN } from '@/constans/status'
import { setModalAuthStatus } from '@/redux/feature/auth/authSlice'
import {
  NEW_CART_SESSION_ID,
  useAddToCartMutation,
  useLazyGetSingleCartQuery,
} from '@/redux/feature/cart/cartApiSlice'
import { replaceCart, selectCart } from '@/redux/feature/cart/cartSlice'
import { selectUserSession } from '@/redux/feature/user/userSlice'
import { useGetSessionFavoritesQuery } from '@/redux/feature/user/userApiSlice'

function getCartQuantity(cart, productId) {
  return (cart?.entries ?? [])
    .filter((entry) => String(entry.product?.id) === String(productId))
    .reduce((quantity, entry) => quantity + Number(entry.amount ?? 0), 0)
}

export default function CartFavoriteProducts({ cartIsUpdating = false }) {
  const dispatch = useDispatch()
  const cart = useSelector(selectCart)
  const userSession = useSelector(selectUserSession)
  const cartInitialization = useRef(null)
  const [isInitializingCart, setIsInitializingCart] = useState(false)
  const [addingProductId, setAddingProductId] = useState(null)
  const [feedback, setFeedback] = useState('')
  const [error, setError] = useState('')
  const {
    data: favorites = [],
    isLoading: isLoadingFavorites,
    isError: hasFavoritesError,
  } = useGetSessionFavoritesQuery(undefined, { skip: !userSession })
  const [addToCart] = useAddToCartMutation()
  const [triggerGetSingleCart] = useLazyGetSingleCartQuery()

  const getActiveCart = async () => {
    if (cart?.id) return cart

    if (!cartInitialization.current) {
      setIsInitializingCart(true)
      cartInitialization.current = triggerGetSingleCart(NEW_CART_SESSION_ID)
        .unwrap()
        .then((newCart) => {
          dispatch(replaceCart(newCart))
          return newCart
        })
        .finally(() => {
          cartInitialization.current = null
          setIsInitializingCart(false)
        })
    }

    return cartInitialization.current
  }

  const onAddToCart = async (product) => {
    if (!userSession) {
      dispatch(setModalAuthStatus(OPEN_LOGIN))
      return
    }

    if (addingProductId !== null || cartIsUpdating) return

    const currentQuantity = getCartQuantity(cart, product.id)
    if (Number.isFinite(product.availableStock) && currentQuantity >= product.availableStock) {
      setError(`${product.name} no tiene unidades disponibles para agregar.`)
      setFeedback('')
      return
    }

    setAddingProductId(product.id)
    setError('')
    setFeedback('')

    try {
      const activeCart = await getActiveCart()
      const updatedCart = await addToCart({
        amount: 1,
        productCode: product.code,
        cartId: activeCart.id,
      }).unwrap()
      dispatch(replaceCart(updatedCart))
      setFeedback(`${product.name} se agregó al carrito.`)
    } catch (requestError) {
      setError(requestError?.status === 409
        ? `No hay suficiente stock disponible de ${product.name}.`
        : 'No se pudo agregar el producto. Inténtalo nuevamente.')
    } finally {
      setAddingProductId(null)
    }
  }

  return (
    <section
      aria-label="Productos favoritos"
      className="mt-10 border-t border-gray-200 pt-8"
    >
      <h2 className="text-xl font-semibold text-gray-900">Tus productos favoritos</h2>

      {!userSession ? (
        <div className="mt-3">
          <p className="text-sm text-gray-600">Inicia sesión para ver tus productos favoritos y agregarlos al carrito.</p>
          <button
            type="button"
            onClick={() => dispatch(setModalAuthStatus(OPEN_LOGIN))}
            className="mt-3 text-sm font-medium text-indigo-600 hover:text-indigo-500"
          >
            Iniciar sesión
          </button>
        </div>
      ) : (
        <>
          {isLoadingFavorites && <p role="status" className="mt-3 text-sm text-gray-500">Cargando favoritos…</p>}
          {hasFavoritesError && (
            <p role="alert" className="mt-3 text-sm text-red-600">No se pudieron cargar tus favoritos.</p>
          )}
          {!isLoadingFavorites && !hasFavoritesError && favorites.length === 0 && (
            <p className="mt-3 text-sm text-gray-500">Todavía no tienes productos favoritos.</p>
          )}
          {favorites.length > 0 && (
            <ul className="mt-5 grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {favorites.map((product) => {
                const imageUrl = product.images?.find((image) => image?.url)?.url
                const quantityInCart = getCartQuantity(cart, product.id)
                const outOfStock = Number.isFinite(product.availableStock)
                  && quantityInCart >= product.availableStock
                const isAdding = String(addingProductId) === String(product.id)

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
                            Imagen no disponible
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
                      onClick={() => onAddToCart(product)}
                      disabled={isInitializingCart || addingProductId !== null || cartIsUpdating || outOfStock}
                      className="mt-4 w-full rounded-md bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {isAdding ? 'Agregando…' : outOfStock ? 'Sin stock disponible' : 'Agregar al carrito'}
                    </button>
                    {quantityInCart > 0 && (
                      <p className="mt-2 text-xs text-gray-500">
                        Ya tienes {quantityInCart} en el carrito; al agregar se sumará una unidad.
                      </p>
                    )}
                  </li>
                )
              })}
            </ul>
          )}
          {feedback && <p role="status" className="mt-4 text-sm text-green-700">{feedback}</p>}
          {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        </>
      )}
    </section>
  )
}
