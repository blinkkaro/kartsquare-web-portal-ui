declare global {
  interface Window {
    ReactNativeWebView?: { postMessage: (message: string) => void };
    __KARTSQUARE_WEBVIEW__?: boolean;
    /** Set only by app builds that draw their own native tab bar. */
    __KARTSQUARE_NATIVE_TABS__?: boolean;
    /** Set by app builds that answer "getLocation" messages (see requestNativeLocation). */
    __KARTSQUARE_NATIVE_LOCATION__?: boolean;
  }
}

/**
 * True when the site runs as an app rather than in a normal browser tab: inside
 * the Kartsquare mobile app's WebView (any build), or installed to the home
 * screen (standalone display, also used by Play Store web-app wrappers).
 * Normal mobile browsers return false, so search visitors never see app-only screens.
 */
export function isRunningAsApp(win: Window | undefined = globalThis.window): boolean {
  if (!win) return false;
  try {
    if (win.ReactNativeWebView || win.__KARTSQUARE_WEBVIEW__ || win.__KARTSQUARE_NATIVE_TABS__) {
      return true;
    }
    if (/KartsquareApp/i.test(win.navigator?.userAgent ?? "")) return true;
    return win.matchMedia?.("(display-mode: standalone)").matches === true;
  } catch {
    return false;
  }
}

/** iPhone or iPad, including iPadOS that reports itself as a Mac. */
export function isIOSDevice(win: Window | undefined = globalThis.window): boolean {
  if (!win) return false;
  const ua = win.navigator?.userAgent ?? "";
  if (/iPhone|iPad|iPod/i.test(ua)) return true;
  return /Macintosh/i.test(ua) && (win.navigator?.maxTouchPoints ?? 0) > 1;
}

export type NativeLocationResult =
  | { status: "ok"; latitude: number; longitude: number; accuracy?: number }
  | { status: "denied" | "unavailable" };

/** True only in app builds that announced they answer location requests. */
export function hasNativeLocation(win: Window | undefined = globalThis.window): boolean {
  return !!win?.ReactNativeWebView && win.__KARTSQUARE_NATIVE_LOCATION__ === true;
}

/**
 * Asks the app shell for the device location, so the phone shows its own permission dialog once
 * instead of the web view asking again for the website. Resolves null when the shell does not
 * answer in time (the caller then falls back to the browser's geolocation).
 *
 * Protocol (for the app shell; it must set window.__KARTSQUARE_NATIVE_LOCATION__ = true before load):
 *   page -> app : {"type":"getLocation","id":"<id>","prompt":true|false}
 *                 prompt=false: answer only from an existing permission, never show a dialog.
 *   app -> page : {"type":"location","id":"<same id>","status":"ok","latitude":..,"longitude":..,"accuracy":..}
 *                 or {"type":"location","id":"<same id>","status":"denied"|"unavailable"}
 *                 sent as a JSON string with window.postMessage (react-native-webview postMessage /
 *                 injectJavaScript), received on window or document "message" events.
 */
export function requestNativeLocation(
  prompt: boolean,
  win: Window = globalThis.window,
): Promise<NativeLocationResult | null> {
  // Long enough for a person to answer the permission dialog; short when no dialog can show.
  const timeoutMs = prompt ? 60_000 : 5_000;
  return new Promise((resolve) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2)}`;
    let done = false;
    const onMessage = (event: Event) => {
      let data: unknown = (event as MessageEvent).data;
      if (typeof data === "string") {
        try {
          data = JSON.parse(data);
        } catch {
          return;
        }
      }
      if (!data || typeof data !== "object") return;
      const d = data as Record<string, unknown>;
      if (d.type !== "location" || d.id !== id) return;
      if (d.status === "ok" && typeof d.latitude === "number" && typeof d.longitude === "number") {
        finish({
          status: "ok",
          latitude: d.latitude,
          longitude: d.longitude,
          ...(typeof d.accuracy === "number" ? { accuracy: d.accuracy } : {}),
        });
      } else {
        finish({ status: d.status === "denied" ? "denied" : "unavailable" });
      }
    };
    const finish = (result: NativeLocationResult | null) => {
      if (done) return;
      done = true;
      win.clearTimeout(timer);
      win.removeEventListener("message", onMessage);
      win.document?.removeEventListener("message", onMessage);
      resolve(result);
    };
    win.addEventListener("message", onMessage);
    win.document?.addEventListener("message", onMessage);
    const timer = win.setTimeout(() => finish(null), timeoutMs);
    try {
      win.ReactNativeWebView?.postMessage(JSON.stringify({ type: "getLocation", id, prompt }));
    } catch {
      finish(null);
    }
  });
}
