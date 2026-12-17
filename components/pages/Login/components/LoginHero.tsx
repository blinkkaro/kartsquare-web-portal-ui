"use client";

import React from "react";
import Image from "next/image";
import { Box, Typography } from "@mui/material";
import {
  ArrowForwardRounded,
  CheckRounded,
  SearchRounded,
  VerifiedRounded,
} from "@mui/icons-material";
import { COLORS } from "@/constants/colors";
import { useTranslate } from "@/hooks/useTranslate";

/** The wrapper puts a 40px back arrow at top 24; this centres the 36px lockup on the same row. */
const LOCKUP_TOP = 26;

const CARD_SHADOW = "0 18px 40px rgba(42, 13, 115, 0.14), 0 2px 6px rgba(42, 13, 115, 0.06)";

/** The three float loops are slow and small; they only run when the visitor has not asked for less motion. */
const floatMotion = (seconds: number, delay = 0) => ({
  "@media (prefers-reduced-motion: no-preference)": {
    animation: `loginHeroFloat ${seconds}s ease-in-out ${delay}s infinite`,
  },
});

const card = {
  position: "absolute",
  bgcolor: COLORS.WHITE,
  borderRadius: "20px",
  boxShadow: CARD_SHADOW,
} as const;

/** A grey bar standing in for text, so the card reads as a UI without saying anything. */
const Bar = ({ width }: { width: string }) => (
  <Box sx={{ height: 8, width, borderRadius: 999, bgcolor: COLORS.PURPLE_ALPHA_10 }} />
);

