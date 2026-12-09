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

  it('loads paginated products with the readable sort and zero-based page', () => {
    expect(
      endpoints().getProductsPage.query({
        categoryId: 7,
        filters: 'color:negro',
        q: 'zapatillas',
        sort: 'price-asc',
        page: 1,
        size: 24,
      }),
    ).toEqual({
      url: '/product/pageable',
      params: {
        categoryId: 7,
        filters: 'color:negro',
        q: 'zapatillas',
        sort: 'price-asc',
        page: 1,
        size: 24,
      },
    });
  });

  it('loads the product search preview with a limited result set', () => {
    expect(endpoints().searchProducts.query({ q: 'SKU-013-N-40' })).toEqual({
      url: '/product/search',
      params: { q: 'SKU-013-N-40', limit: 8 },
    });
  });

  it('provides product tags from the page content', () => {
    expect(
      endpoints().getProductsPage.providesTags({
        content: [{ id: 7 }, { id: 8 }],
      }),
    ).toEqual([
      { type: 'Product', id: 'LIST' },
      { type: 'Product', id: 7 },
      { type: 'Product', id: 8 },
    ]);
  });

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
