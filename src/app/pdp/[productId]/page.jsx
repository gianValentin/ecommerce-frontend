"use client";

import Galery from '@/components/pdp/Galery';
import { useParams } from 'next/navigation';
import Breadcrumb from '@/components/pdp/Breadcrumb';
import Price from '@/components/pdp/Price';
import ProductRatingSnapshot from '@/components/pdp/ProductRatingSnapshot';
import Reviews from '@/components/pdp/Reviews';
import Count from '@/components/pdp/Count';
import Descriptions from '@/components/pdp/Descriptions';
import StockAvailability from '@/components/product/StockAvailability';
import { useDispatch, useSelector } from 'react-redux';
import { useRef, useState } from 'react';
import { useGetSingleProductQuery } from '@/redux/feature/product/productApiSlice';
import { NEW_CART_SESSION_ID, useAddToCartMutation, useLazyGetSingleCartQuery } from '@/redux/feature/cart/cartApiSlice';
import { selectAmount, selectCart, replaceCart, setCart } from '@/redux/feature/cart/cartSlice';
import { selectUserSession } from '@/redux/feature/user/userSlice';
import {
  useAddSessionFavoriteMutation,
  useDeleteSessionFavoriteMutation,
  useGetSessionFavoritesQuery,
} from '@/redux/feature/user/userApiSlice';
import { setModalAuthStatus } from '@/redux/feature/auth/authSlice';
import { OPEN_LOGIN } from '@/constans/status';
import Colors from '@/components/pdp/Colors';
import Sizes from '@/components/pdp/Sizes';
import useProductVariantSelection from '@/hooks/useProductVariantSelection';

