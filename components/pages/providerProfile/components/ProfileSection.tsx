import React from "react";
import { Box, Typography } from "@mui/material";
import { COLORS } from "@/constants/colors";

interface ProfileSectionProps {
  id?: string;
  title: string;
  /** One line under the title. Kept short: it is read by people and by search engines. */
  sub?: string;
  children: React.ReactNode;
}

/** A page section with an h2, so the profile has a real outline instead of one heading. */
export default function ProfileSection({ id, title, sub, children }: ProfileSectionProps) {
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={id ? `${id}-title` : undefined}
      sx={{ scrollMarginTop: 96 }}
    >
      <Typography
        id={id ? `${id}-title` : undefined}
        component="h2"
        variant="h4"
        sx={{ color: COLORS.NEW_UI.INK, fontWeight: 700 }}
      >
        {title}
      </Typography>
      {sub && (
        <Typography sx={{ mt: 0.75, color: COLORS.TEXT.SECONDARY_LIGHT, fontSize: "0.95rem" }}>
          {sub}
        </Typography>
      )}
      <Box sx={{ mt: { xs: 2, md: 3 } }}>{children}</Box>
    </Box>
  );
}
