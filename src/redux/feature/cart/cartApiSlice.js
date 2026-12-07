import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../api/apiSlice";

const cartsAdapter = createEntityAdapter({})

const initialState = cartsAdapter.getInitialState()

// The backend treats a non-UUID cart key as a request to create/load the session cart.
export const NEW_CART_SESSION_ID = 'new'

export const cartsApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getCarts: builder.query({
            query: () => '/cart',
            transformResponse: responseData => cartsAdapter.setAll(initialState, responseData),
            providesTags: (result, error, arg) => [                
                { type: 'Cart', id: 'LIST' },
                ...result ? result?.ids.map(id => ({ type: 'Carts', id })) : []
            ]
        }),
        getSingleCart: builder.query({            
            query: data => `/cart/${data}`
        }),
        addToCart: builder.mutation({
            query: (data) => ({
                url: `/cart/${data?.cartId}/addToCart`,
                method: 'POST',
                body: data
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Cart', id: arg.id }
            ]
        }),
        removeEntry: builder.mutation({
            query: (data) => ({
                url: `/cart/${data.cartId}/entry`,
                method: 'DELETE',
                body: data
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Cart', id: arg.id }
            ]
        }),
        updateEntryQuantity: builder.mutation({
            query: ({ cartId, entryId, amount }) => ({
                url: `/cart/${cartId}/entry/${entryId}`,
                method: 'PUT',
                body: { amount }
            }),
            invalidatesTags: (result, error, arg) => [
                { type: 'Cart', id: arg.cartId },
                { type: 'Cart', id: 'LIST' }
            ]
        }),
        updateSessionCartShipping: builder.mutation({
            query: ({ shippingMethodId, addressId }) => ({
                url: '/user/session/cart/shipping',
                method: 'PUT',
                body: {
                    shippingMethodId,
                    ...(addressId ? { addressId } : {})
                }
            }),
            invalidatesTags: [{ type: 'Cart', id: 'LIST' }]
        })
    })
})

export const {
    useGetCartsQuery,
    useLazyGetSingleCartQuery,
    useAddToCartMutation,
    useRemoveEntryMutation,
    useUpdateEntryQuantityMutation,
    useUpdateSessionCartShippingMutation
} = cartsApiSlice

export const selectCartsResult = cartsApiSlice.endpoints.getCarts.select()

const selectCartsData = createSelector(
    selectCartsResult,
    cartsResust => cartsResust.data
)

export const {
    selectAll: selectAllCarts,
    selectById: selectCartsById,
    selectIds: selectCartsIds
} = cartsAdapter.getSelectors(state => selectCartsData(state) ?? initialState)
