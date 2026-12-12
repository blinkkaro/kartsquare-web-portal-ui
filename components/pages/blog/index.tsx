"use client";

import React from "react";
import { Box, Typography, Container } from "@mui/material";
import BackButton from "@/components/common/BackButton";
import { useTranslationContext } from "@/features/i18n/TranslationContext";

function BlogView() {
  const { t } = useTranslationContext();

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <BackButton sx={{ mb: 2 }} />
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
          {t("blogs")}
        </Typography>
      </Box>

      {/* Provider blogs have no API on this page yet, so no sample posts are shown. */}
      <Typography variant="body1" color="text.secondary">
        You have not published any blog posts yet.
      </Typography>
    </Container>
  );
}

export default BlogView;
