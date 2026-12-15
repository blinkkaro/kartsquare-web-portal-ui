import { useSyncExternalStore } from "react";
import { getUserRole } from "@/utils/auth";

const noSubscription = () => () => undefined;

/**
 * The signed-in user's role, read from browser storage after hydration. The server (and the first client
 * render) see null, so the HTML matches and React does not throw a hydration error (#418).
 */
export const useUserRole = (): string | null =>
  useSyncExternalStore(noSubscription, getUserRole, () => null);
