"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Box } from "@mui/material";
import { visuallyHidden } from "@mui/utils";
import ArrowDownwardRoundedIcon from "@mui/icons-material/ArrowDownwardRounded";
import { COLORS } from "@/constants/colors";
import { usePrefersReducedMotion } from "@/hooks/usePrefersReducedMotion";
import { useTranslate } from "@/hooks/useTranslate";
import LogoLoader from "./Loader/LogoLoader";

/** How far (px, after resistance) the list must be pulled before letting go refreshes it. */
const THRESHOLD_PX = 64;
/** The furthest the list follows the finger. */
const MAX_PULL_PX = 96;
/** The finger moves twice as far as the list: the "rubber band" feel of a native list. */
const RESISTANCE = 0.5;

type Phase = "idle" | "pulling" | "armed" | "refreshing";

interface PullToRefreshProps {
  /** Reload the list; usually the page's TanStack Query `refetch`. The spinner stays until it settles. */
  onRefresh: () => Promise<unknown>;
  /** Turn the gesture off, e.g. while a drawer is open over the list. */
  disabled?: boolean;
  children: React.ReactNode;
}

/**
 * Pull down at the top of a list to reload it, the way native apps do. Touch screens only: on a laptop the
 * children render exactly as they would without it. Engages only when the page is scrolled to the very top
 * and the finger moves down, so ordinary scrolling is never hijacked. Under reduced motion the list does not
 * move; only the indicator fades in.
 */
export default function PullToRefresh({
  onRefresh,
  disabled = false,
  children,
}: PullToRefreshProps) {
  const { t } = useTranslate();
  const reduceMotion = usePrefersReducedMotion();
  const containerRef = useRef<HTMLDivElement>(null);
  const startY = useRef<number | null>(null);
  const pullRef = useRef(0);
  const [pull, setPull] = useState(0);
  const [phase, setPhase] = useState<Phase>("idle");
  const phaseRef = useRef<Phase>("idle");

  const setPhaseBoth = useCallback((next: Phase) => {
    phaseRef.current = next;
    setPhase(next);
  }, []);

  const setPullBoth = useCallback((next: number) => {
    pullRef.current = next;
    setPull(next);
  }, []);

  const refresh = useCallback(async () => {
    setPhaseBoth("refreshing");
    setPullBoth(THRESHOLD_PX);
    try {
      await onRefresh();
    } catch {
      // The list's own error state shows a failed reload; the gesture just ends.
    } finally {
      setPullBoth(0);
      setPhaseBoth("idle");
    }
  }, [onRefresh, setPhaseBoth, setPullBoth]);

  useEffect(() => {
    const el = containerRef.current;
    if (!el || disabled) return;
    if (!window.matchMedia("(pointer: coarse)").matches) return;

    const onStart = (event: TouchEvent) => {
      if (phaseRef.current === "refreshing" || event.touches.length !== 1) return;
      startY.current = window.scrollY <= 0 ? event.touches[0].clientY : null;
    };

    const onMove = (event: TouchEvent) => {
      if (startY.current === null || phaseRef.current === "refreshing") return;
      const delta = event.touches[0].clientY - startY.current;
      if (delta <= 0 || window.scrollY > 0) {
        // Scrolling up, or the page moved: this is a scroll, not a pull.
        if (pullRef.current !== 0) setPullBoth(0);
        if (phaseRef.current !== "idle") setPhaseBoth("idle");
        return;
      }
      // Stop the browser's own overscroll/refresh while the list follows the finger.
      if (event.cancelable) event.preventDefault();
      const next = Math.min(MAX_PULL_PX, delta * RESISTANCE);
      setPullBoth(next);
      setPhaseBoth(next >= THRESHOLD_PX ? "armed" : "pulling");
    };

    const onEnd = () => {
      if (startY.current === null) return;
      startY.current = null;
      if (phaseRef.current === "armed") {
        void refresh();
      } else if (phaseRef.current === "pulling") {
        setPullBoth(0);
        setPhaseBoth("idle");
      }
    };

    el.addEventListener("touchstart", onStart, { passive: true });
    // Not passive: it must be able to cancel the native overscroll while pulling.
    el.addEventListener("touchmove", onMove, { passive: false });
    el.addEventListener("touchend", onEnd, { passive: true });
    el.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      el.removeEventListener("touchstart", onStart);
      el.removeEventListener("touchmove", onMove);
      el.removeEventListener("touchend", onEnd);
      el.removeEventListener("touchcancel", onEnd);
    };
  }, [disabled, refresh, setPhaseBoth, setPullBoth]);

  const dragging = phase === "pulling" || phase === "armed";
  const progress = Math.min(1, pull / THRESHOLD_PX);
  const statusText =
    phase === "refreshing"
      ? t("refreshing")
      : phase === "armed"
        ? t("release_to_refresh")
        : phase === "pulling"
          ? t("pull_to_refresh")
          : "";

  return (
    <Box ref={containerRef} sx={{ position: "relative" }}>
      <Box
        aria-hidden
        sx={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: THRESHOLD_PX,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          pointerEvents: "none",
          opacity: phase === "idle" ? 0 : Math.max(0.2, progress),
          transition: dragging ? "none" : "opacity 200ms ease-out",
        }}
      >
        {phase === "refreshing" ? (
          <LogoLoader size={28} showText={false} />
        ) : (
          <ArrowDownwardRoundedIcon
            sx={{
              color: COLORS.PRIMARY_PURPLE,
              // Turns to point up once letting go would refresh.
              transform: `rotate(${phase === "armed" ? 180 : 0}deg)`,
              transition: "transform 150ms ease-out",
            }}
          />
        )}
      </Box>
      <Box
        sx={{
          transform: reduceMotion ? "none" : `translateY(${pull}px)`,
          // Follows the finger with no lag while dragging; eases back when let go.
          transition: dragging ? "none" : "transform 250ms ease-out",
          ...(reduceMotion && phase !== "idle" ? { pt: `${THRESHOLD_PX}px` } : {}),
        }}
      >
        {children}
      </Box>
      <Box component="span" role="status" aria-live="polite" sx={visuallyHidden}>
        {statusText}
      </Box>
    </Box>
  );
}
