/**
 * @jest-environment jsdom
 */
import React from "react";
import { act, renderHook } from "@testing-library/react";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import uiReducer from "@/features/ui/uiSlice";
import { useGlobalLoader } from "@/hooks/useGlobalLoader";

const setup = () => {
  const store = configureStore({ reducer: { ui: uiReducer } });
  const wrapper = ({ children }: { children: React.ReactNode }) => (
    <Provider store={store}>{children}</Provider>
  );
  const { result } = renderHook(() => useGlobalLoader(), { wrapper });
  return { store, result };
};

describe("useGlobalLoader", () => {
  it("stays up until every overlapping task is done", async () => {
    const { store, result } = setup();
    let finishA: () => void = () => undefined;
    let finishB: () => void = () => undefined;

    let a: Promise<void> = Promise.resolve();
    let b: Promise<void> = Promise.resolve();
    act(() => {
      a = result.current.withLoader(() => new Promise<void>((r) => (finishA = r)), "Saving…");
      b = result.current.withLoader(() => new Promise<void>((r) => (finishB = r)));
    });
    expect(store.getState().ui.globalLoaderCount).toBe(2);
    expect(store.getState().ui.globalLoaderMessage).toBe("Saving…");

    await act(async () => {
      finishA();
      await a;
    });
    expect(store.getState().ui.globalLoaderCount).toBe(1);

    await act(async () => {
      finishB();
      await b;
    });
    expect(store.getState().ui.globalLoaderCount).toBe(0);
    expect(store.getState().ui.globalLoaderMessage).toBeNull();
  });

  it("hides again when the task throws", async () => {
    const { store, result } = setup();
    await act(async () => {
      await expect(
        result.current.withLoader(() => Promise.reject(new Error("boom"))),
      ).rejects.toThrow("boom");
    });
    expect(store.getState().ui.globalLoaderCount).toBe(0);
  });

  it("is cleared by sign-out, so a stuck task cannot leave the screen covered", () => {
    const { store, result } = setup();
    act(() => {
      result.current.show();
      result.current.show();
    });
    act(() => {
      store.dispatch({ type: "auth/logout" });
    });
    expect(store.getState().ui.globalLoaderCount).toBe(0);
  });
});
