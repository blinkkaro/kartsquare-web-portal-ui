"use client";
import { useState, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import NextLink from "next/link";
import { Box, Link, Typography } from "@mui/material";
import { useQuery } from "@tanstack/react-query";
import { AppUserType, type RegisterData } from "@/services/auth/auth.interface";
import Error from "@/components/common/ErrorMessage";
import { useAppDispatch } from "@/store/hooks";
import { useLeadVerification } from "@/hooks/useLeadVerification";
import StepProgress from "@/components/common/StepProgress";
import { registerUser } from "@/features/ui/authSlice";
import { useTranslate } from "@/hooks/useTranslate";
import Title from "@/components/auth/title";
import AuthHeader from "@/components/auth/AuthHeader";
import AuthWrapper from "@/components/auth/authWrapper";
import { authService } from "@/services/auth/auth.service";
import { secureStorage } from "@/helper/SecureStorage";
import { handleRegistrationStepNavigation } from "@/helper/registrationNavigation";
import { UserRegisterSteps } from "@/types/resgistrationFlow";
import { errorMessage } from "@/lib/http/errorMessage";
import { type SignUpFormData } from "./signUpSchema";
import RegistrationForm from "./components/RegesitrationForm";

function SignUpView() {
  const { t } = useTranslate();
  const searchParams = useSearchParams();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const roleParam = searchParams.get("role")?.toUpperCase();
  const role: AppUserType = Object.values(AppUserType).includes(roleParam as AppUserType)
    ? (roleParam as AppUserType)
    : AppUserType.CUSTOMER;
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [busLeadId, setBusLeadId] = useState<string | null>(null);
  const { leadDetailsQuery } = useLeadVerification(busLeadId);
  const [initialData, setInitialData] = useState<Partial<RegisterData>>({});

  const token = secureStorage.getItem("token");

  const { data: registerDetails } = useQuery({
    queryKey: ["registerDetails"],
    queryFn: () => authService.getRegisterDetails(),
    enabled: !!token,
  });

  useEffect(() => {
    if (registerDetails) {
      setInitialData((prev) => ({
        ...prev,
        ...registerDetails,
      }));
    }
  }, [registerDetails]);

  useEffect(() => {
    if (role === AppUserType.SERVICE_PROVIDER || role === AppUserType.SUPPLIER) {
      const busLeadId = sessionStorage.getItem("bus_lead_id");
      if (!busLeadId) {
        router.replace("/business-listing");
        return;
      }
      setBusLeadId(busLeadId);
    }
  }, [role, router]);

  useEffect(() => {
    if (leadDetailsQuery.data) {
      setInitialData((prev) => ({
        ...prev,
        // Prefill phone number from the verified WhatsApp number
        phone_number: leadDetailsQuery.data.whatsapp_number || "",
        country_code: leadDetailsQuery.data.whatsapp_country_code || "",
        // Keep whatsapp fields in sync too (used for registration payload)
        whatsapp_number: leadDetailsQuery.data.whatsapp_number || "",
        whatsapp_country_code: leadDetailsQuery.data.whatsapp_country_code || "",
      }));
    }
    if (leadDetailsQuery.isError) {
      console.error("Failed to fetch lead info", leadDetailsQuery.error);
      const status = (leadDetailsQuery.error as { response?: { status?: number } })?.response
        ?.status;
      // Only an invalid lead sends the visitor back to verify again. A temporary failure keeps them here with a message.
      if (status === 404) router.replace("/business-listing");
      else
        setError(
          "We could not load your verified number. Please check your connection and try again.",
        );
    }
  }, [leadDetailsQuery.data, leadDetailsQuery.isError, leadDetailsQuery.error, router]);

  const OnSubmit = async (data: SignUpFormData) => {
    try {
      setLoading(true);
      setError("");

      const isSpOrSupplier = role === AppUserType.SERVICE_PROVIDER || role === AppUserType.SUPPLIER;

      const baseData = {
        first_name: data.first_name,
        last_name: data.last_name ?? "",
        email: data.email,
        phone_number: isSpOrSupplier
          ? initialData.whatsapp_number || data.phone_number || ""
          : data.phone_number,
        country_code: isSpOrSupplier
          ? initialData.whatsapp_country_code || data.country_code || "+91"
          : data.country_code,
        password: data.password,
        confirm_password: data.password,
        role: role,
        whatsapp_number: data.whatsapp_number || "",
        whatsapp_country_code: data.whatsapp_country_code || "",
        // The form only submits with the box ticked; the server stores the time.
        terms_accepted: true,
      };

      // For SP/Supplier: don't send fields we don't collect (gender, birth_date, country)
      const registerData = isSpOrSupplier
        ? baseData
        : {
            ...baseData,
            gender: data.gender,
            country: data.country ?? "India",
            birth_date: data.birth_date ?? "",
          };

      await dispatch(registerUser(registerData as RegisterData)).unwrap();

      if (isSpOrSupplier) {
        // The lead is now an account; drop its id so it cannot prefill a later sign-up in this tab.
        sessionStorage.removeItem("bus_lead_id");
        // Email already verified on backend — go straight to next step
        handleRegistrationStepNavigation(dispatch, router, UserRegisterSteps.EMAIL_VERIFIED);
      } else {
        router.replace("/emailVerfication");
      }
    } catch (error) {
      setError(errorMessage(error, "An unexpected error occurred"));
    } finally {
      setLoading(false);
    }
  };
  return (
    <AuthWrapper align="top">
      <AuthHeader showSkip skipHref="/" />
      {role === AppUserType.SERVICE_PROVIDER && (
        <StepProgress step={1} total={3} label="Your account" />
      )}
      <Title title={t("signUp")} subtitle={t("signUpSubtitle")} />
      <Error isVisible={!!error} error={error} />
      <RegistrationForm
        onSubmit={OnSubmit}
        loading={
          loading ||
          ((role === AppUserType.SERVICE_PROVIDER || role === AppUserType.SUPPLIER) &&
            leadDetailsQuery.isLoading)
        }
        role={role}
        initialData={initialData}
      />
      {/* <Divider
        sx={{
          mt: { xs: 2, sm: 4 },
          "&::before, &::after": { borderColor: "divider" },
        }}
      >
        <Typography
          variant="caption"
          color="textSecondary"
          sx={{ px: 1, letterSpacing: "0.05em" }}
        >
          OR
        </Typography>
      </Divider> */}
      <Box
        sx={{
          mt: { xs: 2, sm: 2 },
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 1,
          flexWrap: "wrap",
        }}
      >
        <Typography
          variant="body2"
          color="textSecondary"
          sx={{
            fontSize: { lg: "0.875rem", xl: "1rem" },
          }}
        >
          {t("alreadyHaveAnAccount")}
        </Typography>
        <Link
          component={NextLink}
          href={`/login?role=${role}`}
          style={{
            textDecoration: "none",
            color: "inherit",
            fontWeight: 700,
            borderBottom: "1px solid",
          }}
          sx={{
            fontSize: { lg: "0.875rem", xl: "1rem" },
          }}
        >
          {t("login")}
        </Link>
      </Box>
    </AuthWrapper>
  );
}

export default SignUpView;
