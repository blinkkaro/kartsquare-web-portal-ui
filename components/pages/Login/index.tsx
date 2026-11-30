"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import NextLink from "next/link";
import { Box, Link } from "@mui/material";
import AuthCarouselWrapper, { type CarouselItem } from "@/components/auth/authCarouselWrapper";
import { LOGIN_REASON, safeNextPath } from "@/constants/authRoutes";
import { notifySessionEnded } from "@/lib/sessionNotice";
import { UserRegisterSteps } from "@/types/resgistrationFlow";
import { handleRegistrationStepNavigation } from "@/helper/registrationNavigation";
import { useAppDispatch } from "@/store/hooks";
import { loginUser } from "@/features/ui/authSlice";
import { useTranslate } from "@/hooks/useTranslate";
import Title from "@/components/auth/title";
import { type LoginFormData } from "./loginSchema";
import LoginForm from "./components/LoginForm";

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

  const carouselData: CarouselItem[] = [
    {
      image: "/auth/VerifyPopup.svg",
      title: t("verifyEmailTitle"),
      subtitle: t("verifyEmailSubTitle"),
    },
    {
      image: "/auth/VerifyDocuments.svg",
      title: t("verifyDocumentTitle"),
      subtitle: t("verifyDocumentSubTitle"),
    },
    {
      image: "/auth/Preferences.svg",
      title: t("preferencesTitle"),
      subtitle: t("preferencesSubTitle"),
    },
  ];

  const OnSubmit = async (data: LoginFormData) => {
    try {
      setLoading(true);
      setError(null);
      // if (!role) {
      //   setError("Role is missing. Please try again.");
      //   setLoading(false);
      //   return;
      // }
      // const Role = role.toString().toUpperCase();

      // Dispatch loginUser thunk
      const result = await dispatch(loginUser({ ...data })).unwrap();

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
    <AuthCarouselWrapper
      carouselItems={carouselData}
      showBackButton={true}
      backButtonAction={handleBack}
    >
      <Box
        sx={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-start",
          gap: 1,
        }}
      >
        <Title title={t("welcome_back")} subtitle={t("login_subtitle")} />
        <Link
          component={NextLink}
          href="/"
          style={{
            textDecoration: "none",
            color: "inherit",
            fontWeight: 700,
            borderBottom: "1px solid",
            whiteSpace: "nowrap",
          }}
          sx={{
            fontSize: { xs: "0.875rem", sm: "1rem" },
            mt: 0.5,
          }}
        >
          {t("skip")}
        </Link>
      </Box>
      <LoginForm role={role || ""} onSubmit={OnSubmit} loading={loading} error={error} />
    </AuthCarouselWrapper>
  );
}
