import { useCallback } from "react";
import { hideGlobalLoader, showGlobalLoader } from "@/features/ui/uiSlice";
import { useAppDispatch } from "@/store/hooks";

/**
 * The one full-screen loader, for actions that must finish before the person can carry on (signing out,
 * submitting a request, saving a profile). Lists and pages load with skeletons or `CenteredLoader` instead:
 * covering the whole screen for a background fetch feels slow.
 *
 * `withLoader(task, "Saving…")` shows the loader, runs the task, and always hides it again, even when the
 * task throws.
 */
export const useGlobalLoader = () => {
  const dispatch = useAppDispatch();

  const show = useCallback((message?: string) => dispatch(showGlobalLoader(message)), [dispatch]);
  const hide = useCallback(() => dispatch(hideGlobalLoader()), [dispatch]);

  const withLoader = useCallback(
    async <T>(task: () => Promise<T>, message?: string): Promise<T> => {
      dispatch(showGlobalLoader(message));
      try {
        return await task();
      } finally {
        dispatch(hideGlobalLoader());
      }
    },
    [dispatch],
  );

  return { show, hide, withLoader };
};
