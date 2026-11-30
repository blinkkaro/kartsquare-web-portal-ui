"use client";

import { Box, Button } from "@mui/material";
import toast from "react-hot-toast";
import { COLORS } from "@/constants/colors";
import { useUpdateBookingStatus } from "@/hooks/useBookings";
import { useTranslate } from "@/hooks/useTranslate";
import { errorMessage } from "@/lib/http/errorMessage";
import { BookingStatus } from "@/services/booking/bookingInterface";
import LogoLoader from "./Loader/LogoLoader";
import WarningModel from "./WarningModel";

interface CancelBookingDialogProps {
  open: boolean;
  onClose: () => void;
  bookingId: string;
  /** Customers withdraw a *request*; providers cancel a *booking*. Each sees their own words. */
  audience: "customer" | "provider";
  /** After a successful cancel (e.g. reload a drawer's details). */
  onCancelled?: () => void;
}

/**
 * The one "are you sure?" step before a booking is cancelled, used by the bookings table, the booking cards
 * and the details drawer. Says so when it worked, and shows the backend's reason when it did not (the
 * booking already started, or the other side changed it meanwhile).
 */
export default function CancelBookingDialog({
  open,
  onClose,
  bookingId,
  audience,
  onCancelled,
}: CancelBookingDialogProps) {
  const { t } = useTranslate();
  const { mutate, isPending } = useUpdateBookingStatus();
  const isCustomer = audience === "customer";

  const confirm = () =>
    mutate(
      { bookingId, status: BookingStatus.CANCELLED },
      {
        onSuccess: () => {
          toast.success(
            t(isCustomer ? "booking_cancelled_success" : "provider_booking_cancelled_success"),
          );
          onClose();
          onCancelled?.();
        },
        onError: (error) => toast.error(errorMessage(error, t("booking_cancel_failed"))),
      },
    );

  return (
    <WarningModel
      open={open}
      onClose={() => !isPending && onClose()}
      title={t(isCustomer ? "cancel_request_title" : "cancel_booking_title")}
      description={t(isCustomer ? "cancel_request_description" : "cancel_booking_description")}
      ActionsButtons={
        <Box sx={{ width: "100%", display: "flex", gap: 2, mt: 2 }}>
          <Button
            fullWidth
            variant="outlined"
            onClick={(event) => {
              event.stopPropagation();
              onClose();
            }}
            disabled={isPending}
            sx={{
              borderRadius: "12px",
              py: 1.5,
              fontWeight: 600,
              borderColor: COLORS.BORDER.DEFAULT_LIGHT,
              color: COLORS.TEXT.SECONDARY_LIGHT,
            }}
          >
            {t(isCustomer ? "keep_request" : "no_keep_booking")}
          </Button>
          <Button
            fullWidth
            variant="contained"
            onClick={(event) => {
              event.stopPropagation();
              confirm();
            }}
            disabled={isPending}
            sx={{
              borderRadius: "12px",
              py: 1.5,
              fontWeight: 600,
              bgcolor: COLORS.PRIMARY_PURPLE,
              "&:hover": { bgcolor: COLORS.PURPLE_HOVER },
            }}
          >
            {isPending ? (
              <LogoLoader size={24} showText={false} />
            ) : (
              t(isCustomer ? "yes_cancel_request" : "yes_cancel")
            )}
          </Button>
        </Box>
      }
    />
  );
}
