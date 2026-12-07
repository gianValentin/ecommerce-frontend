jest.mock('../api/apiSlice', () => {
  let endpointDefinitions = {}

  const apiSlice = {
    injectEndpoints: ({ endpoints }) => {
      endpointDefinitions = endpoints({
        query: (definition) => definition,
        mutation: (definition) => definition,
      })

      return {
        endpoints: Object.fromEntries(
          Object.entries(endpointDefinitions).map(([name, definition]) => [
            name,
            { ...definition, select: () => (state) => state },
          ])
        ),
      }
    },
  }

  return {
    apiSlice,
    getEndpointDefinitions: () => endpointDefinitions,
  }
})

import { getEndpointDefinitions } from '../api/apiSlice'
import './userApiSlice'

describe('user address API contracts', () => {
  const endpoints = () => getEndpointDefinitions()

  it('loads the addresses belonging to the current session user', () => {
    expect(endpoints().getSessionAddresses.query()).toBe('/user/session/addresses')
  })

  it('creates an address without accepting a user id from the client', () => {
    const body = {
      addressName: 'Casa',
      district: 'Miraflores',
      province: 'Lima',
      department: 'Lima',
      address: 'Av. Larco 123',
      reference: 'Parque',
    }

    expect(endpoints().createSessionAddress.query(body)).toEqual({
      url: '/user/session/addresses',
      method: 'POST',
      body,
    })
  })

  it('targets updates and default selection by address id', () => {
    expect(endpoints().updateSessionAddress.query({
      addressId: 7,
      addressName: 'Oficina',
    })).toEqual({
      url: '/user/session/addresses/7',
      method: 'PUT',
      body: { addressName: 'Oficina' },
    })

    expect(endpoints().setSessionDefaultAddress.query(7)).toEqual({
      url: '/user/session/addresses/7/default',
      method: 'PUT',
    })
  })

  it('deletes an address through its session-scoped endpoint', () => {
    expect(endpoints().deleteSessionAddress.query(7)).toEqual({
      url: '/user/session/addresses/7',
      method: 'DELETE',
    })
  })

  it('lists, adds, and removes favorites through session-scoped endpoints', () => {
    expect(endpoints().getSessionFavorites.query()).toBe('/user/session/favorites')
    expect(endpoints().addSessionFavorite.query(7)).toEqual({
      url: '/user/session/favorites',
      method: 'POST',
      body: { productId: 7 },
    })
    expect(endpoints().deleteSessionFavorite.query(7)).toEqual({
      url: '/user/session/favorites/7',
      method: 'DELETE',
    })
  })
})
