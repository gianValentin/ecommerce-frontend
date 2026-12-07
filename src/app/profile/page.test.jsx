import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProfilePage from './page'
import { useLogoutMutation } from '@/redux/feature/auth/authApiSlice'
import {
  useCreateSessionAddressMutation,
  useDeleteSessionAddressMutation,
  useGetSessionAddressesQuery,
  useSetSessionDefaultAddressMutation,
  useUpdateSessionAddressMutation,
  useGetSessionFavoritesQuery,
  useDeleteSessionFavoriteMutation,
} from '@/redux/feature/user/userApiSlice'
import { useRouter } from 'next/navigation'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

const mockCreateAddress = jest.fn()
const mockUpdateAddress = jest.fn()
const mockSetDefaultAddress = jest.fn()
const mockDeleteAddress = jest.fn()

jest.mock('@/redux/feature/auth/authApiSlice', () => ({
  useLogoutMutation: jest.fn(),
}))

jest.mock('@/redux/feature/user/userApiSlice', () => ({
  useGetSessionAddressesQuery: jest.fn(),
  useCreateSessionAddressMutation: jest.fn(),
  useUpdateSessionAddressMutation: jest.fn(),
  useSetSessionDefaultAddressMutation: jest.fn(),
  useDeleteSessionAddressMutation: jest.fn(),
  useGetSessionFavoritesQuery: jest.fn(),
  useDeleteSessionFavoriteMutation: jest.fn(),
}))

jest.mock('@/redux/feature/order/orderApiSlice', () => ({
  useGetOrdersQuery: () => ({ isSuccess: true, data: { ids: [], entities: {} } }),
  useGetSingleOrderQuery: () => ({ isLoading: false, isSuccess: false }),
}))

jest.mock('next/navigation', () => ({
  useRouter: jest.fn(),
}))

const userSession = {
  firstname: 'Ada',
  lastname: 'Lovelace',
  email: 'ada@example.com',
  defaultAddress: {
    street: 'Av. Principal 123',
    city: 'Lima',
    country: 'Perú',
  },
}