/** The decorative product collage. Hidden from assistive tech: it says nothing the heading does not. */
function Collage() {
  return (
    <Box
      aria-hidden
      sx={{
        position: "relative",
        width: "100%",
        height: 356,
        display: { xs: "none", lg: "block" },
        "@keyframes loginHeroFloat": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-8px)" },
        },
      }}
    >
      {/* Depth: a soft disc and a dotted field behind the cards. */}
      <Box
        sx={{
          position: "absolute",
          inset: "6% 2% 2% 6%",
          borderRadius: "40px",
          background: `linear-gradient(160deg, ${COLORS.PURPLE_ALPHA_10} 0%, ${COLORS.PURPLE_ALPHA_04} 100%)`,
          border: `1px solid ${COLORS.PURPLE_ALPHA_10}`,
        }}
      />
      <Box
        component="svg"
        viewBox="0 0 120 120"
        sx={{ position: "absolute", top: -6, right: 6, width: 120, height: 120, opacity: 0.55 }}
      >
        <defs>
          <pattern id="login-hero-dots" width="12" height="12" patternUnits="userSpaceOnUse">
            <circle cx="2" cy="2" r="1.5" fill={COLORS.PRIMARY_PURPLE} fillOpacity="0.35" />
          </pattern>
        </defs>
        <rect width="120" height="120" fill="url(#login-hero-dots)" />
      </Box>

      {/* Search */}
      <Box
        sx={{
          ...card,
          top: 8,
          left: "4%",
          right: "10%",
          height: 52,
          borderRadius: 999,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
          pl: 2,
          pr: 0.75,
        }}
      >
        <SearchRounded sx={{ color: "text.secondary", fontSize: 22 }} />
        <Typography noWrap sx={{ flex: 1, fontSize: "0.875rem", color: "text.secondary" }}>
          Deep cleaning in Malviya Nagar
        </Typography>
        <Box
          sx={{
            width: 38,
            height: 38,
            borderRadius: "50%",
            bgcolor: COLORS.PRIMARY_PURPLE,
            color: COLORS.WHITE,
            display: "grid",
            placeItems: "center",
          }}
        >
          <ArrowForwardRounded sx={{ fontSize: 20 }} />
        </Box>
      </Box>

      {/* Provider */}
      <Box sx={{ ...card, top: 84, left: 0, width: "74%", p: 2.5 }}>
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box sx={{ position: "relative" }}>
            <Box
              sx={{
                width: 52,
                height: 52,
                borderRadius: "50%",
                display: "grid",
                placeItems: "center",
                color: COLORS.WHITE,
                fontWeight: 700,
                fontSize: "1.05rem",
                background: `linear-gradient(135deg, ${COLORS.PRIMARY_PURPLE} 0%, ${COLORS.PURPLE_DEEP} 100%)`,
              }}
            >
              RH
            </Box>
            <VerifiedRounded
              sx={{
                position: "absolute",
                right: -4,
                bottom: -2,
                fontSize: 22,
                color: COLORS.SUCCESS_GREEN,
                bgcolor: COLORS.WHITE,
                borderRadius: "50%",
              }}
            />
          </Box>
          <Box sx={{ minWidth: 0 }}>
            <Typography noWrap sx={{ fontWeight: 600, color: "text.primary", lineHeight: 1.3 }}>
              Ritu Home Services
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Home cleaning · Jaipur
            </Typography>
          </Box>
        </Box>
        <Box sx={{ mt: 2.5, display: "grid", gap: 1 }}>
          <Bar width="86%" />
          <Bar width="58%" />
        </Box>
        <Box
          sx={{ mt: 2.5, display: "flex", alignItems: "center", justifyContent: "space-between" }}
        >
          <Box sx={{ display: "flex", gap: 0.75 }}>
            {["Cleaning", "Jaipur"].map((chip) => (
              <Box
                key={chip}
                sx={{
                  px: 1.25,
                  py: 0.25,
                  borderRadius: 999,
                  fontSize: "0.75rem",
                  fontWeight: 600,
                  color: COLORS.PRIMARY_PURPLE,
                  bgcolor: COLORS.PURPLE_ALPHA_10,
                }}
              >
                {chip}
              </Box>
            ))}
          </Box>
          <Box
            sx={{
              px: 2,
              py: 0.75,
              borderRadius: 999,
              fontSize: "0.8125rem",
              fontWeight: 600,
              color: COLORS.WHITE,
              bgcolor: COLORS.PRIMARY_PURPLE,
            }}
          >
            Book
          </Box>
        </Box>
      </Box>

      {/* Confirmation */}
      <Box
        sx={{
          ...card,
          ...floatMotion(7),
          bottom: 0,
          right: 0,
          width: "58%",
          p: 2,
          display: "flex",
          alignItems: "center",
          gap: 1.5,
        }}
      >
        <Box
          sx={{
            width: 40,
            height: 40,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            color: COLORS.WHITE,
            bgcolor: COLORS.SUCCESS_GREEN,
            flexShrink: 0,
          }}
        >
          <CheckRounded sx={{ fontSize: 22 }} />
        </Box>
        <Box sx={{ minWidth: 0 }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: "0.9rem", color: "text.primary" }}>
            Booking confirmed
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            Tomorrow · 10:30 AM
          </Typography>
        </Box>
      </Box>

      {/* Verified chip */}
      <Box
        sx={{
          ...card,
          ...floatMotion(9, 1.2),
          top: 64,
          right: 0,
          px: 1.75,
          py: 1,
          borderRadius: 999,
          display: "flex",
          alignItems: "center",
          gap: 0.75,
          color: COLORS.WHITE,
          bgcolor: COLORS.PURPLE_DEEP,
        }}
      >
        <VerifiedRounded sx={{ fontSize: 18 }} />
        <Typography sx={{ fontSize: "0.8125rem", fontWeight: 600, color: "inherit" }}>
          Verified provider
        </Typography>
      </Box>
    </Box>
  );
}

