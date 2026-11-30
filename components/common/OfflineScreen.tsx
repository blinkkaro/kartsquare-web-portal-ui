"use client";

import { useCallback, useEffect, useState } from "react";
import { Box, Button, Fade, Typography } from "@mui/material";
import WifiOffRoundedIcon from "@mui/icons-material/WifiOffRounded";
import { useQueryClient } from "@tanstack/react-query";
import { COLORS } from "@/constants/colors";

/**
 * Covers the app while the device has no connection, so the person sees why nothing loads instead of
 * spinners that never stop. Goes away on its own when the connection returns, and refetches what failed.
 */
const OfflineScreen = () => {
  const queryClient = useQueryClient();
  const [offline, setOffline] = useState(false);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    const update = () => setOffline(!window.navigator.onLine);
    update();
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => {
      window.removeEventListener("online", update);
      window.removeEventListener("offline", update);
    };
  }, []);

  const retry = useCallback(() => {
    setChecking(true);
    window.setTimeout(() => {
      setChecking(false);
      if (window.navigator.onLine) {
        setOffline(false);
        void queryClient.refetchQueries({ type: "active" });
      }
    }, 600);
  }, [queryClient]);

  return (
    <Fade in={offline} unmountOnExit>
      <Box
        role="alertdialog"
        aria-labelledby="offline-title"
        sx={{
          position: "fixed",
          inset: 0,
          zIndex: (theme) => theme.zIndex.modal + 20,
          bgcolor: "background.default",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: 2,
          px: 3,
          textAlign: "center",
        }}
      >
        <Box
          sx={{
            width: 88,
            height: 88,
            borderRadius: "50%",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            bgcolor: "action.hover",
            color: COLORS.PRIMARY_PURPLE,
          }}
        >
          <WifiOffRoundedIcon sx={{ fontSize: 44 }} />
        </Box>
        <Typography id="offline-title" variant="h6" sx={{ fontWeight: 700 }}>
          You&apos;re offline
        </Typography>
        <Typography variant="body2" sx={{ color: "text.secondary", maxWidth: 320 }}>
          Check your mobile data or Wi-Fi. We&apos;ll pick up where you left off as soon as
          you&apos;re back.
        </Typography>
        <Button
          variant="contained"
          onClick={retry}
          disabled={checking}
          sx={{ mt: 1, minWidth: 160, minHeight: 48, borderRadius: 3, textTransform: "none" }}
        >
          {checking ? "Checking…" : "Try again"}
        </Button>
      </Box>
    </Fade>
  );
};

export default OfflineScreen;
