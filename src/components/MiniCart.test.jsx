import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import MiniCart from './MiniCart'
import {
  useRemoveEntryMutation,
  useUpdateEntryQuantityMutation,
} from '@/redux/feature/cart/cartApiSlice'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => require('react').createElement('img', props),
}))

jest.mock('next/navigation', () => ({
  useRouter: () => ({ push: jest.fn() }),
}))

jest.mock('@headlessui/react', () => {
  const React = require('react')
  const passthrough = (Tag) => {
    const MockComponent = ({ as: Component = Tag, children, ...props }) =>
      React.createElement(Component, props, children)
    MockComponent.displayName = `Mock${Tag}`
    return MockComponent
  }
  const Dialog = passthrough('div')
  Dialog.Panel = passthrough('div')
  Dialog.Title = passthrough('h2')
  const Transition = {}
  Transition.Root = ({ children }) => children
  Transition.Child = ({ children }) => children
  return { Dialog, Transition }
})

jest.mock('@/redux/feature/cart/cartApiSlice', () => ({
  useRemoveEntryMutation: jest.fn(),
  useUpdateEntryQuantityMutation: jest.fn(),
}))

const cart = {
  id: 'cart-mini',
  entries: [{
    id: 'entry-mini',
    amount: 1,
    total: '60.00',
    product: {
      name: 'Producto mini',
      availableStock: 4,
      images: [],
    },
  }],
  subTotal: '60.00',
}

describe('MiniCart', () => {
  const removeEntry = jest.fn()
  const updateEntryQuantity = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useRemoveEntryMutation.mockReturnValue([removeEntry, { isLoading: false }])
    useUpdateEntryQuantityMutation.mockReturnValue([updateEntryQuantity, { isLoading: false }])
  })

  afterEach(() => {
    jest.useRealTimers()
  })

  it('sends an increment request and updates the shared cart', async () => {
    jest.useFakeTimers()
    const user = userEvent.setup({ advanceTimers: jest.advanceTimersByTime })
    const updatedCart = {
      ...cart,
      entries: [{ ...cart.entries[0], amount: 3, total: '180.00' }],
      subTotal: '180.00',
    }
    const cartWithOneLess = {
      ...updatedCart,
      entries: [{ ...updatedCart.entries[0], amount: 2, total: '120.00' }],
      subTotal: '120.00',
    }
    updateEntryQuantity
      .mockReturnValueOnce({ unwrap: () => Promise.resolve(updatedCart) })
      .mockReturnValueOnce({ unwrap: () => Promise.resolve(cartWithOneLess) })
    const { store } = renderWithProviders(<MiniCart />, {
      preloadedState: {
        cart: { amount: 1, cart, status: 'opened' },
      },
    })

    await act(async () => {
      await user.click(await screen.findByRole('button', { name: 'Aumentar cantidad de Producto mini' }))
    })
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Aumentar cantidad de Producto mini' }))
    })

    expect(screen.getByText('Qty: 3')).toBeInTheDocument()
    expect(updateEntryQuantity).not.toHaveBeenCalled()

    await act(async () => {
      jest.advanceTimersByTime(350)
    })

    expect(updateEntryQuantity).toHaveBeenCalledTimes(1)
    expect(updateEntryQuantity).toHaveBeenNthCalledWith(1, {
      cartId: 'cart-mini',
      entryId: 'entry-mini',
      amount: 3,
    })
    expect(store.getState().cart.cart).toEqual(updatedCart)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Disminuir cantidad de Producto mini' }))
    })

    expect(updateEntryQuantity).toHaveBeenCalledTimes(1)
    await act(async () => {
      jest.advanceTimersByTime(350)
    })

    expect(updateEntryQuantity).toHaveBeenNthCalledWith(2, {
      cartId: 'cart-mini',
      entryId: 'entry-mini',
      amount: 2,
    })
    expect(store.getState().cart.cart).toEqual(cartWithOneLess)
  })
})