/** Phone-sized echo of the collage: one provider and one confirmation, small enough to keep the form in view. */
function MobileStrip() {
  return (
    <Box
      aria-hidden
      sx={{
        display: { xs: "block", lg: "none" },
        position: "relative",
        width: "100%",
        maxWidth: 320,
        height: 118,
        mt: 1,
        "@keyframes loginHeroFloat": {
          "0%, 100%": { transform: "translateY(0)" },
          "50%": { transform: "translateY(-5px)" },
        },
      }}
    >
      <Box
        sx={{
          ...card,
          top: 0,
          left: 0,
          width: "78%",
          p: 1.5,
          borderRadius: "16px",
          display: "flex",
          alignItems: "center",
          gap: 1.25,
        }}
      >
        <Box sx={{ position: "relative", flexShrink: 0 }}>
          <Box
            sx={{
              width: 40,
              height: 40,
              borderRadius: "50%",
              display: "grid",
              placeItems: "center",
              color: COLORS.WHITE,
              fontWeight: 700,
              fontSize: "0.9rem",
              background: `linear-gradient(135deg, ${COLORS.PRIMARY_PURPLE} 0%, ${COLORS.PURPLE_DEEP} 100%)`,
            }}
          >
            RH
          </Box>
          <VerifiedRounded
            sx={{
              position: "absolute",
              right: -4,
              bottom: -2,
              fontSize: 18,
              color: COLORS.SUCCESS_GREEN,
              bgcolor: COLORS.WHITE,
              borderRadius: "50%",
            }}
          />
        </Box>
        <Box sx={{ minWidth: 0, textAlign: "left" }}>
          <Typography noWrap sx={{ fontWeight: 600, fontSize: "0.875rem", color: "text.primary" }}>
            Ritu Home Services
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            Home cleaning · Jaipur
          </Typography>
        </Box>
      </Box>

      <Box
        sx={{
          ...card,
          ...floatMotion(7),
          bottom: 0,
          right: 0,
          px: 1.5,
          py: 1,
          borderRadius: "14px",
          display: "flex",
          alignItems: "center",
          gap: 1,
        }}
      >
        <Box
          sx={{
            width: 28,
            height: 28,
            borderRadius: "50%",
            display: "grid",
            placeItems: "center",
            color: COLORS.WHITE,
            bgcolor: COLORS.SUCCESS_GREEN,
            flexShrink: 0,
          }}
        >
          <CheckRounded sx={{ fontSize: 16 }} />
        </Box>
        <Box sx={{ textAlign: "left" }}>
          <Typography
            sx={{ fontWeight: 600, fontSize: "0.8125rem", color: "text.primary", lineHeight: 1.25 }}
          >
            Booking confirmed
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Tomorrow · 10:30 AM
          </Typography>
        </Box>
      </Box>
    </Box>
  );
}

/** The left panel of the login page: brand, a product collage (large screens), one promise. */
export default function LoginHero() {
  const { t } = useTranslate();

  return (
    <Box
      sx={{
        width: "100%",
        maxWidth: 480,
        display: "flex",
        flexDirection: "column",
        alignItems: { xs: "center", lg: "flex-start" },
        textAlign: { xs: "center", lg: "left" },
        gap: { xs: 1, lg: 5 },
        pt: { xs: 7, lg: 0 },
      }}
    >
      {/* On phones the lockup sits in the top row, on the same row as the wrapper's back arrow, centred. */}
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: 1.25,
          position: { xs: "absolute", lg: "static" },
          top: { xs: LOCKUP_TOP, lg: "auto" },
          left: { xs: "50%", lg: "auto" },
          transform: { xs: "translateX(-50%)", lg: "none" },
        }}
      >
        <Image src="/logo.svg" alt="" width={36} height={36} priority />
        <Typography
          sx={{
            fontWeight: 700,
            fontSize: { xs: "1.25rem", lg: "1.5rem" },
            letterSpacing: "-0.01em",
            color: "text.primary",
          }}
        >
          kartsquare
        </Typography>
      </Box>

      <Collage />

      <Box>
        <Typography
          component="p"
          variant="h3"
          sx={{ display: { xs: "none", lg: "block" }, color: "text.primary", mb: 1.5 }}
        >
          {t("loginHeroTitle")}
        </Typography>
        <Typography
          color="text.secondary"
          sx={{
            fontSize: { xs: "0.9rem", lg: "1.0625rem" },
            fontWeight: { xs: 600, lg: 400 },
            maxWidth: 420,
            lineHeight: 1.5,
          }}
        >
          {t("loginHeroSubtitle")}
        </Typography>
      </Box>

      <MobileStrip />
    </Box>
  );
}
