"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useQueryClient } from "@tanstack/react-query";
import { isAccountOnlyPath, loginHref } from "@/constants/authRoutes";
import { hydrateAuth, logout } from "@/features/ui/authSlice";
import { closeLoginModal } from "@/features/ui/loginModalSlice";
import { notifySessionEnded, SESSION_MESSAGES } from "@/lib/sessionNotice";
import { useAppDispatch, useAppStore } from "@/store/hooks";
import { getUserId, SESSION_KEYS } from "@/utils/auth";

/**
 * Keeps every open tab on the same session. The `storage` event fires in the *other* tabs whenever one tab
 * writes localStorage, so:
 *
 * - Signed out elsewhere (logout button, failed refresh, account deletion): this tab signs out too, and leaves
 *   an account-only page for /login.
 * - Signed in elsewhere: this tab picks the session up, closes a "please log in" prompt and reloads what
 *   failed while signed out. If it is a different person, their cached data is dropped first, so nobody sees
 *   the previous person's bookings.
 *
 * A token refresh in another tab needs nothing here: requests read the token from storage each time.
 */
export function useSessionSync() {
  const dispatch = useAppDispatch();
  const store = useAppStore();
  const router = useRouter();
  const queryClient = useQueryClient();

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      // `key === null` is localStorage.clear(), which also ends the session.
      const tokenRemoved =
        (event.key === SESSION_KEYS.accessToken && event.newValue === null) ||
        (event.key === null && !window.localStorage.getItem(SESSION_KEYS.accessToken));

      if (tokenRemoved) {
        if (!store.getState().auth.isAuthenticated) return;
        dispatch(logout());
        notifySessionEnded(SESSION_MESSAGES.signedOutElsewhere);
        if (isAccountOnlyPath(window.location.pathname)) {
          router.replace(loginHref({ next: window.location.pathname + window.location.search }));
        }
        return;
      }

      if (event.key === SESSION_KEYS.user && event.newValue) {
        const previousUserId = store.getState().auth.user?.id ?? null;
        const nextUserId = getUserId();
        const wasSignedIn = store.getState().auth.isAuthenticated;
        if (previousUserId && nextUserId && previousUserId !== nextUserId) queryClient.clear();
        dispatch(hydrateAuth());
        // Signed in from signed out: the "please log in" prompt is answered, and whatever failed for lack of a
        // session (an empty bookings list) loads now.
        if (!wasSignedIn || previousUserId !== nextUserId) {
          dispatch(closeLoginModal());
          void queryClient.invalidateQueries();
        }
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [dispatch, store, router, queryClient]);
}
