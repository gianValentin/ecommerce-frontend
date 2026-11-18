import { IDLE } from "@/constans/status";
import { createSlice } from "@reduxjs/toolkit";

const initialState = {
    access_token: null,
    username: null,
    role: null,
    modal_auth_status: IDLE // open_login - open_register - closed
}

const authSlice = createSlice({
    name: 'auth',
    initialState,
    reducers: {
        setCredentials: (state, action) => {
            const { access_token, username, role } = action.payload
            if (access_token !== undefined) state.access_token = access_token
            if (username !== undefined) state.username = username
            if (role !== undefined) state.role = role
        },
        logOut: (state, action) => {
            state.access_token = null
            state.username = null
            state.role = null
        },
        setModalAuthStatus: (state, action) => {
            state.modal_auth_status = action.payload
        }
    }
})

export const {
    setCredentials,
    logOut,
    setModalAuthStatus
} = authSlice.actions

export default authSlice.reducer

export const selectCurrentToken = state => state.auth.access_token
export const selectModalAuthStatus = state => state.auth.modal_auth_status
