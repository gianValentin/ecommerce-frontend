import { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch } from 'react-redux';
import { useUpdateEntryQuantityMutation } from '@/redux/feature/cart/cartApiSlice';
import { setCart, setStatusCart } from '@/redux/feature/cart/cartSlice';

export const CART_QUANTITY_DEBOUNCE_MS = 350;

export default function useDebouncedCartQuantity(cartId) {
  const dispatch = useDispatch();
  const [updateEntryQuantity, { isLoading }] = useUpdateEntryQuantityMutation();
  const [draftAmounts, setDraftAmounts] = useState({});
  const [activeEntryId, setActiveEntryId] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const activeEntryIdRef = useRef(null);
  const timerRef = useRef(null);
  const mountedRef = useRef(false);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      clearTimeout(timerRef.current);
    };
  }, []);

  const scheduleUpdate = useCallback((entry, amount) => {
    if (!cartId || !entry?.id || isSubmitting || isLoading) return;

    const entryId = String(entry.id);
    if (activeEntryIdRef.current !== null && activeEntryIdRef.current !== entryId) return;

    activeEntryIdRef.current = entryId;
    setActiveEntryId(entryId);
    setDraftAmounts((current) => ({ ...current, [entryId]: amount }));
    setError('');
    clearTimeout(timerRef.current);

    timerRef.current = setTimeout(async () => {
      timerRef.current = null;
      if (mountedRef.current) setIsSubmitting(true);

      try {
        const updatedCart = await updateEntryQuantity({
          cartId,
          entryId: entry.id,
          amount,
        }).unwrap();
        dispatch(setCart(updatedCart));
        dispatch(setStatusCart('closed'));
      } catch (requestError) {
        if (mountedRef.current) {
          setError('No se pudo actualizar la cantidad. El stock puede haber cambiado; inténtalo nuevamente.');
        }
        console.error('Error updating cart entry quantity', requestError);
      } finally {
        activeEntryIdRef.current = null;
        if (mountedRef.current) {
          setIsSubmitting(false);
          setActiveEntryId(null);
          setDraftAmounts((current) => {
            const next = { ...current };
            delete next[entryId];
            return next;
          });
        }
      }
    }, CART_QUANTITY_DEBOUNCE_MS);
  }, [cartId, dispatch, isLoading, isSubmitting, updateEntryQuantity]);

  const getAmount = useCallback(
    (entry) => draftAmounts[String(entry?.id)] ?? entry?.amount,
    [draftAmounts]
  );

  const isEntryDisabled = useCallback(
    (entryId) => isSubmitting || isLoading ||
      (activeEntryId !== null && activeEntryId !== String(entryId)),
    [activeEntryId, isLoading, isSubmitting]
  );

  return {
    error,
    getAmount,
    hasPendingUpdate: activeEntryId !== null || isSubmitting || isLoading,
    isEntryDisabled,
    scheduleUpdate,
  };
}
