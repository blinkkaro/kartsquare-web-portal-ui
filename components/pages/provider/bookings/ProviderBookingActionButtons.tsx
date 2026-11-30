import React, { useState } from "react";
import {
  Visibility,
  PlayArrow,
  CheckCircle,
  Cancel,
  Check,
  LockOutlined,
} from "@mui/icons-material";
import {
  Dialog,
  Box,
  Typography,
  TextField,
  Slide,
  useTheme,
  IconButton,
  Button,
} from "@mui/material";
import { type TransitionProps } from "@mui/material/transitions";
import { toast } from "react-hot-toast";
import CancelBookingDialog from "@/components/common/CancelBookingDialog";
import LogoLoader from "@/components/common/Loader/LogoLoader";
import { COLORS } from "@/constants/colors";
import { useUpdateBookingStatus } from "@/hooks/useBookings";
import { useTranslate } from "@/hooks/useTranslate";
import { errorMessage } from "@/lib/http/errorMessage";
import type { UserBooking } from "@/services/booking/bookingInterface";

interface ProviderBookingActionButtonsProps {
  booking: UserBooking;
  tabName: string;
  onViewDetails: (booking: UserBooking) => void;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<unknown>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const ProviderBookingActionButtons: React.FC<ProviderBookingActionButtonsProps> = ({
  booking,
  tabName,
  onViewDetails,
}) => {
  const { t } = useTranslate();
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { mutateAsync: updateStatus, isPending: loading } = useUpdateBookingStatus();
  const [openOtpDialog, setOpenOtpDialog] = useState(false);
  const [otp, setOtp] = useState("");
  const [openWarningModal, setOpenWarningModal] = useState(false);

  // Accept / start / complete. Every booking list refreshes afterwards, success or not: the booking may have
  // moved on (cancelled by the customer). Declining goes through the shared CancelBookingDialog.
  const handleUpdateStatus = async (status: string, otpValue?: string) => {
    try {
      await updateStatus({ bookingId: booking.booking_id, status, otp: otpValue });
      setOpenOtpDialog(false);
      setOtp("");
    } catch (error) {
      // Show why (wrong OTP, attempts left, booking changed meanwhile) instead of failing silently.
      toast.error(errorMessage(error, t("booking_update_failed")));
    }
  };

  const declineDialog = (
    <CancelBookingDialog
      open={openWarningModal}
      onClose={() => setOpenWarningModal(false)}
      bookingId={booking.booking_id}
      audience="provider"
    />
  );

  if (loading && !openOtpDialog) {
    return <LogoLoader size={24} />;
  }

  if (tabName === t("pending")) {
    return (
      <>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            variant="contained"
            size="small"
            startIcon={<Check />}
            onClick={() => handleUpdateStatus("CONFIRMED")}
            sx={{
              bgcolor: COLORS.PRIMARY_PURPLE,
              color: COLORS.WHITE,
              textTransform: "none",
              borderRadius: "20px",
              px: 2,
              fontSize: "0.75rem",
              fontWeight: 600,
              "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
            }}
          >
            {t("accept")}
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Cancel />}
            onClick={() => setOpenWarningModal(true)}
            sx={{
              borderColor: COLORS.BORDER.DEFAULT_LIGHT,
              color: COLORS.TEXT.PRIMARY_LIGHT,
              textTransform: "none",
              borderRadius: "20px",
              px: 2,
              fontSize: "0.75rem",
              fontWeight: 600,
              "&:hover": { borderColor: COLORS.PRIMARY_PURPLE, bgcolor: COLORS.PURPLE_ALPHA_04 },
            }}
          >
            {t("decline")}
          </Button>
          <IconButton size="small" onClick={() => onViewDetails(booking)}>
            <Visibility fontSize="small" />
          </IconButton>
        </Box>
        {declineDialog}
      </>
    );
  }

