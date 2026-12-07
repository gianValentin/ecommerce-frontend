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
import './shippingApiSlice'

describe('shippingApiSlice', () => {
  it('loads the shipping options available to checkout', () => {
    expect(getEndpointDefinitions().getShippingMethods.query()).toBe('/shipping-methods')
  })
})
