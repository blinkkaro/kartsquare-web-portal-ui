"use client";

import { useEffect, useState } from "react";
import { Backdrop, Typography } from "@mui/material";
import { alpha } from "@mui/material/styles";
import { COLORS } from "@/constants/colors";
import { useAppSelector } from "@/store/hooks";
import LogoLoader from "./LogoLoader";

/** Below this, a task finishes before the overlay would be noticed; showing it only adds a flash. */
const SHOW_DELAY_MS = 150;

interface GlobalLoadingProps {
  /**
   * Force the loader on, with no delay and in the server HTML. Only for a gate that must cover the page before
   * hydration (`RegistrationGuard`); everything else uses `useGlobalLoader`.
   */
  open?: boolean;
}

/**
 * The app's one full-screen loader, mounted once in `app/providers.tsx` and driven by `useGlobalLoader`.
 * Blocks taps underneath (no double-submits) and fades rather than animating in, so it stays visible under
 * reduced motion.
 */
const GlobalLoading = ({ open }: GlobalLoadingProps) => {
  const active = useAppSelector((state) => state.ui.globalLoaderCount > 0);
  const message = useAppSelector((state) => state.ui.globalLoaderMessage);
  const [delayedVisible, setDelayedVisible] = useState(false);

  useEffect(() => {
    if (!active) return;
    const timer = window.setTimeout(() => setDelayedVisible(true), SHOW_DELAY_MS);
    return () => {
      window.clearTimeout(timer);
      setDelayedVisible(false);
    };
  }, [active]);

  const forced = open === true;
  const visible = forced || (active && delayedVisible);

  return (
    <Backdrop
      open={visible}
      transitionDuration={{ enter: 150, exit: 150 }}
      aria-live="polite"
      aria-busy={visible}
      sx={{
        zIndex: (theme) => theme.zIndex.modal + 10,
        bgcolor: alpha(COLORS.WHITE, 0.86),
        backdropFilter: "blur(6px)",
        flexDirection: "column",
        gap: 2,
        // A blocking overlay must swallow taps, including the native "back swipe" area.
        touchAction: "none",
      }}
    >
      <LogoLoader size={64} showText={!message} />
      {message && (
        <Typography variant="body2" sx={{ fontWeight: 600, color: "text.secondary" }}>
          {message}
        </Typography>
      )}
    </Backdrop>
  );
};

export default GlobalLoading;
