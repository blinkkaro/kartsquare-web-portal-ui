import { useCallback, useRef } from "react";
import { useRouter } from "next/navigation";
import { logout } from "@/features/ui/authSlice";
import { useGlobalLoader } from "@/hooks/useGlobalLoader";
import { authService } from "@/services/auth/auth.service";
import { useAppDispatch } from "@/store/hooks";
import { getTokens } from "@/utils/auth";

export interface LogoutOptions {
  /** Where to send the person afterwards. Default: the homepage. */
  redirectTo?: string;
}

/**
 * How long signing out waits for the backend to revoke the refresh token. The request carries on after this;
 * the person just stops waiting for it (a slow network must not hold them on a signed-in screen).
 */
const REVOKE_WAIT_MS = 4000;

const wait = (ms: number) => new Promise<void>((resolve) => window.setTimeout(resolve, ms));

/**
 * The one sign-out flow. Every logout button, "back" out of registration and account deletion uses it.
 *
 * 1. Ask the backend to revoke this session's refresh token (best effort, capped at REVOKE_WAIT_MS).
 * 2. `logout()` resets Redux and `clearSession()` wipes everything stored about the person. That also clears
 *    the TanStack Query cache (via `onSessionEnd`, see app/providers.tsx) and, through the `storage` event,
 *    signs out every other open tab (`useSessionSync`).
 * 3. Replace the current history entry, so Back does not return to a signed-in page.
 *
 * A second tap while signing out is ignored, and the central loader covers the screen meanwhile.
 */
export const useLogout = () => {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const { withLoader } = useGlobalLoader();
  const inFlight = useRef(false);

  const handleLogout = useCallback(
    async ({ redirectTo = "/" }: LogoutOptions = {}) => {
      if (inFlight.current) return;
      inFlight.current = true;
      try {
        await withLoader(async () => {
          const { accessToken, refreshToken } = getTokens();
          if (accessToken || refreshToken) {
            await Promise.race([
              // Wrapped so a synchronous throw is caught the same way as a rejected call.
              Promise.resolve()
                .then(() => authService.logout(refreshToken))
                .catch(() => undefined),
              wait(REVOKE_WAIT_MS),
            ]);
          }
        }, "Signing out…");
      } finally {
        dispatch(logout("user"));
        router.replace(redirectTo);
        inFlight.current = false;
      }
    },
    [dispatch, router, withLoader],
  );

  return { handleLogout };
};