describe('ProfilePage', () => {
  const mockPush = jest.fn()
  const mockLogout = jest.fn(() => ({ unwrap: () => Promise.resolve() }))

  beforeEach(() => {
    jest.clearAllMocks()
    useLogoutMutation.mockReturnValue([mockLogout])
    useRouter.mockReturnValue({ push: mockPush })
    useGetSessionAddressesQuery.mockReturnValue({ data: [], isLoading: false, isError: false })
    useGetSessionFavoritesQuery.mockReturnValue({ data: [], isLoading: false, isError: false })
    mockCreateAddress.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    mockUpdateAddress.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    mockSetDefaultAddress.mockReturnValue({ unwrap: () => Promise.resolve({}) })
    mockDeleteAddress.mockReturnValue({ unwrap: () => Promise.resolve() })
    useDeleteSessionFavoriteMutation.mockReturnValue([jest.fn(), { isLoading: false }])
    useCreateSessionAddressMutation.mockReturnValue([mockCreateAddress, { isLoading: false }])
    useUpdateSessionAddressMutation.mockReturnValue([mockUpdateAddress, { isLoading: false }])
    useSetSessionDefaultAddressMutation.mockReturnValue([mockSetDefaultAddress, { isLoading: false }])
    useDeleteSessionAddressMutation.mockReturnValue([mockDeleteAddress, { isLoading: false }])
  })

  const renderProfile = () => renderWithProviders(
    <ProfilePage />,
    { preloadedState: { user: { userSession, status: 'idle' } } }
  )

  it('shows personal details, separate password form and default address', () => {
    renderProfile()

    expect(screen.getByLabelText('Nombre')).toHaveValue('Ada')
    expect(screen.getByLabelText('Apellido')).toHaveValue('Lovelace')
    expect(screen.getByLabelText('Correo electrónico')).toHaveValue('ada@example.com')
    expect(screen.getByRole('heading', { name: 'Cambiar contraseña' })).toBeInTheDocument()
    expect(screen.getByText('Av. Principal 123')).toBeInTheDocument()
    expect(screen.getByText('Lima')).toBeInTheDocument()
  })

  it('shows validation feedback when the new passwords do not match', async () => {
    const user = userEvent.setup()
    renderProfile()

    await act(async () => {
      await user.type(screen.getByLabelText('Contraseña actual'), 'current-password')
      await user.type(screen.getByLabelText('Nueva contraseña'), 'new-password')
      await user.type(screen.getByLabelText('Confirmar nueva contraseña'), 'different-password')
      await user.click(screen.getByRole('button', { name: 'Actualizar contraseña' }))
    })

    expect(screen.getByRole('status')).toHaveTextContent('no coinciden')
  })

  it('creates an address from the addresses section', async () => {
    const user = userEvent.setup()
    renderProfile()

    await act(async () => user.click(screen.getByRole('button', { name: 'Direcciones' })))
    await act(async () => user.click(screen.getByRole('button', { name: 'Agregar dirección' })))
    await act(async () => {
      await user.type(screen.getByLabelText('Nombre de dirección'), 'Casa')
      await user.type(screen.getByLabelText('Distrito'), 'Miraflores')
      await user.type(screen.getByLabelText('Provincia'), 'Lima')
      await user.type(screen.getByLabelText('Departamento'), 'Lima')
      await user.type(screen.getByLabelText('Dirección'), 'Av. Larco 123')
      await user.type(screen.getByLabelText('Referencia'), 'Frente al parque')
      await user.click(screen.getByRole('button', { name: 'Guardar dirección' }))
    })

    expect(mockCreateAddress).toHaveBeenCalledWith({
      addressName: 'Casa',
      district: 'Miraflores',
      province: 'Lima',
      department: 'Lima',
      address: 'Av. Larco 123',
      reference: 'Frente al parque',
    })
    expect(await screen.findByRole('status')).toHaveTextContent('Dirección agregada.')
  })

  it('marks another saved address as the default', async () => {
    const user = userEvent.setup()
    useGetSessionAddressesQuery.mockReturnValue({
      data: [
        {
          id: 12,
          addressName: 'Oficina',
          district: 'San Isidro',
          province: 'Lima',
          department: 'Lima',
          address: 'Av. Central 45',
          isDefault: false,
        },
      ],
      isLoading: false,
      isError: false,
    })
    renderProfile()

    await act(async () => user.click(screen.getByRole('button', { name: 'Direcciones' })))
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Usar como predeterminada' }))
    })

    expect(mockSetDefaultAddress).toHaveBeenCalledWith(12)
    expect(await screen.findByRole('status')).toHaveTextContent('Dirección predeterminada actualizada.')
  })

  it('updates an existing address', async () => {
    const user = userEvent.setup()
    useGetSessionAddressesQuery.mockReturnValue({
      data: [{
        id: 21,
        addressName: 'Casa',
        district: 'Miraflores',
        province: 'Lima',
        department: 'Lima',
        address: 'Av. Larco 123',
        reference: '',
        isDefault: true,
      }],
      isLoading: false,
      isError: false,
    })
    renderProfile()

    await act(async () => user.click(screen.getByRole('button', { name: 'Direcciones' })))
    await act(async () => user.click(screen.getByRole('button', { name: 'Editar' })))
    await act(async () => {
      await user.clear(screen.getByLabelText('Nombre de dirección'))
      await user.type(screen.getByLabelText('Nombre de dirección'), 'Casa principal')
      await user.click(screen.getByRole('button', { name: 'Guardar dirección' }))
    })

    expect(mockUpdateAddress).toHaveBeenCalledWith({
      addressId: 21,
      addressName: 'Casa principal',
      district: 'Miraflores',
      province: 'Lima',
      department: 'Lima',
      address: 'Av. Larco 123',
      reference: '',
    })
  })

  it('asks for confirmation before deleting an address', async () => {
    const user = userEvent.setup()
    useGetSessionAddressesQuery.mockReturnValue({
      data: [{
        id: 31,
        addressName: 'Casa',
        district: 'Miraflores',
        province: 'Lima',
        department: 'Lima',
        address: 'Av. Larco 123',
        isDefault: true,
      }],
      isLoading: false,
      isError: false,
    })
    renderProfile()

    await act(async () => user.click(screen.getByRole('button', { name: 'Direcciones' })))
    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Eliminar' }))
    })
    expect(screen.getByText('¿Eliminar?')).toBeInTheDocument()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Confirmar' }))
    })

    expect(mockDeleteAddress).toHaveBeenCalledWith(31)
    expect(await screen.findByRole('status')).toHaveTextContent('Dirección eliminada.')
  })

  it('opens the orders panel inside the profile', async () => {
    const user = userEvent.setup()
    renderProfile()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Favoritos' }))
    })
    expect(screen.getByText('No hay productos favoritos disponibles.')).toBeInTheDocument()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Mis pedidos' }))
    })

    expect(screen.getByRole('heading', { name: 'Mis pedidos' })).toBeInTheDocument()
    expect(screen.getByText('Aún no tienes pedidos.')).toBeInTheDocument()
    expect(screen.queryByRole('link', { name: 'Mis pedidos' })).not.toBeInTheDocument()
    expect(mockPush).not.toHaveBeenCalled()
  })

  it('clears the session and returns home on logout', async () => {
    const user = userEvent.setup()
    const { store } = renderProfile()

    await act(async () => {
      await user.click(screen.getByRole('button', { name: 'Cerrar sesión' }))
    })

    expect(store.getState().user.userSession).toBeNull()
    expect(store.getState().auth.access_token).toBeNull()
    expect(mockLogout).toHaveBeenCalledTimes(1)
    expect(mockPush).toHaveBeenCalledWith('/')
  })
})
