import { migratePersistedState } from './persistMigrations'

describe('persisted Redux state migration', () => {
  it('removes previously persisted access and refresh credentials and user data', async () => {
    const migrated = await migratePersistedState({
      auth: { access_token: 'old-access', refresh_token: 'old-refresh' },
      user: { userSession: { id: 'user-1' } },
      cart: { cart: { id: 'cart-1' } },
      _persist: { version: 0, rehydrated: true },
    })

    expect(migrated).toEqual({
      cart: { cart: { id: 'cart-1' } },
      _persist: { version: 0, rehydrated: true },
    })
  })
})
