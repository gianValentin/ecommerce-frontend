import { apiSlice } from "../api/apiSlice";

export const userApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getSessionUser: builder.query({
            query: () => '/user/session'
        }),
        getSessionAddresses: builder.query({
            query: () => '/user/session/addresses',
            providesTags: (result = []) => [
                { type: 'UserAddress', id: 'LIST' },
                ...result.map(({ id }) => ({ type: 'UserAddress', id }))
            ]
        }),
        createSessionAddress: builder.mutation({
            query: (address) => ({
                url: '/user/session/addresses',
                method: 'POST',
                body: address
            }),
            invalidatesTags: [{ type: 'UserAddress', id: 'LIST' }]
        }),
        updateSessionAddress: builder.mutation({
            query: ({ addressId, ...address }) => ({
                url: `/user/session/addresses/${addressId}`,
                method: 'PUT',
                body: address
            }),
            invalidatesTags: (result, error, { addressId }) => [
                { type: 'UserAddress', id: addressId },
                { type: 'UserAddress', id: 'LIST' }
            ]
        }),
        setSessionDefaultAddress: builder.mutation({
            query: (addressId) => ({
                url: `/user/session/addresses/${addressId}/default`,
                method: 'PUT'
            }),
            invalidatesTags: (result, error, addressId) => [
                { type: 'UserAddress', id: addressId },
                { type: 'UserAddress', id: 'LIST' }
            ]
        }),
        deleteSessionAddress: builder.mutation({
            query: (addressId) => ({
                url: `/user/session/addresses/${addressId}`,
                method: 'DELETE'
            }),
            invalidatesTags: (result, error, addressId) => [
                { type: 'UserAddress', id: addressId },
                { type: 'UserAddress', id: 'LIST' }
            ]
        }),
    })
})

export const {
    useLazyGetSessionUserQuery,
    useGetSessionAddressesQuery,
    useCreateSessionAddressMutation,
    useUpdateSessionAddressMutation,
    useSetSessionDefaultAddressMutation,
    useDeleteSessionAddressMutation
} = userApiSlice
