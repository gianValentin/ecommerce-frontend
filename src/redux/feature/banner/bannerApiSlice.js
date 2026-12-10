import { apiSlice } from "../api/apiSlice";

export const bannersApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        getBanners: builder.query({
            query: () => '/banners',
            providesTags: result => [
                { type: 'Banner', id: 'LIST' },
                ...(result ? result.map(banner => ({ type: 'Banner', id: banner.id })) : [])
            ]
        })
    })
})

export const {
    useGetBannersQuery
} = bannersApiSlice
