'use client';

import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { logOut, setCredentials } from './authSlice';
import { useLogoutMutation, useRefreshSessionMutation } from './authApiSlice';
import { NEW_CART_SESSION_ID, useLazyGetSingleCartQuery } from '../cart/cartApiSlice';
import { selectCart, replaceCart } from '../cart/cartSlice';
import { useLazyGetSessionUserQuery } from '../user/userApiSlice';
import { removeUserSession, setUserSession } from '../user/userSlice';

let refreshSessionPromise = null;

const refreshSessionOnce = (triggerRefresh) => {
  if (!refreshSessionPromise) {
    refreshSessionPromise = triggerRefresh()
      .unwrap()
      .finally(() => {
        refreshSessionPromise = null;
      });
  }

  return refreshSessionPromise;
};

export default function AuthBootstrap({ children }) {
  const dispatch = useDispatch();
  const cart = useSelector(selectCart);
  const cartIdAtStart = useRef(cart?.id);
  const [isReady, setIsReady] = useState(false);
  const [refreshSession] = useRefreshSessionMutation();
  const [logout] = useLogoutMutation();
  const [loadSessionUser] = useLazyGetSessionUserQuery();
  const [loadCart] = useLazyGetSingleCartQuery();

  useEffect(() => {
    let isMounted = true;

    const restoreSession = async () => {
      try {
        const credentials = await refreshSessionOnce(refreshSession);
        if (!credentials?.access_token) throw new Error('Refresh response has no access token');
        if (!isMounted) return;

        dispatch(setCredentials(credentials));

        const [userResult, cartResult] = await Promise.allSettled([
          loadSessionUser().unwrap(),
          loadCart(cartIdAtStart.current ?? NEW_CART_SESSION_ID).unwrap(),
        ]);

        if (!isMounted) return;
        if (userResult.status === 'fulfilled' && userResult.value) {
          dispatch(setUserSession(userResult.value));
        }
        if (cartResult.status === 'fulfilled' && cartResult.value) {
          dispatch(replaceCart(cartResult.value));
        }
      } catch {
        if (isMounted) {
          try {
            void logout().unwrap().catch(() => {});
          } catch {
            // The browser may already be missing or unable to send the refresh cookie.
          } finally {
            dispatch(logOut());
            dispatch(removeUserSession());
          }
        }
      } finally {
        if (isMounted) setIsReady(true);
      }
    };

    restoreSession();
    return () => {
      isMounted = false;
    };
  }, [dispatch, loadCart, loadSessionUser, logout, refreshSession]);

  if (!isReady) {
    return <div role="status" className="p-6 text-center text-sm text-gray-500">Cargando sesión…</div>;
  }

  return children;
}