  if (tabName === t("upcoming")) {
    return (
      <>
        <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
          <Button
            variant="contained"
            size="small"
            startIcon={<PlayArrow />}
            onClick={() => setOpenOtpDialog(true)}
            sx={{
              bgcolor: COLORS.PRIMARY_PURPLE,
              color: COLORS.WHITE,
              textTransform: "none",
              borderRadius: "20px",
              px: 2,
              fontSize: "0.75rem",
              fontWeight: 600,
              "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
            }}
          >
            {t("start")}
          </Button>
          <Button
            variant="outlined"
            size="small"
            startIcon={<Cancel />}
            onClick={() => setOpenWarningModal(true)}
            sx={{
              borderColor: COLORS.BORDER.DEFAULT_LIGHT,
              color: COLORS.TEXT.PRIMARY_LIGHT,
              textTransform: "none",
              borderRadius: "20px",
              px: 2,
              fontSize: "0.75rem",
              fontWeight: 600,
              "&:hover": { borderColor: COLORS.PRIMARY_PURPLE, bgcolor: COLORS.PURPLE_ALPHA_04 },
            }}
          >
            {t("decline")}
          </Button>
          <IconButton size="small" onClick={() => onViewDetails(booking)}>
            <Visibility fontSize="small" />
          </IconButton>
        </Box>

        <Dialog
          open={openOtpDialog}
          TransitionComponent={Transition}
          keepMounted
          onClose={() => !loading && setOpenOtpDialog(false)}
          PaperProps={{
            sx: {
              borderRadius: "24px",
              padding: { xs: "2rem 1.5rem", sm: "2rem 4rem" },
              maxWidth: "28rem",
              width: "100%",
              boxShadow: COLORS.NEW_UI.CARD_SHADOW_HOVER_LIGHT,
              margin: "16px",
            },
          }}
        >
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              gap: 1.5,
            }}
          >
            {/* Security Icon */}
            <Box
              sx={{
                width: 80,
                height: 80,
                borderRadius: "50%",
                bgcolor: COLORS.PURPLE_ALPHA_10,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                mb: 1,
              }}
            >
              <LockOutlined sx={{ fontSize: 40, color: COLORS.PRIMARY_PURPLE }} />
            </Box>

            <Typography variant="h5" sx={{ fontWeight: 700, color: "text.primary" }}>
              {t("otp_verification")}
            </Typography>

            <Typography variant="body2" sx={{ color: "text.secondary", mb: 2, px: 2 }}>
              {t("booking_start_otp_description")}
            </Typography>

            <TextField
              autoFocus
              placeholder="Enter 6-digit Code"
              fullWidth
              variant="outlined"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && otp.length === 6) {
                  handleUpdateStatus("ACTIVE", otp);
                }
              }}
              disabled={loading}
              inputProps={{
                maxLength: 6,
                style: {
                  textAlign: "center",
                  fontSize: "1.5rem",
                  fontWeight: 700,
                  letterSpacing: "8px",
                  padding: "12px",
                },
              }}
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "16px",
                  bgcolor: isDark
                    ? COLORS.NEW_UI.SURFACE_SOFT_DARK
                    : COLORS.BACKGROUND.SECONDARY_LIGHT,
                  "& fieldset": {
                    borderColor: isDark ? COLORS.BORDER.DEFAULT_DARK : COLORS.BORDER.DEFAULT_LIGHT,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: COLORS.PRIMARY_PURPLE,
                    borderWidth: "2px",
                  },
                  "& input::placeholder": {
                    fontSize: "0.875rem",
                    letterSpacing: "normal",
                    fontWeight: 500,
                    opacity: 0.5,
                  },
                },
                mb: 3,
              }}
            />

            <Box sx={{ width: "100%", display: "flex", gap: 2 }}>
              <Button
                fullWidth
                variant="outlined"
                onClick={() => setOpenOtpDialog(false)}
                disabled={loading}
                sx={{
                  borderRadius: "12px",
                  py: 1.5,
                  textTransform: "none",
                  fontWeight: 600,
                  borderColor: isDark ? COLORS.BORDER.DEFAULT_DARK : COLORS.BORDER.DEFAULT_LIGHT,
                  color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
                }}
              >
                {t("cancel")}
              </Button>
              <Button
                fullWidth
                variant="contained"
                onClick={() => handleUpdateStatus("ACTIVE", otp)}
                disabled={loading || otp.length < 6}
                sx={{
                  borderRadius: "12px",
                  py: 1.5,
                  textTransform: "none",
                  fontWeight: 600,
                  bgcolor: COLORS.PRIMARY_PURPLE,
                  "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
                }}
              >
                {loading ? <LogoLoader size={24} /> : t("verify_and_start")}
              </Button>
            </Box>
          </Box>
        </Dialog>
        {declineDialog}
      </>
    );
  }

  if (tabName === t("in_progress")) {
    return (
      <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
        <Button
          variant="contained"
          size="small"
          startIcon={<CheckCircle />}
          onClick={() => handleUpdateStatus("COMPLETED")}
          sx={{
            bgcolor: COLORS.PRIMARY_PURPLE,
            color: COLORS.WHITE,
            textTransform: "none",
            borderRadius: "20px",
            px: 2,
            fontSize: "0.75rem",
            fontWeight: 600,
            "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
          }}
        >
          {t("mark_as_complete")}
        </Button>
        <IconButton size="small" onClick={() => onViewDetails(booking)}>
          <Visibility fontSize="small" />
        </IconButton>
      </Box>
    );
  }

  // Completed and Cancelled tabs only have View button
  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      <IconButton size="small" onClick={() => onViewDetails(booking)}>
        <Visibility fontSize="small" />
      </IconButton>
    </Box>
  );
};

export default ProviderBookingActionButtons;
