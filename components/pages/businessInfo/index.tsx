"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Box, Button as MuiButton, Typography, useTheme } from "@mui/material";
import { useQueryClient } from "@tanstack/react-query";
import { useDispatch } from "react-redux";
import { useLogout } from "@/hooks/useLogout";
import ErrorMessage from "@/components/common/ErrorMessage";
import { COLORS } from "@/constants/colors";
import { businessInfoService } from "@/services/auth/businessInfo.service";
import BackButton from "@/components/common/BackButton";
import Button from "@/components/common/Button";
import StepProgress from "@/components/common/StepProgress";
import AuthWrapper from "@/components/auth/authWrapper";
import { secureStorage } from "@/helper/SecureStorage";
import { updateUser } from "@/features/ui/authSlice";
import { workingHoursService } from "@/services/auth/schedule.service";
import { profileService } from "@/services/profile/pofileService";
import { useGetBusinessInfo } from "@/hooks/useBusinessInfo";
import { serviceListService } from "@/services/serviceList/serviceListService";
import { getUserId } from "@/utils/auth";
import {
  SETUP_DONE_KEY,
  buildFirstServiceRequest,
  firstServiceError,
  handleError,
  hoursError,
  hoursForPreset,
  type BusinessForService,
  type FirstServiceChoices,
  type FirstServiceLocation,
} from "@/lib/providerSetup";
import { UserRegisterSteps } from "@/types/resgistrationFlow";
import { errorMessage } from "@/lib/http/errorMessage";
import { type BusinessInfoFormData } from "./businessInfoSchema";
import BusinessInfoForm from "./components/businessinfoForm";
import FirstServiceChoicesForm from "./components/FirstServiceChoices";
import SetupExtras, { type SetupExtrasValue } from "./components/SetupExtras";

const DRAFT_KEY = "kq_setup_draft";
const EMPTY_CHOICES: FirstServiceChoices = {
  serviceName: "",
  locations: ["at_provider"],
  priceMode: "quote",
  price: "",
  visitingCharge: "",
};

