"use client";

import React from "react";
import Link from "next/link";
import { Box, Typography, useTheme, Stack } from "@mui/material";
import ChevronRightIcon from "@mui/icons-material/ChevronRight";
import { COLORS } from "@/constants/colors";
import GradientIcon from "@/components/common/GradientIcon";

interface CustomBoxProps {
  icon: React.ReactNode;
  label: string;
  path: string;
  onClick?: () => void;
}

const CustomBox: React.FC<CustomBoxProps> = ({ icon, label, path, onClick }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  const boxContent = (
    <Box
      sx={{
        p: 2,
        borderRadius: 4,
        bgcolor: isDark ? COLORS.BACKGROUND.PRIMARY_DARK : COLORS.BACKGROUND.PRIMARY_LIGHT, // Using paper background
        border: `1px solid ${isDark ? COLORS.BORDER.DEFAULT_DARK : COLORS.BORDER.DEFAULT_LIGHT}`,
        minWidth: { xs: 140, sm: 160 },
        transition: "all 0.3s ease",
        cursor: "pointer",
        "&:hover": {
          borderColor: COLORS.BORDER.HOVER_LIGHT,
          transform: "translateY(-2px)",
          boxShadow: COLORS.SHADOW.DEFAULT,
        },
        height: { xs: 110, sm: 120 },
      }}
    >
      <Stack spacing={{ xs: 1.5, sm: 2 }}>
        {/* Top Row: Icon and Arrow */}
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            width: "100%",
            height: { xs: "2rem", sm: "2.5rem" },
            background: isDark
              ? `linear-gradient(to right, transparent 20%, ${COLORS.BACKGROUND.PAPER_DARK} 80%)`
              : `linear-gradient(to right, ${COLORS.WHITE} 20%, ${COLORS.LIGHT_GRAY} 80%)`,
            borderRadius: 50,
          }}
        >
          {/* Icon Wrapper (Thumb) */}
          <Box
            sx={{
              width: { xs: 28, sm: 32 },
              height: { xs: 28, sm: 32 },
              borderRadius: "50%",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              bgcolor: isDark ? COLORS.WHITE : COLORS.LIGHT_GRAY,
              boxShadow: COLORS.SHADOW.DEFAULT,
            }}
          >
            <GradientIcon sx={{ fontSize: { xs: 18, sm: 16, color: "white" } }}>
              {icon}
            </GradientIcon>
          </Box>

          {/* Arrow Icon */}
          <Box sx={{ pr: 1, display: "flex", alignItems: "center" }}>
            <ChevronRightIcon
              sx={{
                fontSize: { xs: 16, sm: 20 },
                bgcolor: isDark ? COLORS.BACKGROUND.PAPER_DARK : COLORS.WHITE,
                borderRadius: "50%",
                //   p:2,
                color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.PRIMARY_LIGHT,
              }}
            />
          </Box>
        </Box>

        {/* Bottom Row: Label */}
        <Typography
          variant="body2"
          sx={{
            fontWeight: 500,
            fontSize: { xs: "0.875rem", sm: "1rem" },
            color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.PRIMARY_LIGHT,
          }}
        >
          {label}
        </Typography>
      </Stack>
    </Box>
  );

  // An action (Logout, Change password) is a real button: reachable by keyboard, announced as a button.
  // A destination is a link.
  if (onClick) {
    return (
      <Box
        component="button"
        type="button"
        onClick={onClick}
        sx={{
          display: "block",
          width: "100%",
          p: 0,
          border: "none",
          bgcolor: "transparent",
          font: "inherit",
          textAlign: "left",
          cursor: "pointer",
          borderRadius: 4,
          "&:focus-visible": { outline: `2px solid ${COLORS.PRIMARY_PURPLE}`, outlineOffset: 2 },
        }}
      >
        {boxContent}
      </Box>
    );
  }

  return (
    <Box
      component={Link}
      href={path}
      sx={{
        display: "block",
        textDecoration: "none",
        borderRadius: 4,
        "&:focus-visible": { outline: `2px solid ${COLORS.PRIMARY_PURPLE}`, outlineOffset: 2 },
      }}
    >
      {boxContent}
    </Box>
  );
};

export default CustomBox;
