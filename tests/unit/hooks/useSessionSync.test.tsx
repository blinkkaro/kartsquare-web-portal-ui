/**
 * @jest-environment jsdom
 */
import React from "react";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import authReducer, { loginUser } from "@/features/ui/authSlice";
import loginModalReducer from "@/features/ui/loginModalSlice";
import uiReducer from "@/features/ui/uiSlice";
import { useSessionSync } from "@/hooks/useSessionSync";
import { AppUserType } from "@/services/auth/auth.interface";
import { onSessionEnd, SESSION_KEYS } from "@/utils/auth";
import type { User } from "@/services/auth/auth.interface";

let unsubscribe: () => void = () => undefined;
afterEach(() => unsubscribe());

const replace = jest.fn();
jest.mock("next/navigation", () => ({ useRouter: () => ({ replace, push: jest.fn() }) }));
jest.mock("@/services/auth/auth.service", () => ({ authService: { login: jest.fn() } }));
jest.mock("react-hot-toast", () => ({ __esModule: true, default: jest.fn() }));

const tokens = { access_token: "access.jwt", refresh_token: "refresh.jwt" };
const userA = { id: "a", role: AppUserType.CUSTOMER, register_step: 6 } as User;

const setup = () => {
  const store = configureStore({
    reducer: { auth: authReducer, ui: uiReducer, loginModal: loginModalReducer },
  });
  store.dispatch(
    loginUser.fulfilled({ message: "ok", tokens, user: userA }, "req", {
      email: "a@b.c",
      password: "x",
    }),
  );
  const queryClient = new QueryClient();
  queryClient.setQueryData(["bookings"], ["a's booking"]);
  // The same wiring app/providers.tsx does: any sign-out drops the query cache.
  unsubscribe = onSessionEnd(() => queryClient.clear());
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>
      <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>
    </Provider>
  );
  renderHook(() => useSessionSync(), { wrapper });
  return { store, queryClient };
};

/** What another tab's write looks like to this one. */
const otherTabWrites = (key: string | null, newValue: string | null) =>
  act(() => {
    window.dispatchEvent(new StorageEvent("storage", { key, newValue }));
  });

describe("useSessionSync", () => {
  beforeEach(() => {
    localStorage.clear();
    jest.clearAllMocks();
    window.history.pushState({}, "", "/");
  });

  it("signs this tab out when another tab signs out", async () => {
    const { store, queryClient } = setup();
    localStorage.removeItem(SESSION_KEYS.accessToken);
    await otherTabWrites(SESSION_KEYS.accessToken, null);

    expect(store.getState().auth.isAuthenticated).toBe(false);
    expect(queryClient.getQueryData(["bookings"])).toBeUndefined();
    expect(replace).not.toHaveBeenCalled(); // public page: stay put
  });

  it("leaves an account-only page for /login", async () => {
    window.history.pushState({}, "", "/myAccount/profile");
    setup();
    await otherTabWrites(SESSION_KEYS.accessToken, null);
    expect(replace).toHaveBeenCalledWith("/login?next=%2FmyAccount%2Fprofile");
  });

  it("treats localStorage.clear() in another tab as a sign-out", async () => {
    const { store } = setup();
    localStorage.clear();
    await otherTabWrites(null, null);
    expect(store.getState().auth.isAuthenticated).toBe(false);
  });

  it("ignores a token refresh in another tab", async () => {
    const { store } = setup();
    await otherTabWrites(SESSION_KEYS.accessToken, "new-encrypted-token");
    expect(store.getState().auth.isAuthenticated).toBe(true);
  });

  it("drops cached data when a different person signs in elsewhere", async () => {
    const { store, queryClient } = setup();
    // Another tab signs in as B (persistSession writes through secureStorage).
    const { persistSession } = await import("@/utils/auth");
    persistSession({ ...userA, id: "b" } as User, tokens);
    await otherTabWrites(SESSION_KEYS.user, "encrypted-user");

    expect(queryClient.getQueryData(["bookings"])).toBeUndefined();
    expect(store.getState().auth.user?.id).toBe("b");
  });

  it("picks up a sign-in from another tab: closes the login prompt and reloads", async () => {
    const { store, queryClient } = setup();
    // Start signed out with the prompt open (what a 401 leaves behind).
    act(() => {
      store.dispatch({ type: "auth/logout" });
      store.dispatch({ type: "loginModal/openLoginModal" });
    });
    expect(store.getState().loginModal.isOpen).toBe(true);
    unsubscribe(); // keep the cache wiring out of this case
    const invalidate = jest.spyOn(queryClient, "invalidateQueries");
    const { persistSession } = await import("@/utils/auth");
    persistSession(userA, tokens);
    await otherTabWrites(SESSION_KEYS.user, "encrypted-user");

    expect(store.getState().auth.isAuthenticated).toBe(true);
    expect(store.getState().loginModal.isOpen).toBe(false);
    expect(invalidate).toHaveBeenCalled();
  });
});