export default function Pdp() {
  const params = useParams()
  const dispatch = useDispatch()
  const cartInitialization = useRef(null)
  const [isInitializingCart, setIsInitializingCart] = useState(false)
  const [cartError, setCartError] = useState('')

  const amount = useSelector(selectAmount)
  const cart = useSelector(selectCart)
  const userSession = useSelector(selectUserSession)

  const {
    data: product,
    isLoading,
    isSuccess,
    isError,
    error
  } = useGetSingleProductQuery(params.productId);
  const {
    colors,
    hasVariants,
    onSelectColor,
    onSelectSize,
    requiresSelection: variantSelectionRequired,
    selectedColor,
    selectedProduct,
    selectedSize,
    sizes,
    variants,
  } = useProductVariantSelection(product)
  const quantityProduct = selectedProduct ?? product
  const galleryProduct = selectedProduct?.images?.length ? selectedProduct : product
  const hasStockInformation = Number.isFinite(quantityProduct?.availableStock)
  const productOutOfStock = !variantSelectionRequired
    && hasStockInformation
    && quantityProduct.availableStock <= 0
  const requestedAmountExceedsStock = !variantSelectionRequired
    && hasStockInformation
    && amount > quantityProduct.availableStock
  const [addToCart, { isLoading: isLoadingCart }] = useAddToCartMutation()
  const [triggerGetSingleCart] = useLazyGetSingleCartQuery()
  const { data: favorites = [], isLoading: isLoadingFavorites } = useGetSessionFavoritesQuery(
    undefined,
    { skip: !userSession }
  )
  const [addFavorite, { isLoading: isAddingFavorite }] = useAddSessionFavoriteMutation()
  const [deleteFavorite, { isLoading: isDeletingFavorite }] = useDeleteSessionFavoriteMutation()
  const [favoriteError, setFavoriteError] = useState('')
  const isFavorite = favorites.some((favorite) => String(favorite.id) === String(product?.id))
  const isUpdatingFavorite = isAddingFavorite || isDeletingFavorite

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

  const onAddToCartClick = async (productCode) => {
    if (!productCode) {
      setCartError('No se encontró el código del producto.')
      return
    }
    if (variantSelectionRequired) {
      setCartError('Selecciona el color y la talla del producto.')
      return
    }
    if (productOutOfStock) {
      setCartError('Este producto está agotado.')
      return
    }
    if (requestedAmountExceedsStock) {
      setCartError(`Solo quedan ${quantityProduct.availableStock} unidades disponibles.`)
      return
    }

    setCartError('')
    try {
      const activeCart = await getActiveCart()
      const res = await addToCart({ amount, productCode, cartId: activeCart.id }).unwrap()
      dispatch(setCart(res))
    } catch (error) {
      console.error("Error add to cart", error);
      setCartError(error?.status === 409
        ? 'El stock cambió. Revisa la disponibilidad antes de volver a intentarlo.'
        : 'No se pudo agregar el producto. Inténtalo nuevamente.')
    }
  }

  const onFavoriteClick = async () => {
    if (!userSession) {
      dispatch(setModalAuthStatus(OPEN_LOGIN))
      return
    }

    if (!product?.id) return

    setFavoriteError('')
    try {
      if (isFavorite) {
        await deleteFavorite(product.id).unwrap()
      } else {
        await addFavorite(product.id).unwrap()
      }
    } catch {
      setFavoriteError('No se pudo actualizar tu lista de favoritos. Inténtalo nuevamente.')
    }
  }

  let content;
  if (isLoading) {
    content = <p>Cargando...</p>
  } else if (isSuccess) {
    content = (
      <div className="bg-white">
        <div className="pt-6">

          {/* Breadcrumb */}
          <Breadcrumb product={product} />

          <div className="mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8 lg:pb-24">
            <div className="grid items-start gap-8 lg:grid-cols-[6fr_4fr] lg:gap-12">
              <div>
                {galleryProduct?.images && <Galery product={galleryProduct} />}
              </div>

              <section aria-label="Opciones de compra">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <h1 className="text-2xl font-bold tracking-tight text-gray-900 sm:text-3xl">
                    {product.name}
                  </h1>
                  <button
                    type="button"
                    onClick={onFavoriteClick}
                    disabled={isLoadingFavorites || isUpdatingFavorite}
                    aria-pressed={isFavorite}
                    aria-label={isFavorite ? 'Quitar de favoritos' : 'Guardar en favoritos'}
                    className="self-start rounded-md border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-60 sm:self-auto"
                  >
                    {isUpdatingFavorite
                      ? 'Actualizando…'
                      : isFavorite
                        ? '♥ En favoritos'
                        : '♡ Guardar en favoritos'}
                  </button>
                </div>
                {favoriteError && <p role="alert" className="mt-2 text-sm text-red-600">{favoriteError}</p>}
                <Price product={selectedProduct ?? product} />
                <ProductRatingSnapshot product={product} />
                <StockAvailability
                  availableStock={quantityProduct?.availableStock}
                  className="mt-4"
                />

                <form className="mt-8">
                  <Colors
                    colors={colors}
                    selectedColor={selectedColor}
                    onChange={(color) => {
                      onSelectColor(color)
                      setCartError('')
                    }}
                  />
                  <Sizes
                    sizes={sizes}
                    selectedSize={selectedSize}
                    onChange={(size) => {
                      onSelectSize(size)
                      setCartError('')
                    }}
                  />
                  {hasVariants && variants.length === 0 && (
                    <p role="alert" className="mt-4 text-sm text-red-600">
                      No hay variantes disponibles para este producto.
                    </p>
                  )}

                  <Count product={quantityProduct} />
                  {requestedAmountExceedsStock && (
                    <p role="alert" className="mt-3 text-sm text-amber-700">
                      Solo quedan {quantityProduct.availableStock} unidades disponibles.
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={isInitializingCart || isLoadingCart || variantSelectionRequired || productOutOfStock || requestedAmountExceedsStock}
                    aria-busy={isInitializingCart || isLoadingCart}
                    className="
                      mt-10
                      flex w-full
                      items-center
                      justify-center
                      rounded-md
                      border
                      border-transparent
                      bg-indigo-600
                      px-8
                      py-3
                      text-base
                      font-medium
                      text-white
                      hover:bg-indigo-700
                      focus:outline-none
                      focus:ring-2
                      focus:ring-indigo-500
                      focus:ring-offset-2"
                    onClick={() => onAddToCartClick((selectedProduct ?? product).code)}
                  >
                    {isInitializingCart || isLoadingCart ? 'Agregando…' : 'Agregar'}
                  </button>
                  {cartError && <p role="alert" className="mt-3 text-sm text-red-600">{cartError}</p>}
                </form>
              </section>
            </div>

            <section aria-label="Información del producto" className="mt-12 border-t border-gray-200 pt-8">
              <div className="mt-8 ">
                <Descriptions product={product} />
                <Reviews product={product} />
              </div>
            </section>
          </div>
        </div>
      </div>
    )
  } else if (isError) {
    content = <p>{error.error}</p>
  }

  return content
}
