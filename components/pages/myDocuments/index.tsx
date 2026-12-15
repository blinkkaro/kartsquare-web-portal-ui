"use client";

import React from "react";
import { Box, Typography } from "@mui/material";
import ProfileWrapper from "@/components/common/profile/profileWrapper";
import { useTranslationContext } from "@/features/i18n/TranslationContext";

/**
 * The portal has no API that returns a person's uploaded documents, so this page must not show any.
 * It used to render a fixed ID number and a stock photo to every signed-in user, which looked like real data.
 */
function MyDocumentsView() {
  const { t } = useTranslationContext();

  return (
    <ProfileWrapper showBackButton>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 1 }}>
          {t("myDocuments")}
        </Typography>
      </Box>
      <Typography variant="body1" color="text.secondary">
        Documents you submit for review are kept private and are not shown here.
      </Typography>
    </ProfileWrapper>
  );
}

export default MyDocumentsView;
