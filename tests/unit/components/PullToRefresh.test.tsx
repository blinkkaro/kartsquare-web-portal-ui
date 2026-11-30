/**
 * @jest-environment jsdom
 */
import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import PullToRefresh from "@/components/common/PullToRefresh";

jest.mock("@/hooks/useTranslate", () => ({ useTranslate: () => ({ t: (key: string) => key }) }));

const setPointer = (coarse: boolean) => {
  window.matchMedia = jest.fn().mockImplementation((query: string) => ({
    matches: query === "(pointer: coarse)" ? coarse : false,
    media: query,
    addEventListener: jest.fn(),
    removeEventListener: jest.fn(),
  })) as unknown as typeof window.matchMedia;
};

const pull = (el: HTMLElement, distance: number) => {
  fireEvent.touchStart(el, { touches: [{ clientY: 100 }] });
  fireEvent.touchMove(el, { touches: [{ clientY: 100 + distance }] });
  fireEvent.touchEnd(el, { touches: [] });
};

const setup = (onRefresh = jest.fn().mockResolvedValue(undefined), disabled = false) => {
  render(
    <PullToRefresh onRefresh={onRefresh} disabled={disabled}>
      <div>list</div>
    </PullToRefresh>,
  );
  return { onRefresh, list: screen.getByText("list") };
};

describe("PullToRefresh", () => {
  beforeEach(() => {
    setPointer(true);
    Object.defineProperty(window, "scrollY", { value: 0, configurable: true });
  });

  it("refreshes when pulled past the threshold at the top of the page", async () => {
    const { onRefresh, list } = setup();
    // 0.5 resistance: 200 px of finger = 100 px of list, past the 64 px threshold.
    await act(async () => pull(list, 200));
    expect(onRefresh).toHaveBeenCalledTimes(1);
  });

  it("does nothing for a short pull", async () => {
    const { onRefresh, list } = setup();
    await act(async () => pull(list, 60));
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("never hijacks scrolling once the page is scrolled down", async () => {
    Object.defineProperty(window, "scrollY", { value: 300, configurable: true });
    const { onRefresh, list } = setup();
    await act(async () => pull(list, 200));
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("is off on mouse and trackpad screens", async () => {
    setPointer(false);
    const first = setup();
    await act(async () => pull(first.list, 200));
    expect(first.onRefresh).not.toHaveBeenCalled();
  });

  it("is off while disabled (a drawer is open)", async () => {
    const { onRefresh, list } = setup(jest.fn().mockResolvedValue(undefined), true);
    await act(async () => pull(list, 200));
    expect(onRefresh).not.toHaveBeenCalled();
  });

  it("ends the gesture even when the reload fails", async () => {
    const { onRefresh, list } = setup(jest.fn().mockRejectedValue(new Error("offline")));
    await act(async () => pull(list, 200));
    expect(onRefresh).toHaveBeenCalledTimes(1);
    // A second pull works, so the failed one did not leave it stuck in "refreshing".
    await act(async () => pull(list, 200));
    expect(onRefresh).toHaveBeenCalledTimes(2);
  });
});
