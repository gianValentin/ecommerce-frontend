import { createBaseQueryWithReauth } from './baseQueryWithReauth'

const createApiContext = (accessToken = 'expired-access') => ({
  getState: () => ({ auth: { access_token: accessToken } }),
  dispatch: jest.fn(),
})

describe('baseQueryWithReauth', () => {
  it('refreshes the HttpOnly cookie after 401 and retries with the new access token', async () => {
    const baseQuery = jest.fn()
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockResolvedValueOnce({ data: { access_token: 'fresh-access', username: 'ada', role: 'USER' } })
      .mockResolvedValueOnce({ data: { id: 'orders' } })
    const api = createApiContext()
    const args = { url: 'order' }

    const result = await createBaseQueryWithReauth(baseQuery)(args, api, {})

    expect(baseQuery.mock.calls[1][0]).toEqual({
      credentials: 'include',
      url: 'auth/refresh-token',
      method: 'POST',
    })
    expect(baseQuery.mock.calls[2][0]).toBe(args)
    expect(api.dispatch).toHaveBeenCalledWith(expect.objectContaining({
      type: 'auth/setCredentials',
      payload: { access_token: 'fresh-access', username: 'ada', role: 'USER' },
    }))
    expect(result).toEqual({ data: { id: 'orders' } })
  })

  it('does not try to refresh on 403 authorization failures', async () => {
    const baseQuery = jest.fn().mockResolvedValue({ error: { status: 403 } })
    const api = createApiContext()

    await createBaseQueryWithReauth(baseQuery)({ url: 'admin-only' }, api, {})

    expect(baseQuery).toHaveBeenCalledTimes(1)
    expect(api.dispatch).not.toHaveBeenCalled()
  })

  it('does not turn invalid login credentials into a refresh attempt', async () => {
    const baseQuery = jest.fn().mockResolvedValue({ error: { status: 401 } })
    const api = createApiContext()

    await createBaseQueryWithReauth(baseQuery)({ url: 'auth/login', method: 'POST' }, api, {})

    expect(baseQuery).toHaveBeenCalledTimes(1)
    expect(api.dispatch).not.toHaveBeenCalled()
  })

  it('revokes the session with POST and clears local session state if refresh fails', async () => {
    const baseQuery = jest.fn()
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockResolvedValueOnce({ data: null })
    const api = createApiContext()

    await createBaseQueryWithReauth(baseQuery)({ url: 'order' }, api, {})

    expect(baseQuery.mock.calls[2][0]).toEqual({
      credentials: 'include',
      url: 'auth/logout',
      method: 'POST',
    })
    expect(api.dispatch.mock.calls.map(([action]) => action.type)).toEqual([
      'auth/logOut',
      'user/removeUserSession',
      'cart/removeCart',
    ])
  })

  it('does not refresh when there is no access token', async () => {
    const baseQuery = jest.fn().mockResolvedValue({ error: { status: 401 } })
    const api = createApiContext(null)

    await createBaseQueryWithReauth(baseQuery)({ url: 'order' }, api, {})

    expect(baseQuery).toHaveBeenCalledTimes(1)
    expect(api.dispatch).not.toHaveBeenCalled()
  })

  it('shares one refresh request between concurrent unauthorized requests', async () => {
    let resolveRefresh
    const refreshResponse = new Promise((resolve) => { resolveRefresh = resolve })
    const baseQuery = jest.fn()
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockResolvedValueOnce({ error: { status: 401 } })
      .mockReturnValueOnce(refreshResponse)
      .mockResolvedValueOnce({ data: { id: 'first-result' } })
      .mockResolvedValueOnce({ data: { id: 'second-result' } })
    const api = createApiContext()
    const query = createBaseQueryWithReauth(baseQuery)

    const firstRequest = query({ url: 'orders/1' }, api, {})
    const secondRequest = query({ url: 'orders/2' }, api, {})

    await Promise.resolve()
    await Promise.resolve()
    resolveRefresh({ data: { access_token: 'fresh-access' } })

    const results = await Promise.all([firstRequest, secondRequest])

    expect(baseQuery).toHaveBeenCalledTimes(5)
    expect(results).toEqual([
      { data: { id: 'first-result' } },
      { data: { id: 'second-result' } },
    ])
  })
})
