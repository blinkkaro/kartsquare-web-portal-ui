"use client";

import React, { useState } from "react";
import { Box, Typography, Tabs, Tab, Container } from "@mui/material";
import BackButton from "@/components/common/BackButton";
import { useTranslationContext, type TranslationKey } from "@/features/i18n/TranslationContext";

function SavedView() {
  const [value, setValue] = useState(0);
  const { t } = useTranslationContext();

  const tabKeys: TranslationKey[] = [
    "services",
    "products",
    "serviceProviders",
    "suppliers",
    "brands",
    "events",
    "blogs",
  ];

  const handleChange = (event: React.SyntheticEvent, newValue: number) => {
    setValue(newValue);
  };

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Box sx={{ mb: 4 }}>
        <BackButton sx={{ mb: 2 }} />
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold", mb: 3 }}>
          {t("saved")}
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: "divider" }}>
          <Tabs
            value={value}
            onChange={handleChange}
            variant="scrollable"
            scrollButtons="auto"
            aria-label="saved categories tabs"
            sx={{
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: "medium",
                fontSize: "1rem",
                minWidth: "auto",
                mr: 3,
                color: "text.secondary",
                "&.Mui-selected": {
                  color: "primary.main",
                  fontWeight: "bold",
                },
              },
              "& .MuiTabs-indicator": {
                height: 3,
                borderRadius: "3px 3px 0 0",
              },
            }}
          >
            {tabKeys.map((key, index) => (
              <Tab key={index} label={t(key)} />
            ))}
          </Tabs>
        </Box>
      </Box>

      {/* No saved-items API is wired to this page yet, so every tab shows the honest empty state. */}
      <Box sx={{ py: 4, textAlign: "center" }}>
        <Typography variant="body1" color="text.secondary">
          {t("noItemsSaved")} {t(tabKeys[value])}
        </Typography>
      </Box>
    </Container>
  );
}

export default SavedView;
