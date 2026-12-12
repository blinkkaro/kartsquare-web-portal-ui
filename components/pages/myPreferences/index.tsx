"use client";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Box, Typography } from "@mui/material";
import ProfileWrapper from "@/components/common/profile/profileWrapper";
import CenteredLoader from "@/components/common/Loader/CenteredLoader";
import PreferenceCards from "@/components/pages/preferences/components/PreferenceCard";
import { useGetUserPreference, useUpdatePreference } from "@/hooks/usePreference";
import { useTranslationContext } from "@/features/i18n/TranslationContext";
import { getUserRole } from "@/utils/auth";

function MyPreferencesView() {
  const { t } = useTranslationContext();
  const { data: preferencesData, isLoading, refetch } = useGetUserPreference();
  const [selectedPreferences, setSelectedPreferences] = useState<string[]>([]);
  const [userRole, setUserRole] = useState<string>("");

  // Get user role from secure storage
  useEffect(() => {
    // The session role (the old "user" key was never written, so providers saw the customer title).
    // Read after mount: storage does not exist during server rendering.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setUserRole(getUserRole() ?? "");
  }, []);

  // Initialize selected preferences from API data
  useEffect(() => {
    if (preferencesData) {
      const activePreferences = preferencesData
        .filter((pref) => pref.is_selected)
        .map((pref) => pref.id);
      // Seed the editable selection from the server copy each time it arrives.
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelectedPreferences(activePreferences);
    }
  }, [preferencesData]);

  const updatePreferenceMutation = useUpdatePreference();

  const handlePreferenceToggle = async (id: string) => {
    const newSelectedPreferences = selectedPreferences.includes(id)
      ? selectedPreferences.filter((prefId) => prefId !== id)
      : [...selectedPreferences, id];

    setSelectedPreferences(newSelectedPreferences);

    // Update preferences on the server
    if (preferencesData) {
      const updatedPreferences = preferencesData
        .filter((pref) => newSelectedPreferences.includes(pref.id))
        .map((pref) => pref.id);

      try {
        await updatePreferenceMutation.mutateAsync(updatedPreferences);
        refetch();
      } catch {
        toast.error("Could not save that change. Please try again.");
        // Revert on error
        setSelectedPreferences(selectedPreferences);
      }
    }
  };

  // Determine title based on user role
  const getTitle = () => {
    if (userRole === "SERVICE_PROVIDER") {
      return t("category");
    }
    return t("preferences");
  };

  return (
    <ProfileWrapper showBackButton>
      <Box sx={{ p: { xs: 2, md: 3 } }}>
        <Typography
          variant="h4"
          sx={{
            mb: 4,
            fontWeight: 600,
          }}
        >
          {getTitle()}
        </Typography>

        {isLoading ? (
          <CenteredLoader />
        ) : (
          <Box
            sx={{
              display: "grid",
              gridTemplateColumns: {
                xs: "repeat(2, 1fr)",
                sm: "repeat(3, 1fr)",
                md: "repeat(4, 1fr)",
                lg: "repeat(5, 1fr)",
              },
              gap: 3,
            }}
          >
            {preferencesData?.map((preference) => (
              <PreferenceCards
                key={preference.id}
                title={preference.preference_name}
                isSelected={selectedPreferences.includes(preference.id)}
                onPress={handlePreferenceToggle}
                id={preference.id}
                icon={preference.icon_name}
                color={preference.color}
              />
            ))}
          </Box>
        )}
      </Box>
    </ProfileWrapper>
  );
}

export default MyPreferencesView;
