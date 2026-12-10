import { createApi, fetchBaseQuery } from '@reduxjs/toolkit/query/react'
import { createBaseQueryWithReauth } from './baseQueryWithReauth'

const baseQuery = fetchBaseQuery({
    baseUrl: process.env.API_URL,
    credentials: 'include',
    timeout: 10000,
    prepareHeaders: (headers, { getState }) => {
        const access_token = getState().auth.access_token
        if (access_token) {
            headers.set("authorization", `Bearer ${access_token}`)
        }
        return headers
    }
})

export const apiSlice = createApi({
    reducerPath: 'api', //optional
    baseQuery: createBaseQueryWithReauth(baseQuery),
    tagTypes: ['Product', 'ProductReview', 'Auth', 'Cart', 'User', 'Order', 'Category', 'Filter', 'Banner', 'UserAddress', 'UserFavorite', 'ShippingMethod'],
    endpoints: builder => ({})
})
