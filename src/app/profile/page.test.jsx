import { act, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import ProfilePage from './page'
import { useLogoutMutation } from '@/redux/feature/auth/authApiSlice'
import { useRouter } from 'next/navigation'
import { renderWithProviders } from '@/test-utils/renderWithProviders'

jest.mock('@/redux/feature/auth/authApiSlice', () => ({
  useLogoutMutation: jest.fn(),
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
