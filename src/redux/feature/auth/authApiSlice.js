import { apiSlice } from "../api/apiSlice";

export const authApiSlice = apiSlice.injectEndpoints({
    endpoints: builder => ({
        login: builder.mutation({
            query: creadentials => ({
                url: 'auth/login',
                method: 'POST',
                body: { ...creadentials }
            })
        }),
        register: builder.mutation({
            query: data => ({
                url: 'auth/register',
                method: 'POST',
                body: { ...data}
            })
        }),
        refreshSession: builder.mutation({
            query: () => ({
                url: 'auth/refresh-token',
                method: 'POST'
            })
        }),
        logout: builder.mutation({
            query: () => ({
                url: 'auth/logout',
                method: 'POST'
            })
        }),
    })
})

export const {
    useLoginMutation,
    useRegisterMutation,
    useRefreshSessionMutation,
    useLogoutMutation
} = authApiSlice
