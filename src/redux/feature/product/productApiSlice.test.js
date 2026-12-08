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
import './productApiSlice'

describe('product review API contracts', () => {
  const endpoints = () => getEndpointDefinitions()

  it('loads public reviews for a product', () => {
    expect(endpoints().getProductReviews.query(7)).toBe('/product/7/reviews')
  })

  it('uses the product response id for product cache invalidation', () => {
    expect(endpoints().getSingleProduct.providesTags({ id: 7 }, null, '7'))
      .toEqual([{ type: 'Product', id: 7 }])
  })

  it('submits the rating and review without accepting reviewer identity', () => {
    expect(endpoints().createProductReview.query({
      productId: 7,
      rating: 4,
      review: 'Buen producto',
    })).toEqual({
      url: '/product/7/reviews',
      method: 'POST',
      body: { rating: 4, review: 'Buen producto' },
    })
  })
})
