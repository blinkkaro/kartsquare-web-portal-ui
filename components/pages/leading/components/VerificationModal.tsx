import React from "react";
import { LockOutlined, Close } from "@mui/icons-material";
import {
  Dialog,
  Box,
  Typography,
  TextField,
  Button,
  Slide,
  useTheme,
  IconButton,
} from "@mui/material";
import AppButton from "@/components/common/Button";
import LogoLoader from "@/components/common/Loader/LogoLoader";
import { COLORS } from "@/constants/colors";
import { formatTime } from "@/helper/helper";
import { LEAD_OTP_RESEND_SECONDS } from "@/hooks/useLeadVerification";
import { useTranslate } from "@/hooks/useTranslate";
import type { TransitionProps } from "@mui/material/transitions";

const PURPLE = COLORS.PRIMARY_PURPLE;
const PURPLE_HOVER = COLORS.PURPLE_HOVER;

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

interface VerificationModalProps {
  open: boolean;
  onClose: () => void;
  onVerify: (otp: string) => void;
  loading: boolean;
  /** The number the code went to, e.g. "+91 9829012345". */
  sentTo?: string | null;
  /** When that code went out (ms): the resend unlocks LEAD_OTP_RESEND_SECONDS later. */
  sentAt?: number | null;
  resending?: boolean;
  onResend?: () => void;
  onChangeNumber?: () => void;
}

const secondsLeft = (sentAt?: number | null) =>
  sentAt
    ? Math.max(0, Math.ceil((sentAt + LEAD_OTP_RESEND_SECONDS * 1000 - Date.now()) / 1000))
    : 0;

const VerificationModal: React.FC<VerificationModalProps> = ({
  open,
  onClose,
  onVerify,
  loading,
  sentTo,
  sentAt,
  resending = false,
  onResend,
  onChangeNumber,
}) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";
  const { t } = useTranslate();
  const [otp, setOtp] = React.useState("");
  const inputRef = React.useRef<HTMLInputElement>(null);
  const [timeLeft, setTimeLeft] = React.useState(() => secondsLeft(sentAt));

  // A new code makes the one typed for the old code useless.
  React.useEffect(() => {
    setOtp("");
    setTimeLeft(secondsLeft(sentAt));
  }, [sentAt]);

  React.useEffect(() => {
    if (!open) return;
    setTimeLeft(secondsLeft(sentAt));
    const timer = setInterval(() => setTimeLeft(secondsLeft(sentAt)), 1000);
    return () => clearInterval(timer);
  }, [open, sentAt]);

  React.useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [open]);

  const handleClose = () => {
    if (!loading) {
      setOtp("");
      onClose();
    }
  };

  const handleChangeNumber = () => {
    if (loading) return;
    setOtp("");
    onChangeNumber?.();
  };

  const handleVerify = () => {
    if (otp.length === 6) {
      onVerify(otp);
    }
  };

  return (
    <Dialog
      open={open}
      TransitionComponent={Transition}
      keepMounted
      onClose={handleClose}
      PaperProps={{
        sx: {
          borderRadius: "24px",
          padding: { xs: "2rem 1.5rem", sm: "2rem 4rem" },
          maxWidth: "28rem",
          width: "100%",
          boxShadow: "0px 10px 40px rgba(0,0,0,0.1)",
          margin: "16px",
          position: "relative",
        },
      }}
    >
      <IconButton
        onClick={handleClose}
        disabled={loading}
        sx={{
          position: "absolute",
          right: 8,
          top: 8,
          color: "text.secondary",
        }}
      >
        <Close />
      </IconButton>

      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          textAlign: "center",
          gap: 1.5,
        }}
      >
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
          <LockOutlined sx={{ fontSize: 40, color: PURPLE }} />
        </Box>

        <Typography variant="h5" sx={{ fontWeight: 700, color: "text.primary" }}>
          {t("otp_verification")}
        </Typography>

        <Typography variant="body2" sx={{ color: "text.secondary", mb: sentTo ? 0 : 2, px: 2 }}>
          {sentTo ? t("otpSentTo") : t("enter_otp_description")}
        </Typography>

        {sentTo && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              flexWrap: "wrap",
              gap: 1,
              mb: 2,
            }}
          >
            <Typography variant="body1" sx={{ fontWeight: 700, color: "text.primary" }}>
              {sentTo}
            </Typography>
            {onChangeNumber && (
              <Button
                variant="text"
                size="small"
                onClick={handleChangeNumber}
                disabled={loading}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: PURPLE,
                  minWidth: 0,
                }}
              >
                {t("changeNumber")}
              </Button>
            )}
          </Box>
        )}

        <TextField
          inputRef={inputRef}
          autoFocus
          fullWidth
          variant="outlined"
          value={otp}
          onChange={(e) => {
            const val = e.target.value.replace(/[^0-9]/g, "");
            if (val.length <= 6) setOtp(val);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter") {
              handleVerify();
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
              bgcolor: isDark ? "rgba(255,255,255,0.03)" : "#F9FAFB",
              "& fieldset": {
                borderColor: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB",
              },
              "&.Mui-focused fieldset": {
                borderColor: PURPLE,
                borderWidth: "2px",
              },
            },
            mb: 3,
          }}
        />

        <Box sx={{ width: "100%", display: "flex", gap: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={handleClose}
            disabled={loading}
            sx={{
              borderRadius: "12px",
              py: 1.5,
              textTransform: "none",
              fontWeight: 600,
              borderColor: isDark ? "rgba(255,255,255,0.1)" : "#E5E7EB",
              color: isDark ? "white" : "#4B5563",
            }}
          >
            {t("cancel")}
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={handleVerify}
            disabled={loading || otp.length < 6}
            sx={{
              borderRadius: "12px",
              py: 1.5,
              textTransform: "none",
              fontWeight: 600,
              bgcolor: PURPLE,
              "&:hover": { bgcolor: PURPLE_HOVER },
            }}
          >
            {loading ? <LogoLoader size={24} /> : t("verify")}
          </Button>
        </Box>

        {onResend && (
          <Box sx={{ display: "flex", justifyContent: "center", mt: 1 }}>
            {timeLeft > 0 ? (
              <Typography variant="body2" sx={{ color: "text.secondary" }}>
                {t("resendOtpIn")}{" "}
                <Box component="span" sx={{ fontWeight: 600, color: "text.primary" }}>
                  {formatTime(timeLeft)}
                </Box>
              </Typography>
            ) : (
              <AppButton
                variant="text"
                onClick={onResend}
                isLoading={resending}
                disabled={loading && !resending}
                sx={{
                  textTransform: "none",
                  fontWeight: 600,
                  color: PURPLE,
                }}
              >
                {t("resend_otp")}
              </AppButton>
            )}
          </Box>
        )}
      </Box>
    </Dialog>
  );
};

export default VerificationModal;
