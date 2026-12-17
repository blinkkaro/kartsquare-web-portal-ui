"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NextLink from "next/link";
import { Box, Link, Typography } from "@mui/material";
import AuthCarouselWrapper from "@/components/auth/authCarouselWrapper";
import { LOGIN_REASON, safeNextPath } from "@/constants/authRoutes";
import { notifySessionEnded } from "@/lib/sessionNotice";
import { UserRegisterSteps } from "@/types/resgistrationFlow";
import { handleRegistrationStepNavigation } from "@/helper/registrationNavigation";
import { useAppDispatch } from "@/store/hooks";
import { loginWithPhoneOtp } from "@/features/ui/authSlice";
import { useTranslate } from "@/hooks/useTranslate";
import LoginForm from "./components/LoginForm";
import LoginHero from "./components/LoginHero";

export default function LoginView() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const dispatch = useAppDispatch();
  const role = searchParams.get("role");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { t } = useTranslate();

  // Sent here because the session ended: say so (the toast from the page they were on is lost on reload).
  const reason = searchParams.get("reason");
  useEffect(() => {
    if (reason === LOGIN_REASON.expired) notifySessionEnded();
  }, [reason]);

  const OnSubmit = async (phone_number: string, otp: string) => {
    try {
      setLoading(true);
      setError(null);
      const result = await dispatch(loginWithPhoneOtp({ phone_number, otp })).unwrap();

      if (result) {
        const user = result.user;
        const registerStep = user.register_step;

        // If registration is complete, go back to where they were sent from, or home
        if (
          registerStep === UserRegisterSteps.COMPLETED ||
          registerStep === UserRegisterSteps.PREFERENCES_ADDED ||
          registerStep === UserRegisterSteps.SUPPLIER_KYC_SUBMITTED
        ) {
          router.replace(safeNextPath(searchParams.get("next")) ?? "/");
          return;
        }

        // Otherwise, redirect to the required registration step
        handleRegistrationStepNavigation(dispatch, router, registerStep as UserRegisterSteps);
      }
    } catch (error: unknown) {
      // loginUser rejects with the backend's message (a string).
      setError(typeof error === "string" && error ? error : "An unexpected error occurred");
    } finally {
      setLoading(false);
    }
  };

  const handleBack = () => {
    router.push("/");
  };

  return (
    <AuthCarouselWrapper hero={<LoginHero />} showBackButton={true} backButtonAction={handleBack}>
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 1,
        }}
      >
        <Box sx={{ mb: { xs: 2.5, lg: 4 } }}>
          <Typography
            component="h1"
            variant="h3"
            sx={{ color: "text.primary", lineHeight: 1.2, mb: 1 }}
          >
            {t("welcome_back")}
          </Typography>
          <Typography
            color="text.secondary"
            sx={{ fontSize: { xs: "0.9rem", lg: "1rem" }, lineHeight: 1.5, maxWidth: 380 }}
          >
            {t("login_subtitle")}
          </Typography>
        </Box>
        <Link
          component={NextLink}
          href="/"
          style={{ textDecoration: "none", whiteSpace: "nowrap" }}
          sx={{
            fontSize: "0.875rem",
            fontWeight: 600,
            color: "text.secondary",
            mt: 0.5,
            "&:hover": { color: "text.primary" },
          }}
        >
          {t("skip")}
        </Link>
      </Box>
      <LoginForm role={role || ""} onVerify={OnSubmit} loading={loading} error={error} />
    </AuthCarouselWrapper>
  );
}
