import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ShippingMethods from './ShippingMethods'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import {
  useCreateSessionAddressMutation,
  useGetSessionAddressesQuery,
} from '@/redux/feature/user/userApiSlice'
import { useUpdateSessionCartShippingMutation } from '@/redux/feature/cart/cartApiSlice'
import { useGetShippingMethodsQuery } from '@/redux/feature/shipping/shippingApiSlice'

const mockCreateAddress = jest.fn()
const mockUpdateShipping = jest.fn()

jest.mock('@/redux/feature/user/userApiSlice', () => ({
  useCreateSessionAddressMutation: jest.fn(),
  useGetSessionAddressesQuery: jest.fn(),
}))

jest.mock('@/redux/feature/cart/cartApiSlice', () => ({
  useUpdateSessionCartShippingMutation: jest.fn(),
}))

jest.mock('@/redux/feature/shipping/shippingApiSlice', () => ({
  useGetShippingMethodsQuery: jest.fn(),
}))

const methods = [
  {
    id: 'SERPOST_DELIVERY',
    name: 'Serpost Delivery',
    type: 'DELIVERY',
    cost: 12,
    estimatedDelivery: '2-4 días',
  },
  {
    id: 'STORE_PICKUP',
    name: 'Recojo en tienda',
    type: 'PICKUP',
    cost: 0,
    estimatedDelivery: 'Coordinar recojo',
  },
]

const address = {
  id: 8,
  addressName: 'Casa',
  district: 'Miraflores',
  province: 'Lima',
  department: 'Lima',
  address: 'Av. Larco 123',
  reference: 'Parque',
}

describe('ShippingMethods', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useGetShippingMethodsQuery.mockReturnValue({ data: methods, isLoading: false, isError: false })
    useGetSessionAddressesQuery.mockReturnValue({ data: [], isLoading: false, isError: false })
    mockCreateAddress.mockReturnValue({ unwrap: () => Promise.resolve({ ...address, id: 11 }) })
    mockUpdateShipping.mockReturnValue({
      unwrap: () => Promise.resolve({
        id: 'cart-1',
        shippingMethodId: 'STORE_PICKUP',
        shippingMethodName: 'Recojo en tienda',
        shippingMethodType: 'PICKUP',
        shippingCost: 0,
        total: '120.00',
      }),
    })
    useCreateSessionAddressMutation.mockReturnValue([mockCreateAddress, { isLoading: false }])
    useUpdateSessionCartShippingMutation.mockReturnValue([mockUpdateShipping, { isLoading: false }])
  })

  it('saves a non-delivery method without an address', async () => {
    const user = userEvent.setup()
    const { store } = renderWithProviders(<ShippingMethods />, {
      preloadedState: {
        cart: {
          amount: 1,
          cart: { id: 'cart-1', subTotal: '120.00', total: '120.00', entries: [] },
          status: 'idle',
        },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('radio', { name: /Recojo en tienda/ }))
    })

    expect(mockUpdateShipping).toHaveBeenCalledWith({ shippingMethodId: 'STORE_PICKUP' })
    expect(store.getState().cart.cart.shippingMethodType).toBe('PICKUP')
    expect(store.getState().cart.status).toBe('closed')
    expect(screen.getByRole('status')).toHaveTextContent('Método de envío guardado.')
  })

  it('saves a delivery method with the selected saved address', async () => {
    const user = userEvent.setup()
    useGetSessionAddressesQuery.mockReturnValue({
      data: [address],
      isLoading: false,
      isError: false,
    })
    mockUpdateShipping.mockReturnValue({
      unwrap: () => Promise.resolve({
        id: 'cart-1',
        shippingMethodId: 'SERPOST_DELIVERY',
        shippingMethodName: 'Serpost Delivery',
        shippingMethodType: 'DELIVERY',
        shippingCost: '12.00',
        shippingAddressId: address.id,
        shippingAddressName: address.addressName,
        shippingAddress: address.address,
        total: '132.00',
      }),
    })
    const { store } = renderWithProviders(<ShippingMethods />, {
      preloadedState: {
        cart: {
          amount: 1,
          cart: { id: 'cart-1', subTotal: '120.00', total: '120.00', entries: [] },
          status: 'idle',
        },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('radio', { name: /Serpost Delivery/ }))
      await user.click(screen.getByRole('radio', { name: /Casa/ }))
    })

    expect(mockUpdateShipping).toHaveBeenCalledWith({
      shippingMethodId: 'SERPOST_DELIVERY',
      addressId: address.id,
    })
    expect(store.getState().cart.cart.shippingAddressId).toBe(address.id)
  })

  it('creates a delivery address and immediately saves the resulting selection', async () => {
    const user = userEvent.setup()
    mockUpdateShipping.mockReturnValue({
      unwrap: () => Promise.resolve({
        id: 'cart-1',
        shippingMethodId: 'SERPOST_DELIVERY',
        shippingMethodType: 'DELIVERY',
        shippingAddressId: 11,
        total: '132.00',
      }),
    })
    renderWithProviders(<ShippingMethods />, {
      preloadedState: {
        cart: {
          amount: 1,
          cart: { id: 'cart-1', subTotal: '120.00', total: '120.00', entries: [] },
          status: 'idle',
        },
      },
    })

    await act(async () => {
      await user.click(screen.getByRole('radio', { name: /Serpost Delivery/ }))
      await user.type(screen.getByLabelText('Nombre de dirección'), 'Casa')
      await user.type(screen.getByLabelText('Distrito'), 'Miraflores')
      await user.type(screen.getByLabelText('Provincia'), 'Lima')
      await user.type(screen.getByLabelText('Departamento'), 'Lima')
      await user.type(screen.getByLabelText('Dirección'), 'Av. Larco 123')
      await user.click(screen.getByRole('button', { name: 'Guardar dirección y continuar' }))
    })

    expect(mockCreateAddress).toHaveBeenCalledWith({
      addressName: 'Casa',
      district: 'Miraflores',
      province: 'Lima',
      department: 'Lima',
      address: 'Av. Larco 123',
      reference: '',
    })
    expect(mockUpdateShipping).toHaveBeenCalledWith({
      shippingMethodId: 'SERPOST_DELIVERY',
      addressId: 11,
    })
  })
})
