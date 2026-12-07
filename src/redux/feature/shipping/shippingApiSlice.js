import { apiSlice } from '../api/apiSlice';

export const shippingApiSlice = apiSlice.injectEndpoints({
  endpoints: (builder) => ({
    getShippingMethods: builder.query({
      query: () => '/shipping-methods',
      providesTags: [{ type: 'ShippingMethod', id: 'LIST' }],
    }),
  }),
});

export const { useGetShippingMethodsQuery } = shippingApiSlice;
