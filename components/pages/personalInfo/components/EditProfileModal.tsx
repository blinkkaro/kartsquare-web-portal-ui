"use client";
import React, { useEffect, useRef, useState } from "react";
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Button as MuiButton,
  Grid,
  TextField,
  useTheme,
  InputAdornment,
  CardMedia,
} from "@mui/material";
import { CameraAlt, CheckCircle, Error as ErrorIcon } from "@mui/icons-material";
import { MAX_IMAGE_BYTES, checkImageFiles } from "@/lib/media/imageFile";
import { useUserRole } from "@/hooks/useUserRole";
import LogoLoader from "@/components/common/Loader/LogoLoader";
import Button from "@/components/common/Button";
import { COLORS } from "@/constants/colors";
import { useTranslate } from "@/hooks/useTranslate";
import ErrorMessage from "@/components/common/ErrorMessage";
import { useProfile, useUpdateProfile } from "@/hooks/useProfile";
import { secureStorage } from "@/helper/SecureStorage";
import { UserRole } from "@/utils/auth";
import { usernameValidationService } from "@/services/profile/usernameValidationService";
import SuccessModel from "@/components/common/SuccessModel";
import RightDrawer from "@/components/common/RightDrawer";
import { errorMessage as apiErrorMessage } from "@/lib/http/errorMessage";

