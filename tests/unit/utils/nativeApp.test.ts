import {
  hasNativeLocation,
  isIOSDevice,
  isRunningAsApp,
  requestNativeLocation,
} from "@/utils/nativeApp";

function fakeWindow(
  overrides: Partial<Window> = {},
  userAgent = "Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile",
  standalone = false,
): Window {
  return {
    navigator: { userAgent } as Navigator,
    matchMedia: () => ({ matches: standalone }) as MediaQueryList,
    ...overrides,
  } as Window;
}

describe("isRunningAsApp", () => {
  it("is false with no window (server render)", () => {
    expect(isRunningAsApp(undefined)).toBe(false);
  });

  it("is false in a normal mobile browser tab", () => {
    expect(isRunningAsApp(fakeWindow())).toBe(false);
  });

  it("is true inside the React Native WebView", () => {
    const win = fakeWindow({ ReactNativeWebView: { postMessage: () => undefined } });
    expect(isRunningAsApp(win)).toBe(true);
  });

  it("is true when the app announces itself in the user agent", () => {
    expect(isRunningAsApp(fakeWindow({}, "Mozilla/5.0 KartsquareApp/2.1"))).toBe(true);
  });

  it("is true when installed to the home screen", () => {
    expect(isRunningAsApp(fakeWindow({}, undefined, true))).toBe(true);
  });
});

describe("isIOSDevice", () => {
  it("is true on an iPhone", () => {
    const win = {
      navigator: { userAgent: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)" },
    };
    expect(isIOSDevice(win as unknown as Window)).toBe(true);
  });

  it("is true on an iPad that reports itself as a Mac", () => {
    const win = {
      navigator: {
        userAgent: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)",
        maxTouchPoints: 5,
      },
    };
    expect(isIOSDevice(win as unknown as Window)).toBe(true);
  });

  it("is false on Android", () => {
    const win = { navigator: { userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/120 Mobile" } };
    expect(isIOSDevice(win as unknown as Window)).toBe(false);
  });
});

/** A window whose app shell answers each "getLocation" with `reply` (or never, when null). */
function shellWindow(reply: ((id: string) => unknown) | null, flag = true) {
  const target = new EventTarget();
  const postMessage = jest.fn((raw: string) => {
    const { id } = JSON.parse(raw) as { id: string };
    if (!reply) return;
    queueMicrotask(() =>
      target.dispatchEvent(new MessageEvent("message", { data: JSON.stringify(reply(id)) })),
    );
  });
  const win = {
    addEventListener: target.addEventListener.bind(target),
    removeEventListener: target.removeEventListener.bind(target),
    dispatchEvent: target.dispatchEvent.bind(target),
    setTimeout: globalThis.setTimeout.bind(globalThis),
    clearTimeout: globalThis.clearTimeout.bind(globalThis),
    ReactNativeWebView: { postMessage },
    __KARTSQUARE_NATIVE_LOCATION__: flag,
  };
  return { win: win as unknown as Window, postMessage, target };
}

describe("hasNativeLocation", () => {
  it("is true only when the app announces native location", () => {
    expect(hasNativeLocation(shellWindow(null).win)).toBe(true);
    expect(hasNativeLocation(shellWindow(null, false).win)).toBe(false);
    expect(hasNativeLocation(fakeWindow())).toBe(false);
  });
});

describe("requestNativeLocation", () => {
  it("asks the shell with the prompt flag and returns its position", async () => {
    const { win, postMessage } = shellWindow((id) => ({
      type: "location",
      id,
      status: "ok",
      latitude: 26.9,
      longitude: 75.8,
      accuracy: 12,
    }));
    await expect(requestNativeLocation(false, win)).resolves.toEqual({
      status: "ok",
      latitude: 26.9,
      longitude: 75.8,
      accuracy: 12,
    });
    expect(JSON.parse(postMessage.mock.calls[0][0])).toMatchObject({
      type: "getLocation",
      prompt: false,
    });
  });

  it("reports a denial from the shell", async () => {
    const { win } = shellWindow((id) => ({ type: "location", id, status: "denied" }));
    await expect(requestNativeLocation(true, win)).resolves.toEqual({ status: "denied" });
  });

  it("ignores answers to other requests", async () => {
    jest.useFakeTimers();
    const { win } = shellWindow(() => ({
      type: "location",
      id: "someone-else",
      status: "ok",
      latitude: 1,
      longitude: 2,
    }));
    const pending = requestNativeLocation(false, win);
    await Promise.resolve();
    jest.advanceTimersByTime(5_000);
    await expect(pending).resolves.toBeNull();
    jest.useRealTimers();
  });

  it("gives up with null when the shell never answers, so the browser can be used", async () => {
    jest.useFakeTimers();
    const { win } = shellWindow(null);
    const pending = requestNativeLocation(false, win);
    jest.advanceTimersByTime(5_000);
    await expect(pending).resolves.toBeNull();
    jest.useRealTimers();
  });
});
