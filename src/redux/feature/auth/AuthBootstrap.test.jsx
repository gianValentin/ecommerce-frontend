import React from 'react'
import { screen, waitFor } from '@testing-library/react'
import AuthBootstrap from './AuthBootstrap'
import { renderWithProviders } from '@/test-utils/renderWithProviders'
import { useLogoutMutation, useRefreshSessionMutation } from './authApiSlice'
import { useLazyGetSessionUserQuery } from '../user/userApiSlice'
import { useLazyGetSingleCartQuery } from '../cart/cartApiSlice'

jest.mock('./authApiSlice', () => ({
  useLogoutMutation: jest.fn(),
  useRefreshSessionMutation: jest.fn(),
}))

jest.mock('../user/userApiSlice', () => ({
  useLazyGetSessionUserQuery: jest.fn(),
}))

jest.mock('../cart/cartApiSlice', () => ({
  NEW_CART_SESSION_ID: 'new',
  useLazyGetSingleCartQuery: jest.fn(),
}))

describe('AuthBootstrap', () => {
  const refreshSession = jest.fn()
  const logout = jest.fn()
  const loadSessionUser = jest.fn()
  const loadCart = jest.fn()

  beforeEach(() => {
    jest.clearAllMocks()
    useLogoutMutation.mockReturnValue([logout])
    useRefreshSessionMutation.mockReturnValue([refreshSession])
    useLazyGetSessionUserQuery.mockReturnValue([loadSessionUser])
    useLazyGetSingleCartQuery.mockReturnValue([loadCart])
  })

  it('restores the session and its cart from the HttpOnly refresh cookie', async () => {
    refreshSession.mockReturnValue({ unwrap: () => Promise.resolve({
      access_token: 'access-1', username: 'ada', role: 'USER',
    }) })
    loadSessionUser.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'user-1', username: 'ada' }) })
    loadCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-1', entries: [] }) })

    const { store } = renderWithProviders(<AuthBootstrap><p>Contenido</p></AuthBootstrap>)

    await waitFor(() => expect(store.getState().auth.access_token).toBe('access-1'))
    expect(refreshSession).toHaveBeenCalledTimes(1)
    expect(loadSessionUser).toHaveBeenCalledTimes(1)
    expect(loadCart).toHaveBeenCalledWith('new')
    expect(store.getState().user.userSession).toEqual({ id: 'user-1', username: 'ada' })
    expect(store.getState().cart.cart).toEqual({ id: 'cart-1', entries: [] })
    expect(await screen.findByText('Contenido')).toBeInTheDocument()
  })

  it('returns to an anonymous session when the refresh cookie is invalid', async () => {
    refreshSession.mockReturnValue({ unwrap: () => Promise.reject({ status: 401 }) })
    logout.mockReturnValue({ unwrap: () => Promise.resolve() })

    const { store } = renderWithProviders(<AuthBootstrap><p>Contenido</p></AuthBootstrap>, {
      preloadedState: {
        auth: { access_token: 'expired', username: 'ada', role: 'USER', modal_auth_status: 'idle' },
        user: { userSession: { id: 'user-1' }, status: 'idle' },
        cart: { amount: 1, cart: { id: 'cart-1' }, status: 'idle' },
      },
    })

    await waitFor(() => expect(store.getState().auth.access_token).toBeNull())
    expect(store.getState().user.userSession).toBeNull()
    expect(store.getState().cart.cart).toEqual({ id: 'cart-1' })
    expect(loadSessionUser).not.toHaveBeenCalled()
    expect(loadCart).not.toHaveBeenCalled()
    expect(logout).toHaveBeenCalledTimes(1)
  })

  it('shares the refresh request across React Strict Mode effect remounts', async () => {
    refreshSession.mockReturnValue({ unwrap: () => Promise.resolve({ access_token: 'access-1' }) })
    loadSessionUser.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'user-1' }) })
    loadCart.mockReturnValue({ unwrap: () => Promise.resolve({ id: 'cart-1' }) })

    renderWithProviders(
      <React.StrictMode><AuthBootstrap><p>Contenido</p></AuthBootstrap></React.StrictMode>
    )

    expect(await screen.findByText('Contenido')).toBeInTheDocument()
    expect(refreshSession).toHaveBeenCalledTimes(1)
  })
})
