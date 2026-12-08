import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import CartFavoriteProducts from './CartFavoriteProducts'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import {
  useAddToCartMutation,
  useLazyGetSingleCartQuery,
} from '@/redux/feature/cart/cartApiSlice'
import { useGetSessionFavoritesQuery } from '@/redux/feature/user/userApiSlice'

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => {
    const imageProps = { ...props }
    delete imageProps.fill
    delete imageProps.sizes
    return require('react').createElement('img', imageProps)
  },
}))

jest.mock('next/link', () => ({
  __esModule: true,
  default: ({ href, children, ...props }) => require('react').createElement('a', { href, ...props }, children),
}))

jest.mock('@/redux/feature/cart/cartApiSlice', () => ({
  NEW_CART_SESSION_ID: 'new',
  useAddToCartMutation: jest.fn(),
  useLazyGetSingleCartQuery: jest.fn(),
}))

jest.mock('@/redux/feature/user/userApiSlice', () => ({
  useGetSessionFavoritesQuery: jest.fn(),
}))

const favorite = {
  id: 42,
  code: 'SKU-42',
  name: 'Producto favorito',
  availableStock: 5,
  price: { price: 39.9 },
  images: [],
}

describe('CartFavoriteProducts', () => {
  const addToCart = jest.fn()
  const getSingleCart = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useAddToCartMutation.mockReturnValue([addToCart, { isLoading: false }])
    useLazyGetSingleCartQuery.mockReturnValue([getSingleCart])
    useGetSessionFavoritesQuery.mockReturnValue({ data: [favorite], isLoading: false, isError: false })
  })

  it('asks a guest to sign in and does not request favorites', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<CartFavoriteProducts />)

    expect(useGetSessionFavoritesQuery).toHaveBeenCalledWith(undefined, { skip: true })
    await act(async () => user.click(screen.getByRole('button', { name: 'Iniciar sesión' })))

    expect(store.getState().auth.modal_auth_status).toBe('open_login')
    expect(addToCart).not.toHaveBeenCalled()
  })

  it('adds one unit to the existing cart and keeps the mini-cart closed', async () => {
    const user = userEvent.setup()
    const existingCart = {
      id: 'cart-1',
      entries: [{ id: 'entry-1', amount: 2, product: { id: 42, code: 'SKU-42' } }],
    }
    const updatedCart = {
      ...existingCart,
      entries: [{ ...existingCart.entries[0], amount: 3 }],
    }
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve(updatedCart) })
    const { store } = renderWithProviders(<CartFavoriteProducts />, {
      preloadedState: {
        cart: { amount: 1, cart: existingCart, status: 'idle' },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    })

    expect(addToCart).toHaveBeenCalledWith({
      amount: 1,
      productCode: 'SKU-42',
      cartId: 'cart-1',
    })
    expect(getSingleCart).not.toHaveBeenCalled()
    expect(store.getState().cart.cart).toEqual(updatedCart)
    expect(store.getState().cart.status).toBe('closed')
    expect(screen.getByRole('status')).toHaveTextContent('Producto favorito se agregó al carrito.')
  })

  it('requires a variant and adds its SKU from the cart favorites section', async () => {
    const user = userEvent.setup()
    const productWithVariants = {
      ...favorite,
      availableStock: 5,
      variants: [
        {
          id: 43,
          code: 'VAR43',
          color: 'Azul',
          colorHex: '#2563eb',
          size: 'M',
          availableStock: 3,
          price: { price: 39.9 },
        },
        {
          id: 44,
          code: 'VAR44',
          color: 'Rojo',
          colorHex: '#dc2626',
          size: 'L',
          availableStock: 2,
          price: { price: 39.9 },
        },
      ],
    }
    useGetSessionFavoritesQuery.mockReturnValue({
      data: [productWithVariants],
      isLoading: false,
      isError: false,
    })
    addToCart.mockReturnValue({
      unwrap: () => Promise.resolve({ id: 'cart-1', entries: [] }),
    })
    renderWithProviders(<CartFavoriteProducts />, {
      preloadedState: {
        cart: { amount: 1, cart: { id: 'cart-1', entries: [] }, status: 'idle' },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    expect(screen.getByRole('button', { name: 'Elige color y talla' })).toBeDisabled()
    await act(async () => user.click(screen.getByRole('radio', { name: 'Azul' })))
    await act(async () => user.click(screen.getByRole('button', { name: 'Agregar al carrito' })))

    expect(addToCart).toHaveBeenCalledWith({
      amount: 1,
      productCode: 'VAR43',
      cartId: 'cart-1',
    })
  })

  it('initializes a cart before adding a favorite when no cart exists', async () => {
    const user = userEvent.setup()
    const newCart = { id: 'cart-created', entries: [] }
    const updatedCart = {
      id: 'cart-created',
      entries: [{ id: 'entry-1', amount: 1, product: { id: 42, code: 'SKU-42' } }],
    }
    getSingleCart.mockReturnValue({ unwrap: () => Promise.resolve(newCart) })
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve(updatedCart) })

    renderWithProviders(<CartFavoriteProducts />, {
      preloadedState: {
        cart: { amount: 1, cart: null, status: 'idle' },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    })

    expect(getSingleCart).toHaveBeenCalledWith('new')
    expect(addToCart).toHaveBeenCalledWith({
      amount: 1,
      productCode: 'SKU-42',
      cartId: 'cart-created',
    })
  })

  it('disables adding when all available units are already in the cart', () => {
    renderWithProviders(<CartFavoriteProducts />, {
      preloadedState: {
        cart: {
          amount: 1,
          cart: {
            id: 'cart-1',
            entries: [{ id: 'entry-1', amount: 5, product: { id: 42 } }],
          },
          status: 'idle',
        },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    expect(screen.getByRole('button', { name: 'Sin stock disponible' })).toBeDisabled()
  })

  it('shows a stock message when the server rejects an add request', async () => {
    const user = userEvent.setup()
    addToCart.mockReturnValue({ unwrap: () => Promise.reject({ status: 409 }) })
    renderWithProviders(<CartFavoriteProducts />, {
      preloadedState: {
        cart: { amount: 1, cart: { id: 'cart-1', entries: [] }, status: 'idle' },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar al carrito' }))
    })

    expect(screen.getByRole('alert')).toHaveTextContent('No hay suficiente stock disponible')
  })

  it('disables adding while cart quantity updates are pending', () => {
    renderWithProviders(<CartFavoriteProducts cartIsUpdating />, {
      preloadedState: {
        user: { userSession: { id: 'user-1' }, status: 'idle' },
      },
    })

    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled()
  })
})
