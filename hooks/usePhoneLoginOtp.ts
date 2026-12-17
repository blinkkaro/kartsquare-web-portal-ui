import { useCallback, useEffect, useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { authService } from "@/services/auth/auth.service";
import { errorMessage } from "@/lib/http/errorMessage";

/** Used until the backend says how long the wait is (it sends one code per number per minute). */
const DEFAULT_RESEND_SECONDS = 60;

/**
 * Phone login, step 1: asks the backend to SMS a code and times the resend. The wait comes from
 * the backend; a 429 ("wait N seconds") keeps the code screen open instead of showing a failure.
 */
export const usePhoneLoginOtp = () => {
  const [sentTo, setSentTo] = useState<string | null>(null);
  const [secondsLeft, setSecondsLeft] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = setInterval(() => setSecondsLeft((s) => Math.max(0, s - 1)), 1000);
    return () => clearInterval(timer);
  }, [secondsLeft > 0]); // eslint-disable-line react-hooks/exhaustive-deps

  const mutation = useMutation({
    mutationFn: (phone: string) => authService.sendLoginOtp(phone),
    onSuccess: (response, phone) => {
      setSentTo(phone);
      setSecondsLeft(response.data?.resend_in_seconds ?? DEFAULT_RESEND_SECONDS);
    },
    onError: (err: unknown, phone) => {
      const status = (err as { response?: { status?: number } })?.response?.status;
      if (status === 429) {
        // A code already went out in the last minute: show that screen, with the wait the backend named.
        const wait = Number(/(\d+) seconds/.exec(errorMessage(err, ""))?.[1]);
        if (wait > 0) {
          setSentTo(phone);
          setSecondsLeft(wait);
          return;
        }
      }
      setError(errorMessage(err, "Could not send the code. Please try again."));
    },
  });

  const send = useCallback(
    (phone: string) => {
      if (mutation.isPending) return;
      setError(null);
      mutation.mutate(phone);
    },
    [mutation],
  );

  /** Back to the number screen (wrong number). The wait stays, so it cannot be used to skip it. */
  const reset = useCallback(() => {
    setSentTo(null);
    setError(null);
  }, []);

  return {
    send,
    reset,
    sentTo,
    sending: mutation.isPending,
    secondsLeft,
    error,
    clearError: () => setError(null),
  };
};
