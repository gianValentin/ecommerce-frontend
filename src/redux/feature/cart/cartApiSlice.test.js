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
import './cartApiSlice'

describe('cartApiSlice updateEntryQuantity contract', () => {
  it('sends an absolute quantity to the cart entry update endpoint', () => {
    const request = getEndpointDefinitions().updateEntryQuantity.query({
      cartId: 'cart-1',
      entryId: 'entry-2',
      amount: 4,
    })

    expect(request).toEqual({
      url: '/cart/cart-1/entry/entry-2',
      method: 'PUT',
      body: { amount: 4 },
    })
  })

  it('saves a session cart shipping method with an optional address id', () => {
    const endpoint = getEndpointDefinitions().updateSessionCartShipping

    expect(endpoint.query({ shippingMethodId: 'STORE_PICKUP' })).toEqual({
      url: '/user/session/cart/shipping',
      method: 'PUT',
      body: { shippingMethodId: 'STORE_PICKUP' },
    })
    expect(endpoint.query({
      shippingMethodId: 'SERPOST_DELIVERY',
      addressId: 7,
    })).toEqual({
      url: '/user/session/cart/shipping',
      method: 'PUT',
      body: { shippingMethodId: 'SERPOST_DELIVERY', addressId: 7 },
    })
  })
})
