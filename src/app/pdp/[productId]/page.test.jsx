import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import Pdp from './page'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import { useAddToCartMutation, useLazyGetSingleCartQuery } from '@/redux/feature/cart/cartApiSlice'

var mockProduct

jest.mock('next/navigation', () => ({
  useParams: () => ({ productId: 'product-1' }),
}))

jest.mock('@/redux/feature/product/productApiSlice', () => ({
  useGetSingleProductQuery: () => ({ data: mockProduct, isSuccess: true }),
}))

jest.mock('@/redux/feature/cart/cartApiSlice', () => ({
  NEW_CART_SESSION_ID: 'new',
  useAddToCartMutation: jest.fn(),
  useLazyGetSingleCartQuery: jest.fn(),
}))

jest.mock('@/components/pdp/Galery', () => () => null)
jest.mock('@/components/pdp/Breadcrumb', () => () => null)
jest.mock('@/components/pdp/Price', () => () => null)
jest.mock('@/components/pdp/Reviews', () => () => null)
jest.mock('@/components/pdp/Count', () => () => null)
jest.mock('@/components/pdp/Descriptions', () => () => null)

describe('product detail cart flow', () => {
  const addToCart = jest.fn()
  const initializeCart = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    mockProduct = {
      id: 'product-1',
      code: 'SKU-001',
      name: 'Producto de prueba',
      images: [],
      availableStock: 10,
    }
    useAddToCartMutation.mockReturnValue([addToCart, { isLoading: false }])
    useLazyGetSingleCartQuery.mockReturnValue([initializeCart, { isLoading: false }])
  })

  it('creates or loads a cart before adding the first product', async () => {
    const user = userEvent.setup()
    initializeCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-created' }) })
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-created', entries: [] }) })

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 2, cart: null, status: 'idle' } },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar' }))
    })

    expect(initializeCart).toHaveBeenCalledWith('new')
    expect(addToCart).toHaveBeenCalledWith({
      amount: 2,
      productCode: 'SKU-001',
      cartId: 'cart-created',
    })
  })

  it('reuses the current cart without creating another one', async () => {
    const user = userEvent.setup()
    addToCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-existing', entries: [] }) })

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 1, cart: { id: 'cart-existing' }, status: 'idle' } },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Agregar' }))
    })

    expect(initializeCart).not.toHaveBeenCalled()
    expect(addToCart).toHaveBeenCalledWith(expect.objectContaining({ cartId: 'cart-existing' }))
  })

  it('disables adding and displays an unavailable state when stock is zero', () => {
    mockProduct = { ...mockProduct, availableStock: 0 }

    renderWithProviders(<Pdp />)

    expect(screen.getByText('Agotado')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled()
  })

  it('prevents adding a quantity greater than available stock', () => {
    mockProduct = { ...mockProduct, availableStock: 2 }

    renderWithProviders(<Pdp />, {
      preloadedState: { cart: { amount: 3, cart: { id: 'cart-existing' }, status: 'idle' } },
    })

    expect(screen.getByText('Solo quedan 2 unidades disponibles.')).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Agregar' })).toBeDisabled()
  })
})