function BusinessInfoView() {
  const theme = useTheme();
  const router = useRouter();
  const { handleLogout } = useLogout();
  const [error, setError] = useState<string>("");
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const dispatch = useDispatch();
  const queryClient = useQueryClient();

  // Step 2 is the business, step 3 is the first service, hours and public page. A provider who already saved
  // the business (register step 3 or later, e.g. after a reload) resumes at step 3.
  const [stage, setStage] = useState<"business" | "finish">("business");
  useEffect(() => {
    const step = Number(secureStorage.getItem("register_step"));
    if (step >= UserRegisterSteps.BUSINESS_INFO) setStage("finish");
  }, []);
  const { data: businessInfo } = useGetBusinessInfo();

  const [extras, setExtras] = useState<SetupExtrasValue>({
    handle: "",
    bio: "",
    showNumber: false,
    hours: hoursForPreset("mon_sat"),
  });
  const [choices, setChoices] = useState<FirstServiceChoices>(EMPTY_CHOICES);
  const [extrasError, setExtrasError] = useState("");
  // A retry after a partial failure must not redo the stages that already saved.
  const done = useRef({ business: false, hours: false, profile: false, service: false });
  const onExtrasChange = useCallback((next: SetupExtrasValue) => setExtras(next), []);

  const business = useMemo<BusinessForService | null>(
    () =>
      businessInfo
        ? {
            business_name: businessInfo.business_name,
            description: businessInfo.description ?? "",
            address_id: businessInfo.address_id,
            category: businessInfo.category,
            sub_category: businessInfo.sub_category,
            business_images: businessInfo.business_images as unknown[],
          }
        : null,
    [businessInfo],
  );

  // Step 2: save the business, then move to step 3 on the same page.
  const handleBusinessSubmit = async (data: BusinessInfoFormData) => {
    setError("");
    try {
      setIsLoading(true);
      if (!done.current.business) {
        await businessInfoService.addBusinessInfo(data);
        done.current.business = true;
      }
      secureStorage.setItem("register_step", UserRegisterSteps.BUSINESS_INFO.toString());
      dispatch(updateUser({ register_step: UserRegisterSteps.BUSINESS_INFO }));
      await queryClient.invalidateQueries({ queryKey: ["businessInfo"] });
      window.scrollTo({ top: 0 });
      setStage("finish");
    } catch (err) {
      setError(errorMessage(err, "An unexpected error occurred"));
    } finally {
      setIsLoading(false);
    }
  };

  const finishAndGo = (path: string) => {
    sessionStorage.setItem(SETUP_DONE_KEY, "1");
    sessionStorage.removeItem(DRAFT_KEY);
    secureStorage.setItem("register_step", UserRegisterSteps.SCHEDULE_ADDED.toString());
    dispatch(updateUser({ register_step: UserRegisterSteps.SCHEDULE_ADDED }));
    router.replace(path);
  };

  // Keep step 3 across a refresh, the back button or an expired session. Passwords and OTPs never go here.
  useEffect(() => {
    try {
      const raw = sessionStorage.getItem(DRAFT_KEY);
      if (!raw) return;
      const draft = JSON.parse(raw) as {
        extras?: SetupExtrasValue;
        choices?: FirstServiceChoices & { location?: FirstServiceLocation };
      };
      if (draft.extras) setExtras(draft.extras);
      if (draft.choices) {
        // A draft saved before work modes became a list has one `location`.
        const { location, ...rest } = draft.choices;
        setChoices({
          ...rest,
          locations: Array.isArray(rest.locations) ? rest.locations : location ? [location] : [],
        });
      }
    } catch {
      sessionStorage.removeItem(DRAFT_KEY);
    }
  }, []);
  useEffect(() => {
    if (stage === "finish") sessionStorage.setItem(DRAFT_KEY, JSON.stringify({ extras, choices }));
  }, [stage, extras, choices]);
  // The service starts with the business name; the provider can change it.
  useEffect(() => {
    if (business && !choices.serviceName)
      setChoices((c) => ({ ...c, serviceName: business.business_name }));
  }, [business, choices.serviceName]);

  // Step 3: hours, handle, phone choice, then the first service. Each stage saves once; a retry, a double tap or a
  // refresh skips what is already saved, so no second service is ever created.
  const submitting = useRef(false);
  const handleFinishSubmit = async (skipService: boolean) => {
    if (submitting.current) return;
    setError("");
    setExtrasError("");
    if (!business) return;
    const problem =
      handleError(extras.handle) ||
      hoursError(extras.hours) ||
      (skipService ? null : firstServiceError(business, choices));
    if (problem) {
      setExtrasError(problem);
      return;
    }
    submitting.current = true;
    try {
      setIsLoading(true);
      if (!done.current.hours) {
        await workingHoursService.addBulkWorkingHours(extras.hours);
        done.current.hours = true;
      }
      if (!done.current.profile) {
        const profile = await profileService.getUserProfile();
        try {
          await profileService.updateUserProfile(
            profile.first_name ?? "",
            profile.last_name ?? "",
            extras.bio.trim() || undefined,
            undefined,
            extras.handle,
          );
          done.current.profile = true;
        } catch (err) {
          // Usually a taken handle: stay here so it can be changed.
          setExtrasError(errorMessage(err, "Could not save your handle. Try another one."));
          return;
        }
        await profileService.updateShowNumber(extras.showNumber);
      }
      if (skipService) {
        finishAndGo("/dashboard?welcome=1");
        return;
      }
      if (!done.current.service) {
        const userId = getUserId();
        if (!userId) {
          setError("Please log in again.");
          return;
        }
        try {
          await serviceListService.createService(
            buildFirstServiceRequest(userId, business, choices),
          );
          done.current.service = true;
        } catch (err) {
          setExtrasError(errorMessage(err, "Could not create your service. Try again."));
          return;
        }
      }
      // Setup finished and sent for review: the provider lands on their dashboard.
      finishAndGo("/dashboard?welcome=1");
    } catch (err) {
      setError(errorMessage(err, "An unexpected error occurred"));
    } finally {
      submitting.current = false;
      setIsLoading(false);
    }
  };

  // Leaving registration signs the half-registered account out (one flow: useLogout).
  const handleBack = () => handleLogout({ redirectTo: "/business-listing" });
  const onFinish = stage === "finish";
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
        <Typography variant="h2" sx={{ fontWeight: 700, lineHeight: 1.2 }}>
          <span style={{ color: COLORS.PRIMARY_PURPLE }}>{onFinish ? "Service" : "Your"}</span>{" "}
          <span
            style={{
              color: theme.palette.mode === "dark" ? COLORS.WHITE : "#000000",
              fontSize: "0.85em",
            }}
          >
            {onFinish ? "and page" : "business"}
          </span>
        </Typography>
      </Box>
      <StepProgress
        step={onFinish ? 3 : 2}
        total={3}
        label={onFinish ? "Service, hours and page" : "Your business"}
      />
      <Box sx={{ mb: 2 }}>
        <ErrorMessage error={error} isVisible={!!error} />
      </Box>
      {!onFinish && (
        <BusinessInfoForm
          onSubmit={handleBusinessSubmit}
          isLoading={isLoading}
          submitLabel="Continue"
        />
      )}
      {onFinish && !business && <Typography>Loading your business...</Typography>}
      {onFinish && business && (
        <Box sx={{ display: "grid", gap: 3 }}>
          <FirstServiceChoicesForm business={business} value={choices} onChange={setChoices} />
          <SetupExtras
            businessName={business.business_name}
            value={extras}
            onChange={onExtrasChange}
            error={extrasError}
          />
          <Box
            sx={{
              position: "sticky",
              bottom: 0,
              bgcolor: "background.paper",
              py: 1.5,
              display: "grid",
              gap: 1,
            }}
          >
            <Button
              isLoading={isLoading}
              disabled={isLoading}
              onClick={() => handleFinishSubmit(false)}
            >
              Finish and send for review
            </Button>
            <MuiButton
              disabled={isLoading}
              onClick={() => handleFinishSubmit(true)}
              sx={{ minHeight: 44 }}
            >
              Skip the service for now
            </MuiButton>
          </Box>
        </Box>
      )}
    </AuthWrapper>
  );
}

export default BusinessInfoView;
