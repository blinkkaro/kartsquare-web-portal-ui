"use client";
import React from "react";
import { Box } from "@mui/material";
import DirectionsRoundedIcon from "@mui/icons-material/DirectionsRounded";
import ShareRoundedIcon from "@mui/icons-material/ShareRounded";
import ForumRoundedIcon from "@mui/icons-material/ForumRounded";
import CallRoundedIcon from "@mui/icons-material/CallRounded";
import WhatsAppIcon from "@mui/icons-material/WhatsApp";
import { COLORS } from "@/constants/colors";

export interface ProfileActionsProps {
  /** Opens the share menu. */
  onShare: (event: React.MouseEvent<HTMLElement>) => void;
  directionsHref?: string;
  /** Set only when the provider opted in to showing their number. */
  phone?: string;
  whatsappHref?: string;
  /** Stretch the buttons to fill the row (mobile bar). */
  fill?: boolean;
}

const pill = {
  minHeight: 44,
  px: 2.5,
  display: "inline-flex",
  alignItems: "center",
  justifyContent: "center",
  gap: 1,
  borderRadius: 999,
  fontSize: "0.95rem",
  fontWeight: 600,
  textDecoration: "none",
  border: 0,
  cursor: "pointer",
  fontFamily: "inherit",
  transition: "background-color 160ms ease, transform 120ms ease",
  "&:active": { transform: "scale(0.97)" },
  "&:focus-visible": { outline: `2px solid ${COLORS.PRIMARY_PURPLE}`, outlineOffset: 2 },
  "@media (prefers-reduced-motion: reduce)": {
    transition: "none",
    "&:active": { transform: "none" },
  },
} as const;

const primary = {
  ...pill,
  bgcolor: COLORS.PRIMARY_PURPLE,
  color: COLORS.WHITE,
  "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
} as const;
const soft = {
  ...pill,
  bgcolor: COLORS.PURPLE_ALPHA_10,
  color: COLORS.PRIMARY_PURPLE,
  "&:hover": { bgcolor: COLORS.PURPLE_ALPHA_20 },
} as const;

/** Send enquiry (primary), then the contact options this profile actually has. */
export default function ProfileActions({
  onShare,
  directionsHref,
  phone,
  whatsappHref,
  fill,
}: ProfileActionsProps) {
  return (
    <Box
      sx={{
        display: "flex",
        flexWrap: fill ? "nowrap" : "wrap",
        gap: 1.25,
        "& > *": fill ? { flex: 1, minWidth: 0 } : undefined,
      }}
    >
      <Box component="a" href="#enquiry" sx={primary}>
        <ForumRoundedIcon sx={{ fontSize: 20 }} />
        Send enquiry
      </Box>
      {phone && (
        <Box component="a" href={`tel:${phone}`} sx={soft} aria-label="Call">
          <CallRoundedIcon sx={{ fontSize: 20 }} />
          {!fill && "Call"}
        </Box>
      )}
      {whatsappHref && (
        <Box
          component="a"
          href={whatsappHref}
          target="_blank"
          rel="noopener noreferrer"
          sx={soft}
          aria-label="WhatsApp"
        >
          <WhatsAppIcon sx={{ fontSize: 20 }} />
          {!fill && "WhatsApp"}
        </Box>
      )}
      {directionsHref && (
        <Box
          component="a"
          href={directionsHref}
          target="_blank"
          rel="noopener noreferrer"
          sx={soft}
          aria-label="Directions"
        >
          <DirectionsRoundedIcon sx={{ fontSize: 20 }} />
          {!fill && "Directions"}
        </Box>
      )}
      <Box
        component="button"
        type="button"
        onClick={onShare}
        sx={soft}
        aria-label="Share this page"
      >
        <ShareRoundedIcon sx={{ fontSize: 20 }} />
        {!fill && "Share"}
      </Box>
    </Box>
  );
}
