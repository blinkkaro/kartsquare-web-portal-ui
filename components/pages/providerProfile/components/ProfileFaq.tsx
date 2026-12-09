import React from "react";
import { Box, Typography } from "@mui/material";
import { COLORS } from "@/constants/colors";
import type { FaqItem } from "@/lib/profileFacts";

/** Plain open questions and answers, built from real profile fields. Not marked up as FAQPage (Google no longer shows it for commercial sites). */
export default function ProfileFaq({ items }: { items: FaqItem[] }) {
  if (items.length === 0) return null;
  return (
    <Box>
      {items.map((f) => (
        <Box key={f.q} sx={{ py: 2.5, borderTop: `1px solid ${COLORS.NEW_UI.DIVIDER_LIGHT}` }}>
          <Typography
            component="h3"
            sx={{ fontSize: "1.05rem", fontWeight: 600, color: COLORS.NEW_UI.INK }}
          >
            {f.q}
          </Typography>
          <Typography sx={{ mt: 0.75, lineHeight: 1.7, color: COLORS.TEXT.SECONDARY_LIGHT }}>
            {f.a}
          </Typography>
        </Box>
      ))}
    </Box>
  );
}
