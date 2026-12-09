"use client";

import React, { useCallback, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Typography, useTheme } from "@mui/material";
import { useDispatch } from "react-redux";
import { useLogout } from "@/hooks/useLogout";
import ErrorMessage from "@/components/common/ErrorMessage";
import { COLORS } from "@/constants/colors";
import { businessInfoService } from "@/services/auth/businessInfo.service";
import BackButton from "@/components/common/BackButton";
import AuthWrapper from "@/components/auth/authWrapper";
import { secureStorage } from "@/helper/SecureStorage";
import { updateUser } from "@/features/ui/authSlice";
import { workingHoursService } from "@/services/auth/schedule.service";
import { profileService } from "@/services/profile/pofileService";
import { SETUP_DONE_KEY, handleError, hoursError, hoursForPreset } from "@/lib/providerSetup";
import { UserRegisterSteps } from "@/types/resgistrationFlow";
import { errorMessage } from "@/lib/http/errorMessage";
import { type BusinessInfoFormData } from "./businessInfoSchema";
import BusinessInfoForm from "./components/businessinfoForm";
import SetupExtras, { type SetupExtrasValue } from "./components/SetupExtras";

function BusinessInfoView() {
  const theme = useTheme();
  const router = useRouter();
  const { handleLogout } = useLogout();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const dispatch = useDispatch();

  const [extras, setExtras] = useState<SetupExtrasValue>({
    handle: "",
    bio: "",
    hours: hoursForPreset("mon_sat"),
  });
  const [extrasError, setExtrasError] = useState("");
  // A retry after a partial failure must not redo the stages that already saved.
  const done = useRef({ business: false, hours: false });
  const onExtrasChange = useCallback((next: SetupExtrasValue) => setExtras(next), []);

  // One submit saves the business, the working hours and the public handle and bio, in that order.
  const handleSubmit = async (data: BusinessInfoFormData) => {
    setError("");
    setExtrasError("");
    const problem = handleError(extras.handle) || hoursError(extras.hours);
    if (problem) {
      setExtrasError(problem);
      return;
    }
    try {
      setIsLoading(true);
      if (!done.current.business) {
        await businessInfoService.addBusinessInfo(data);
        done.current.business = true;
      }
      if (!done.current.hours) {
        await workingHoursService.addBulkWorkingHours(extras.hours);
        done.current.hours = true;
      }
      const profile = await profileService.getUserProfile();
      try {
        await profileService.updateUserProfile(
          profile.first_name ?? "",
          profile.last_name ?? "",
          extras.bio.trim() || undefined,
          undefined,
          extras.handle,
        );
      } catch (err) {
        // Business and hours are saved; only the handle failed (usually taken). Stay here so it can be changed.
        setExtrasError(errorMessage(err, "Could not save your handle. Try another one."));
        return;
      }
      sessionStorage.setItem(SETUP_DONE_KEY, "1");
      secureStorage.setItem("register_step", UserRegisterSteps.SCHEDULE_ADDED.toString());
      dispatch(updateUser({ register_step: UserRegisterSteps.SCHEDULE_ADDED }));
      router.replace("/spr/servicesList?welcome=1");
    } catch (error) {
      setError(errorMessage(error, "An unexpected error occurred"));
    } finally {
      setIsLoading(false);
    }
  };
  // Leaving registration signs the half-registered account out (one flow: useLogout).
  const handleBack = () => handleLogout({ redirectTo: "/business-listing" });
  return (
    <AuthWrapper>
      <Box
        sx={{
          display: "flex",
          alignItems: "center",
          gap: { xs: 1.5, sm: 2 },
          mb: { xs: 2, sm: 3 },
        }}
      >
        <BackButton onClick={handleBack} />
        <Typography
          variant="h2"
          sx={{
            fontWeight: 700,
            lineHeight: 1.2,
          }}
        >
          <span style={{ color: COLORS.PRIMARY_PURPLE }}>Business</span>{" "}
          <span
            style={{
              color: theme.palette.mode === "dark" ? COLORS.WHITE : "#000000",
              fontSize: "0.85em",
            }}
          >
            Setup
          </span>
        </Typography>
      </Box>
      <Box sx={{ mb: 2 }}>
        <ErrorMessage error={error} isVisible={!!error} />
      </Box>
      <BusinessInfoForm
        onSubmit={handleSubmit}
        isLoading={isLoading}
        submitLabel="Save and continue"
        renderExtras={(businessName) => (
          <SetupExtras
            businessName={businessName}
            value={extras}
            onChange={onExtrasChange}
            error={extrasError}
          />
        )}
      />
    </AuthWrapper>
  );
}

export default BusinessInfoView;