export interface EditProfileModalProps {
  open: boolean;
  onClose: () => void;
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({ open, onClose }) => {
  const theme = useTheme();
  const { t } = useTranslate();
  const profile = useProfile();
  const { mutate: updateProfile, isPending, error, reset: resetSaveState } = useUpdateProfile();
  // isPending only disables Save after a re-render; a double click lands before that.
  const savingRef = useRef(false);
  const role = secureStorage.getItem("role") as UserRole;

  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [bio, setBio] = useState("");
  const [username, setUsername] = useState("");
  // null = the person removed the photo.
  const [profilePicFile, setProfilePicFile] = useState<File | string | null>("");
  const [previewUrl, setPreviewUrl] = useState<string>("");
  const [successmodelOpen, setSuccessmodelOpen] = useState(false);
  const [, setBannerImage] = useState<string>("");
  const [bannerFile, setBannerFile] = useState<File | string>("");
  const [bannerPreview, setBannerPreview] = useState<string>("");

  // Store original username to compare against
  const [originalUsername, setOriginalUsername] = useState<string>("");

  // Username validation states
  const [usernameValidation, setUsernameValidation] = useState<{
    isValidating: boolean;
    isValid: boolean | null;
    error: string | null;
  }>({
    isValidating: false,
    isValid: null,
    error: null,
  });

  const [imageError, setImageError] = useState<string | null>(null);

  const userRole = useUserRole();
  const isServiceProvider = userRole === UserRole.SERVICE_PROVIDER;

  // Initialize form with profile data when modal opens
  useEffect(() => {
    if (open && profile?.data) {
      const profileData = profile.data;
      setBannerImage(profileData.banner_image || "");
      setBannerFile(profileData.banner_image || "");
      setBannerPreview(profileData.banner_image || "");
      setFirstName(profileData.first_name || "");
      setLastName(profileData.last_name || "");
      setBio(profileData.bio || "");
      const initialUsername = profileData.username || "";
      setUsername(initialUsername);
      setOriginalUsername(initialUsername);
      setProfilePicFile(profileData.profile_pic || "");
      setPreviewUrl(profileData.profile_pic || "");
      // Each opening starts clean: no error left over from an earlier failed save.
      resetSaveState();
      // Reset validation when modal opens
      setUsernameValidation({
        isValidating: false,
        isValid: null,
        error: null,
      });
    }
    // Only on opening: re-reading the profile while the modal is open would overwrite what is being typed.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Debounced username validation
  useEffect(() => {
    // Don't validate if not service provider, username is empty, or hasn't changed
    if (!isServiceProvider || !username || username === originalUsername) {
      return;
    }

    // Reset validation state
    setUsernameValidation({
      isValidating: true,
      isValid: null,
      error: null,
    });

    const timeoutId = setTimeout(async () => {
      try {
        const response = await usernameValidationService.validateUsername(username);

        if (response.status === "success" && response.data?.isAvailable) {
          setUsernameValidation({
            isValidating: false,
            isValid: true,
            error: null,
          });
        } else {
          const errorMessage =
            response.errors?.[0]?.message || response.message || "Username is not available";
          setUsernameValidation({
            isValidating: false,
            isValid: false,
            error: errorMessage,
          });
        }
      } catch (error) {
        setUsernameValidation({
          isValidating: false,
          isValid: false,
          error: apiErrorMessage(error, "Failed to validate username"),
        });
      }
    }, 1500); // 2.5 seconds debounce

    return () => clearTimeout(timeoutId);
  }, [username, isServiceProvider, originalUsername]);

  const handleImageChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Let the same file be picked again after a refusal.
    event.target.value = "";
    if (file) {
      if (file.size > MAX_IMAGE_BYTES) {
        setImageError(t("imageSizeTooLarge"));
        return;
      }
      // Check the file's first bytes: a renamed non-image must not be uploaded as a photo.
      const [problem] = (await checkImageFiles([file])).problems;
      if (problem) {
        setImageError(problem);
        return;
      }
      setImageError(null);
      setProfilePicFile(file);
      // Create preview URL for display
      const reader = new FileReader();
      reader.onloadend = () => {
        setPreviewUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleBannerChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Let the same file be picked again after a refusal.
    event.target.value = "";
    if (file) {
      if (file.size > MAX_IMAGE_BYTES) {
        setImageError(t("imageSizeTooLarge"));
        return;
      }
      // Check the file's first bytes: a renamed non-image must not be uploaded as a photo.
      const [problem] = (await checkImageFiles([file])).problems;
      if (problem) {
        setImageError(problem);
        return;
      }
      setImageError(null);
      setBannerFile(file);
      // Create preview URL for display
      const reader = new FileReader();
      reader.onloadend = () => {
        setBannerPreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = () => {
    if (savingRef.current) return;
    // Validate username if service provider and username has changed
    if (isServiceProvider && username !== originalUsername) {
      if (usernameValidation.isValidating) {
        return; // Don't save while validating
      }
      if (usernameValidation.isValid === false) {
        return; // Don't save if validation failed
      }
    }

    savingRef.current = true;
    updateProfile(
      {
        banner_image: bannerFile || "",
        first_name: firstName.trim(),
        last_name: lastName.trim(),
        bio: bio,
        profile_pic: profilePicFile === null ? null : profilePicFile || "",
        ...(isServiceProvider && username ? { username } : {}),
      },
      {
        onSuccess: () => {
          setSuccessmodelOpen(true);
        },
        onSettled: () => {
          savingRef.current = false;
        },
      },
    );
  };

  const isDark = theme.palette.mode === "dark";

  return (
    <>
      <RightDrawer open={open} onClose={onClose} title={t("editPersonalInfo")} width={500}>
        <Box sx={{ padding: "1rem" }}>
          <ErrorMessage
            error={
              error ? apiErrorMessage(error, "Could not save your profile.") : (imageError ?? "")
            }
            isVisible={!!error || !!imageError}
          />
          {/* Banner Image - Editable */}
          {role !== UserRole.CUSTOMER && (
            <Box
              sx={{
                position: "relative",
                width: "100%",
                height: 200,
                mb: 2,
                borderRadius: "12px",
                overflow: "hidden",
                bgcolor: isDark ? COLORS.BACKGROUND.PAPER_DARK : COLORS.BACKGROUND.PAPER_LIGHT,
                border: `2px dashed ${isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT}33`,
                "&:hover .banner-overlay": {
                  opacity: 1,
                },
              }}
            >
              {bannerPreview ? (
                <CardMedia
                  component="img"
                  image={bannerPreview}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "contain",
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: "100%",
                    height: "100%",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexDirection: "column",
                    gap: 1,
                  }}
                >
                  <CameraAlt
                    sx={{
                      fontSize: 48,
                      color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                      opacity: 0.4,
                    }}
                  />
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                      opacity: 0.6,
                    }}
                  >
                    Add Banner Image
                  </Typography>
                </Box>
              )}
              <Box
                className="banner-overlay"
                component="label"
                sx={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  bgcolor: "rgba(0, 0, 0, 0.5)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: 0,
                  transition: "opacity 0.3s ease",
                  cursor: "pointer",
                }}
              >
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 1,
                  }}
                >
                  <CameraAlt sx={{ fontSize: 36, color: "white" }} />
                  <Typography variant="body2" sx={{ color: "white", fontWeight: 500 }}>
                    {bannerPreview ? "Change Banner" : "Upload Banner"}
                  </Typography>
                </Box>
                <input
                  type="file"
                  hidden
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleBannerChange}
                />
              </Box>
            </Box>
          )}

