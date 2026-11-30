import toast from "react-hot-toast";

/** One id, so several failing requests (or several tabs' events) show one message, not a stack. */
const SESSION_TOAST_ID = "session-ended";

export const SESSION_MESSAGES = {
  expired: "Your session has ended. Please sign in again.",
  signedOutElsewhere: "You were signed out in another tab.",
} as const;

/** Tell the person their session ended, instead of signing them out without a word. */
export const notifySessionEnded = (message: string = SESSION_MESSAGES.expired): void => {
  if (typeof window === "undefined") return;
  toast(message, { id: SESSION_TOAST_ID, duration: 5000 });
};
