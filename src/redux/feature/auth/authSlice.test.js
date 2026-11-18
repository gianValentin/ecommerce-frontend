import authReducer, {
  logOut,
  setCredentials,
  setModalAuthStatus,
} from './authSlice'
import { IDLE } from '@/constans/status'

describe('authSlice', () => {
  it('stores the access token without storing the HttpOnly refresh token', () => {
    const authenticated = authReducer(
      undefined,
      setCredentials({ access_token: 'access', refresh_token: 'refresh' })
    )

    expect(authenticated).toMatchObject({
      access_token: 'access',
    })
    expect(authenticated).not.toHaveProperty('refresh_token')
    expect(authReducer(authenticated, logOut()).access_token).toBeNull()
  })

  it('updates the auth modal status', () => {
    expect(authReducer(undefined, { type: 'unknown' }).modal_auth_status).toBe(IDLE)
    expect(authReducer(undefined, setModalAuthStatus('open_login')).modal_auth_status).toBe('open_login')
  })
})