          {/* Profile Picture */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "center",
              mb: 3,
            }}
          >
            <Box sx={{ position: "relative" }}>
              <Avatar
                src={previewUrl}
                sx={{
                  width: 100,
                  height: 100,
                  border: `3px solid ${COLORS.PRIMARY_PURPLE}`,
                }}
              />
              <IconButton
                component="label"
                sx={{
                  position: "absolute",
                  bottom: 0,
                  right: 0,
                  bgcolor: COLORS.PRIMARY_PURPLE,
                  color: "white",
                  width: 32,
                  height: 32,
                  "&:hover": {
                    bgcolor: COLORS.PRIMARY_PURPLE,
                  },
                }}
              >
                <CameraAlt sx={{ fontSize: 18 }} />
                <input
                  type="file"
                  hidden
                  accept="image/png,image/jpeg,image/jpg"
                  onChange={handleImageChange}
                />
              </IconButton>
            </Box>
          </Box>
          {previewUrl && (
            <Box sx={{ display: "flex", justifyContent: "center", mt: -2, mb: 2 }}>
              <MuiButton
                size="small"
                color="error"
                onClick={() => {
                  setProfilePicFile(null);
                  setPreviewUrl("");
                }}
              >
                {t("removePhoto")}
              </MuiButton>
            </Box>
          )}

          {/* Form Fields */}
          <Box sx={{ display: "flex", flexDirection: "column", gap: 2.5 }}>
            {/* First Name & Last Name */}
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 0.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                    }}
                  >
                    {t("first_name")}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color:
                        firstName.length > 50
                          ? "error.main"
                          : isDark
                            ? COLORS.TEXT.SECONDARY_DARK
                            : COLORS.TEXT.SECONDARY_LIGHT,
                      opacity: 0.7,
                    }}
                  >
                    {firstName.length}/50
                  </Typography>
                </Box>
                <TextField
                  fullWidth
                  size="small"
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  placeholder={t("first_name")}
                  error={firstName.length > 50}
                  helperText={firstName.length > 50 ? t("valFirstNameMax") : ""}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      bgcolor: isDark
                        ? COLORS.BACKGROUND.PAPER_DARK
                        : COLORS.BACKGROUND.PAPER_LIGHT,
                    },
                  }}
                />
              </Grid>
              <Grid size={{ xs: 12, sm: 6 }}>
                <Box
                  sx={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    mb: 0.5,
                  }}
                >
                  <Typography
                    variant="body2"
                    sx={{
                      color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                    }}
                  >
                    {t("last_name")}
                  </Typography>
                  <Typography
                    variant="caption"
                    sx={{
                      color:
                        lastName.length > 50
                          ? "error.main"
                          : isDark
                            ? COLORS.TEXT.SECONDARY_DARK
                            : COLORS.TEXT.SECONDARY_LIGHT,
                      opacity: 0.7,
                    }}
                  >
                    {lastName.length}/50
                  </Typography>
                </Box>
                <TextField
                  fullWidth
                  size="small"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  placeholder={t("last_name")}
                  error={lastName.length > 50}
                  helperText={lastName.length > 50 ? t("valLastNameMax") : ""}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      bgcolor: isDark
                        ? COLORS.BACKGROUND.PAPER_DARK
                        : COLORS.BACKGROUND.PAPER_LIGHT,
                    },
                  }}
                />
              </Grid>
            </Grid>

            {/* Username (Service Provider only) */}
            {isServiceProvider && (
              <Box>
                <Typography
                  variant="body2"
                  sx={{
                    mb: 0.5,
                    color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                  }}
                >
                  {t("username") || "Username"}
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder={t("username") || "Username"}
                  error={usernameValidation.isValid === false}
                  helperText={
                    usernameValidation.isValidating
                      ? "Validating..."
                      : usernameValidation.error ||
                        (usernameValidation.isValid === true ? "Username is available" : "")
                  }
                  InputProps={{
                    endAdornment: usernameValidation.isValidating ? (
                      <InputAdornment position="end">
                        <LogoLoader size={20} />
                      </InputAdornment>
                    ) : usernameValidation.isValid === true ? (
                      <InputAdornment position="end">
                        <CheckCircle sx={{ color: COLORS.SUCCESS_GREEN, fontSize: 20 }} />
                      </InputAdornment>
                    ) : usernameValidation.isValid === false ? (
                      <InputAdornment position="end">
                        <ErrorIcon sx={{ color: "error.main", fontSize: 20 }} />
                      </InputAdornment>
                    ) : null,
                  }}
                  sx={{
                    "& .MuiOutlinedInput-root": {
                      borderRadius: "8px",
                      bgcolor: isDark
                        ? COLORS.BACKGROUND.PAPER_DARK
                        : COLORS.BACKGROUND.PAPER_LIGHT,
                    },
                  }}
                />
              </Box>
            )}

            {/* Bio */}
            <Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  mb: 0.5,
                }}
              >
                <Typography
                  variant="body2"
                  sx={{
                    color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                  }}
                >
                  {t("bio")}
                </Typography>
                <Typography
                  variant="caption"
                  sx={{
                    color:
                      bio.length > 500
                        ? "error.main"
                        : isDark
                          ? COLORS.TEXT.SECONDARY_DARK
                          : COLORS.TEXT.SECONDARY_LIGHT,
                    opacity: 0.7,
                  }}
                >
                  {bio.length}/500
                </Typography>
              </Box>
              <TextField
                fullWidth
                multiline
                rows={4}
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                placeholder={t("bioPlaceholder")}
                error={bio.length > 500}
                helperText={bio.length > 500 ? t("valBioMax") : ""}
                sx={{
                  "& .MuiOutlinedInput-root": {
                    borderRadius: "8px",
                    bgcolor: isDark ? COLORS.BACKGROUND.PAPER_DARK : COLORS.BACKGROUND.PAPER_LIGHT,
                  },
                }}
              />
            </Box>

            {/* Save Button */}
            <Button
              fullWidth
              variant="contained"
              onClick={handleSave}
              isLoading={isPending}
              disabled={
                // Last name is optional; only the first name is required.
                !firstName.trim() ||
                firstName.length > 50 ||
                lastName.length > 50 ||
                bio.length > 500 ||
                (isServiceProvider &&
                  username !== originalUsername &&
                  (usernameValidation.isValidating || usernameValidation.isValid === false))
              }
              sx={{
                mt: 2,
                py: 1.5,
              }}
            >
              {t("save")}
            </Button>
          </Box>
        </Box>
      </RightDrawer>
      <SuccessModel
        open={successmodelOpen}
        onClose={() => setSuccessmodelOpen(false)}
        title={t("profileUpdated")}
        description={t("profileUpdatedDescription")}
        onAction={() => {
          setSuccessmodelOpen(false);
          onClose();
        }}
      />
    </>
  );
};

export default EditProfileModal;
