import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import PaymentDetails from './PaymentDetails'
import { usePlaceOrderMutation } from '@/redux/feature/order/orderApiSlice'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

const mockPush = jest.fn()

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: mockPush }),
}))

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => require('react').createElement('img', props),
}))

jest.mock('@/redux/feature/order/orderApiSlice', () => ({
  usePlaceOrderMutation: jest.fn(),
}))

describe('PaymentDetails stock conflict handling', () => {
  const placeOrder = jest.fn()
  const cart = {
    id: 'cart-1',
    subTotal: 120,
    total: 120,
    shippingMethodId: 'STORE_PICKUP',
    shippingMethodName: 'Recojo en tienda',
    shippingMethodType: 'PICKUP',
    shippingCost: 0,
    entries: [{
      id: 4,
      amount: 3,
      total: 120,
      product: { id: 8, name: 'Producto de prueba', images: [] },
    }],
  }

  beforeEach(() => {
    jest.clearAllMocks()
    usePlaceOrderMutation.mockReturnValue([placeOrder])
    jest.spyOn(console, 'error').mockImplementation(() => {})
  })

  afterEach(() => {
    jest.restoreAllMocks()
  })

  it('keeps the cart and offers a review link when the order returns 409', async () => {
    const user = userEvent.setup()
    placeOrder.mockReturnValue({
      unwrap: () => Promise.reject({
        status: 409,
        data: { code: '409 CONFLICT', message: 'Insufficient stock for product 8' },
      }),
    })
    const { store } = renderWithProviders(<PaymentDetails />, {
      preloadedState: {
        user: { userSession: { email: 'ana@example.com', firstname: 'Ana', lastname: 'Lopez' }, status: 'idle' },
        cart: { amount: 3, cart, status: 'idle' },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Realizar Pedido' }))
    })

    expect(await screen.findByRole('alert')).toHaveTextContent(
      'El stock cambió mientras preparabas la compra. Revisa tu carrito y vuelve a intentarlo.',
    )
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Revisar carrito' }))
    })
    expect(mockPush).toHaveBeenCalledWith('/cart')
    expect(store.getState().cart.cart).toEqual(cart)
  })

  it('prevents placing an order until a shipping method is saved', () => {
    renderWithProviders(<PaymentDetails />, {
      preloadedState: {
        user: { userSession: { email: 'ana@example.com', firstname: 'Ana', lastname: 'Lopez' }, status: 'idle' },
        cart: { amount: 3, cart: { ...cart, shippingMethodId: null }, status: 'idle' },
      },
    })

    expect(screen.getByRole('button', { name: 'Realizar Pedido' })).toBeDisabled()
  })
})
