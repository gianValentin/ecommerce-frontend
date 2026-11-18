import { logOut, setCredentials } from '../auth/authSlice';
import { removeUserSession } from '../user/userSlice';
import { removeCart } from '../cart/cartSlice';

export const createBaseQueryWithReauth = (baseQueryFn) => {
  let refreshPromise = null;

  return async (args, api, extraOptions) => {
    const result = await baseQueryFn(args, api, extraOptions);
    const requestUrl = typeof args === 'string' ? args : args?.url;
    const isAuthRequest = /^\/?auth\/(login|register|refresh-token|logout)(?:$|[?#])/i.test(requestUrl ?? '');

    if (result?.error?.status !== 401 || !api.getState()?.auth?.access_token || isAuthRequest) {
      return result;
    }

    if (!refreshPromise) {
      refreshPromise = (async () => {
        try {
          const refreshResult = await baseQueryFn(
            { credentials: 'include', url: 'auth/refresh-token', method: 'POST' },
            api,
            extraOptions
          );

          if (refreshResult?.data?.access_token) {
            api.dispatch(setCredentials(refreshResult.data));
            return true;
          }
        } catch {
          // Treat transport errors like an expired refresh session.
        }

        try {
          await baseQueryFn(
            { credentials: 'include', url: 'auth/logout', method: 'POST' },
            api,
            extraOptions
          );
        } catch {
          // Local credentials still need to be cleared if the API is unavailable.
        } finally {
          api.dispatch(logOut());
          api.dispatch(removeUserSession());
          api.dispatch(removeCart());
        }

        return false;
      })().finally(() => {
        refreshPromise = null;
      });
    }

    const refreshed = await refreshPromise;
    return refreshed ? baseQueryFn(args, api, extraOptions) : result;
  };
};
