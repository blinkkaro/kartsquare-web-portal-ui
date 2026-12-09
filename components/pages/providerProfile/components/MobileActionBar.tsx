import React from "react";
import { Box } from "@mui/material";
import { COLORS } from "@/constants/colors";

/** Sticky enquiry bar for phones. The page adds bottom padding so nothing sits under it. */
export default function MobileActionBar({ children }: { children: React.ReactNode }) {
  return (
    <Box
      sx={{
        display: { xs: "block", md: "none" },
        position: "fixed",
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 1000,
        px: 1.5,
        pt: 1.25,
        pb: "calc(10px + env(safe-area-inset-bottom))",
        bgcolor: COLORS.WHITE,
        borderTop: `1px solid ${COLORS.NEW_UI.CARD_BORDER_LIGHT}`,
        boxShadow: "0 -4px 16px rgba(0,0,0,0.06)",
      }}
    >
      {children}
    </Box>
  );
}
