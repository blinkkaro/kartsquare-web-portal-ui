"use client";

import React, { useEffect, useRef } from "react";
import Link from "next/link";
import { Box, Typography, Stack } from "@mui/material";
import { PasswordOutlined, StorefrontOutlined, ArrowForwardRounded } from "@mui/icons-material";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { COLORS } from "@/constants/colors";
import { useTranslate } from "@/hooks/useTranslate";
import { usePhoneLoginOtp } from "@/hooks/usePhoneLoginOtp";
import { formatTime } from "@/helper/helper";
import ErrorMessage from "@/components/common/ErrorMessage";
import Button from "@/components/common/Button";
import Input from "@/components/common/Input";
import { OtpSchema, PhoneSchema, type OtpFormData, type PhoneFormData } from "../loginSchema";

/** Taller, larger fields than the app default, so the phone and code boxes match the 48px button. */
const fieldSx = {
  "& .MuiOutlinedInput-root": { borderRadius: "14px" },
  "& .MuiOutlinedInput-root .MuiInputBase-input": { py: 1.75, fontSize: "1rem" },
};

const labelSx = { mb: 1, fontWeight: 600, fontSize: { lg: "0.875rem", xl: "1rem" } };

export default function LoginForm({
  role,
  onVerify,
  loading,
  error,
}: {
  role: string;
  /** The code the person typed, with the number it was sent to. */
  onVerify: (phone: string, otp: string) => void;
  loading: boolean;
  error: string | null;
}) {
  const { t } = useTranslate();
  const otp = usePhoneLoginOtp();
  const otpField = useRef<HTMLInputElement>(null);

  const phoneForm = useForm<PhoneFormData>({
    resolver: yupResolver(PhoneSchema(t)),
    defaultValues: { phone_number: "" },
  });
  const otpForm = useForm<OtpFormData>({
    resolver: yupResolver(OtpSchema(t)),
    defaultValues: { otp: "" },
  });

  const awaitingCode = otp.sentTo !== null;

  // A fresh code makes the one typed for the old code useless; focus the code box when the screen opens.
  useEffect(() => {
    if (!awaitingCode) return;
    otpForm.reset({ otp: "" });
    otpField.current?.focus();
  }, [awaitingCode]); // eslint-disable-line react-hooks/exhaustive-deps

  const sendCode = phoneForm.handleSubmit(({ phone_number }) => otp.send(phone_number));
  const verifyCode = otpForm.handleSubmit(({ otp: code }) => onVerify(otp.sentTo!, code));
  const shownError = error ?? otp.error;

  return (
    <Box sx={{ width: "100%" }}>
      <ErrorMessage isVisible={!!shownError} error={shownError!} />

      {!awaitingCode ? (
        <Box component="form" noValidate onSubmit={sendCode}>
          <Stack spacing={{ xs: 2, sm: 3, lg: 2, xl: 3 }}>
            <Box>
              <Typography variant="subtitle2" sx={labelSx}>
                {t("loginPhoneLabel")}
              </Typography>
              <Input
                name="phone_number"
                control={phoneForm.control}
                fullWidth
                placeholder="98765 43210"
                autoComplete="tel-national"
                inputProps={{ inputMode: "numeric", maxLength: 10 }}
                sx={fieldSx}
                startIcon={
                  <Typography
                    component="span"
                    sx={{
                      pr: 1.5,
                      mr: 1.5,
                      fontWeight: 600,
                      color: "text.primary",
                      borderRight: "1px solid",
                      borderColor: "divider",
                    }}
                  >
                    +91
                  </Typography>
                }
              />
            </Box>
            <Button isLoading={otp.sending} type="submit">
              {t("sendOtp")}
            </Button>
          </Stack>
        </Box>
      ) : (
        <Box component="form" noValidate onSubmit={verifyCode}>
          <Stack spacing={{ xs: 2, sm: 3, lg: 2, xl: 3 }}>
            <Box>
              <Typography variant="subtitle2" sx={labelSx}>
                {t("otpSentTo")} +91 {otp.sentTo}
              </Typography>
              <Input
                name="otp"
                control={otpForm.control}
                fullWidth
                placeholder="------"
                autoComplete="one-time-code"
                inputRef={otpField}
                inputProps={{
                  inputMode: "numeric",
                  maxLength: 6,
                  "aria-label": t("loginOtpLabel"),
                  style: { letterSpacing: "0.5em", fontWeight: 700 },
                }}
                sx={fieldSx}
                startIcon={<PasswordOutlined color="action" />}
                onChange={(e) => {
                  // Digits only: a pasted "123 456" still works.
                  const digits = e.target.value.replace(/\D/g, "").slice(0, 6);
                  otpForm.setValue("otp", digits, {
                    shouldValidate: otpForm.formState.isSubmitted,
                  });
                }}
              />
            </Box>
            <Button isLoading={loading} type="submit">
              {t("verify")}
            </Button>
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Button
                variant="text"
                type="button"
                onClick={() => {
                  otpForm.reset({ otp: "" });
                  otp.reset();
                }}
                disabled={loading}
              >
                {t("changeNumber")}
              </Button>
              {otp.secondsLeft > 0 ? (
                <Typography variant="body2" color="text.secondary">
                  {t("resendOtpIn")}{" "}
                  <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>
                    {formatTime(otp.secondsLeft)}
                  </Box>
                </Typography>
              ) : (
                <Button
                  variant="text"
                  type="button"
                  isLoading={otp.sending}
                  disabled={loading}
                  onClick={() => {
                    // A new code makes the one typed for the old code useless.
                    otpForm.reset({ otp: "" });
                    otp.send(otp.sentTo!);
                  }}
                >
                  {t("resend_otp")}
                </Button>
              )}
            </Box>
            <Typography variant="caption" color="text.secondary">
              {t("loginNoAccountHint")}
            </Typography>
          </Stack>
        </Box>
      )}

      <Box
        sx={{
          mt: { xs: 2.5, sm: 3 },
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 1,
        }}
      >
        <Typography
          variant="body2"
          color="text.secondary"
          sx={{ fontSize: { xs: "0.8rem", lg: "0.875rem" } }}
        >
          {t("no_account")}{" "}
          <Link
            href={`/signUp?role=${role}`}
            style={{ color: "inherit", textDecoration: "underline", fontWeight: 700 }}
          >
            {t("sign_up")}
          </Link>
        </Typography>
      </Box>

      {/* Service providers sign up through the business listing (WhatsApp OTP first), not /signUp. */}
      <Box
        component="section"
        aria-labelledby="provider-signup-title"
        sx={{
          mt: { xs: 3, sm: 4 },
          pt: { xs: 2.5, sm: 3 },
          borderTop: "1px solid",
          borderColor: "divider",
          display: "flex",
          alignItems: "center",
          flexWrap: "wrap",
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
            flexShrink: 0,
            color: COLORS.PRIMARY_PURPLE,
            bgcolor: COLORS.PURPLE_ALPHA_10,
          }}
        >
          <StorefrontOutlined sx={{ fontSize: 22 }} aria-hidden />
        </Box>
        <Box sx={{ flex: 1, minWidth: 200 }}>
          <Typography
            id="provider-signup-title"
            sx={{ fontWeight: 600, fontSize: "0.9375rem", color: "text.primary" }}
          >
            {t("provider_signup_title")}
          </Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.25 }}>
            {t("provider_signup_subtitle")}
          </Typography>
        </Box>
        <Box
          component={Link}
          href="/business-listing"
          sx={{
            display: "inline-flex",
            alignItems: "center",
            gap: 0.5,
            minHeight: 44,
            color: COLORS.PRIMARY_PURPLE,
            fontWeight: 600,
            fontSize: "0.875rem",
            textDecoration: "none",
            "&:hover": { textDecoration: "underline" },
          }}
        >
          {t("listYourBusiness")}
          <ArrowForwardRounded sx={{ fontSize: 18 }} aria-hidden />
        </Box>
      </Box>
    </Box>
  );
}
