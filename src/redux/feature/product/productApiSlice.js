import { createEntityAdapter, createSelector } from "@reduxjs/toolkit";
import { apiSlice } from "../api/apiSlice";

const productsAdapter = createEntityAdapter({})

const initialState = productsAdapter.getInitialState()

export const productsApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getProducts: builder.query({
            query: (arg) => ({
                url: '/product',
                params: { ...arg }
            }),
            transformResponse: responseData => productsAdapter.setAll(initialState, responseData),
            providesTags: (result, error, arg) => [
                { type: 'Product', id: 'LIST' },
                ...(result ? result?.ids.map(id => ({ type: 'Product', id })) : [])
            ]
        }),
        getProductsPage: builder.query({
            query: ({ categoryId, filters, q, sort, page, size }) => ({
                url: '/product/pageable',
                params: {
                    ...(categoryId != null ? { categoryId } : {}),
                    ...(filters ? { filters } : {}),
                    ...(q ? { q } : {}),
                    ...(sort ? { sort } : {}),
                    page,
                    size,
                }
            }),
            keepPreviousData: true,
            providesTags: (result) => [
                { type: 'Product', id: 'LIST' },
                ...(result?.content?.map(product => ({ type: 'Product', id: product.id })) ?? [])
            ]
        }),
        searchProducts: builder.query({
            query: ({ q, limit = 8 }) => ({
                url: '/product/search',
                params: { q, limit }
            }),
            keepPreviousData: true,
            keepUnusedDataFor: 60,
        }),
        getSingleProduct: builder.query({
            query: productId => `/product/${productId}`,
            providesTags: (result, error, productId) => [
                { type: 'Product', id: result?.id ?? productId }
            ],
        }),
        getProductReviews: builder.query({
            query: productId => `/product/${productId}/reviews`,
            providesTags: (result = [], error, productId) => [
                { type: 'ProductReview', id: productId },
                ...result.map(({ id }) => ({ type: 'ProductReview', id }))
            ]
        }),
        createProductReview: builder.mutation({
            query: ({ productId, rating, review }) => ({
                url: `/product/${productId}/reviews`,
                method: 'POST',
                body: { rating, review }
            }),
            invalidatesTags: (result, error, { productId }) => [
                { type: 'ProductReview', id: productId },
                { type: 'Product', id: productId }
            ]
        })
    })
})

export const {
    useGetProductsQuery,
    useGetProductsPageQuery,
    useSearchProductsQuery,
    useLazyGetProductsQuery,
    useGetSingleProductQuery,
    useGetProductReviewsQuery,
    useCreateProductReviewMutation
} = productsApiSlice

export const selectProductsResult = productsApiSlice.endpoints.getProducts.select()

const selectProductsData = createSelector(
    selectProductsResult,
    productsResust => productsResust.data
)

export const {
    selectAll: selectAllProducts,
    selectById: selectProductById,
    selectIds: selectProductsIds,

} = productsAdapter.getSelectors(state => selectProductsData(state) ?? initialState)
