import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import OrdersPanel from './OrdersPanel'
import OrdersList from './OrdersList'
import { useGetOrdersQuery, useGetSingleOrderQuery } from '@/redux/feature/order/orderApiSlice'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

jest.mock('next/image', () => ({
  __esModule: true,
  default: (props) => require('react').createElement('img', props),
}))

jest.mock('@/redux/feature/order/orderApiSlice', () => ({
  useGetOrdersQuery: jest.fn(),
  useGetSingleOrderQuery: jest.fn(),
}))

const order = {
  id: 'a1b2c3d4-1111-2222-3333-444455556666',
  createAt: '2026-01-15T12:00:00.000Z',
  subTotal: 24,
  total: 24,
  shippingMethodName: 'Recojo en tienda',
  shippingMethodType: 'PICKUP',
  shippingCost: 0,
  entries: [],
}

describe('OrdersPanel', () => {
  beforeEach(() => {
    jest.clearAllMocks()
    useGetOrdersQuery.mockReturnValue({
      isSuccess: true,
      data: { ids: [order.id], entities: { [order.id]: order } },
    })
    useGetSingleOrderQuery.mockReturnValue({ isLoading: false, isSuccess: true, data: order })
  })

  it('shows a loading state while the order list is being fetched', () => {
    useGetOrdersQuery.mockReturnValue({ isLoading: true })

    renderWithProviders(<OrdersPanel />)

    expect(screen.getByRole('status')).toHaveTextContent('Cargando pedidos')
  })

  it('shows an empty state when the customer has no orders', () => {
    useGetOrdersQuery.mockReturnValue({
      isSuccess: true,
      data: { ids: [], entities: {} },
    })

    renderWithProviders(<OrdersPanel />)

    expect(screen.getByText('Aún no tienes pedidos.')).toBeInTheDocument()
  })

  it('opens an order detail and returns to the list from the profile panel', async () => {
    const user = userEvent.setup()
    renderWithProviders(<OrdersPanel />)

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Detalle del pedido a1b2c3d4' }))
    })

    expect(useGetSingleOrderQuery).toHaveBeenCalledWith(order.id)
    expect(screen.getByRole('heading', { name: 'Pedido #a1b2c3d4' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Resumen' })).toBeInTheDocument()
    expect(screen.getByText('Recojo en tienda')).toBeInTheDocument()
    expect(screen.queryByRole('heading', { name: 'Dirección de envío' })).not.toBeInTheDocument()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Volver a mis pedidos' }))
    })

    expect(screen.getByRole('heading', { name: 'Mis pedidos' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Detalle del pedido a1b2c3d4' })).toBeInTheDocument()
  })

  it('keeps the existing order-detail route link when used outside the profile panel', () => {
    renderWithProviders(<OrdersList />)

    expect(screen.getByRole('link', { name: 'Detalle' })).toHaveAttribute(
      'href',
      `/orders/${order.id}`
    )
  })

  it('shows an actionable error when order history cannot be loaded', () => {
    useGetOrdersQuery.mockReturnValue({ isError: true, error: { data: { message: 'Servicio no disponible' } } })

    renderWithProviders(<OrdersPanel />)

    expect(screen.getByRole('alert')).toHaveTextContent('Servicio no disponible')
  })
})
