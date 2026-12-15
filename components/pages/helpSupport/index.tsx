"use client";

import React from "react";
import { Box, Typography, Grid, MenuItem, useTheme } from "@mui/material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import LocalPhoneIcon from "@mui/icons-material/LocalPhone";
import EmailIcon from "@mui/icons-material/Email";
import KeyboardArrowDownIcon from "@mui/icons-material/KeyboardArrowDown";
import Input from "@/components/common/Input";
import Button from "@/components/common/Button";
import { COLORS } from "@/constants/colors";
import { useTranslationContext } from "@/features/i18n/TranslationContext";
import ProfileWrapper from "@/components/common/profile/profileWrapper";
import ContactCard from "./components/contactCard";

const SUPPORT_PHONE = "8005673985";
const SUPPORT_EMAIL = "contact@kartsquare.com";

interface HelpForm {
  issueType: string;
  issueDescription: string;
}

const helpSchema = yup.object({
  issueType: yup.string().required("Choose the type of issue"),
  issueDescription: yup
    .string()
    .trim()
    .min(10, "Tell us a little more (at least 10 characters)")
    .max(2000, "Keep it under 2000 characters")
    .required("Describe the issue"),
});

function HelpSupportView() {
  const { t } = useTranslationContext();
  const { control, handleSubmit } = useForm<HelpForm>({
    defaultValues: {
      issueType: "",
      issueDescription: "",
    },
    resolver: yupResolver(helpSchema),
  });
  const theme = useTheme();

  // There is no support-ticket API yet: open the user's own email app with the issue filled in.
  // Nothing is sent until they press send there.
  const onSubmit = (data: HelpForm) => {
    const label = issueTypes.find((o) => o.value === data.issueType)?.label ?? data.issueType;
    const subject = `Help request: ${label}`;
    window.location.assign(
      `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(data.issueDescription.trim())}`,
    );
  };

  const issueTypes = [
    { value: "", label: t("selectIssueType") },
    { value: "order", label: t("orderRelated") },
    { value: "payment", label: t("paymentRelated") },
    { value: "delivery", label: t("deliveryRelated") },
    { value: "other", label: t("other") },
  ];

  return (
    <ProfileWrapper showBackButton>
      <Box sx={{ mb: 4 }}>
        <Typography variant="h4" component="h1" sx={{ fontWeight: "bold" }}>
          {t("helpSupport")}
        </Typography>
      </Box>

      {/* Contact Info Cards */}
      <Grid container spacing={3} sx={{ mb: 5 }}>
        <Grid size={{ xs: 12, md: 6 }}>
          <ContactCard
            icon={LocalPhoneIcon}
            title={SUPPORT_PHONE}
            subtitle={t("customerService")}
            href={`tel:+91${SUPPORT_PHONE}`}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <ContactCard
            icon={EmailIcon}
            title={SUPPORT_EMAIL}
            subtitle={t("writeUsAt")}
            href={`mailto:${SUPPORT_EMAIL}`}
          />
        </Grid>
      </Grid>

      {/* Form Section */}
      <Box component="form" noValidate onSubmit={handleSubmit(onSubmit)}>
        <Box sx={{ mb: 3 }}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "medium" }}>
            {t("typeOfIssues")}
          </Typography>
          {/* Using Input component behaving like a select for UI purposes as per design image which shows generic input style with dropdown arrow */}
          <Input
            name="issueType"
            control={control}
            placeholder={t("selectIssueType")} // Placeholder from design image, though strange for issue type
            endIcon={null}
            select
            SelectProps={{
              displayEmpty: true,
              IconComponent: KeyboardArrowDownIcon,
              MenuProps: {
                PaperProps: {
                  sx: {
                    borderRadius: "12px",
                  },
                },
              },
            }}
            InputProps={{
              sx: {
                borderRadius: "12px",
                bgcolor:
                  theme.palette.mode === "dark"
                    ? COLORS.BACKGROUND.PRIMARY_DARK
                    : COLORS.BACKGROUND.PRIMARY_LIGHT,
              },
            }}
          >
            {issueTypes.map((option) => (
              <MenuItem key={option.value} value={option.value}>
                {option.label}
              </MenuItem>
            ))}
          </Input>
        </Box>

        <Box sx={{ mb: 4 }}>
          <Typography variant="subtitle2" sx={{ mb: 1, fontWeight: "medium" }}>
            {t("writeYourIssues")}
          </Typography>
          <Input
            name="issueDescription"
            control={control}
            placeholder={t("writeHere")}
            multiline
            rows={6}
            InputProps={{
              sx: {
                borderRadius: "16px",
                padding: "16px",
                bgcolor:
                  theme.palette.mode === "dark"
                    ? COLORS.BACKGROUND.PRIMARY_DARK
                    : COLORS.BACKGROUND.PRIMARY_LIGHT,
              },
            }}
            sx={{
              "& .MuiInputBase-root": {
                borderRadius: "16px",
                padding: "16px",
              },
            }}
          />
        </Box>

        <Button
          type="submit"
          variant="contained"
          sx={{
            width: "auto",
            minWidth: "200px",
            background: COLORS.PRIMARY_PURPLE,
          }}
        >
          {t("submit")}
        </Button>
        <Typography
          variant="caption"
          sx={{ display: "block", mt: 1.5, color: theme.palette.text.secondary }}
        >
          This opens your email app with your message ready to send to {SUPPORT_EMAIL}.
        </Typography>
      </Box>
    </ProfileWrapper>
  );
}

export default HelpSupportView;
