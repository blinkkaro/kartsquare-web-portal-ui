import React, { useState } from "react";
import { Box, Button, IconButton } from "@mui/material";
import { Visibility } from "@mui/icons-material";
import CancelBookingDialog from "@/components/common/CancelBookingDialog";
import { CUSTOMER_CANCELLABLE } from "@/constants/bookingStatus";
import { COLORS } from "@/constants/colors";
import { useTranslate } from "@/hooks/useTranslate";
import type { BookingStatus, UserBooking } from "@/services/booking/bookingInterface";

interface BookingActionButtonsProps {
  booking: UserBooking;
  onViewDetails: (booking: UserBooking) => void;
}

/**
 * A customer's actions on one booking row: cancel while the job has not started (pending or upcoming, the
 * same rule the backend enforces), and view the details. Customers pay after the service, so there is no
 * refund action.
 */
const BookingActionButtons: React.FC<BookingActionButtonsProps> = ({ booking, onViewDetails }) => {
  const { t } = useTranslate();
  const [confirmOpen, setConfirmOpen] = useState(false);
  const canCancel = CUSTOMER_CANCELLABLE.includes(booking.status as BookingStatus);

  return (
    <Box sx={{ display: "flex", gap: 1, alignItems: "center" }}>
      {canCancel && (
        <Button
          variant="outlined"
          size="small"
          onClick={() => setConfirmOpen(true)}
          sx={{
            px: 2,
            fontWeight: 600,
            borderColor: COLORS.BORDER.DEFAULT_LIGHT,
            color: COLORS.TEXT.PRIMARY_LIGHT,
            "&:hover": { borderColor: COLORS.PRIMARY_PURPLE, bgcolor: COLORS.PURPLE_ALPHA_04 },
          }}
        >
          {t("cancel")}
        </Button>
      )}
      <IconButton
        size="small"
        aria-label={t("view_details")}
        onClick={() => onViewDetails(booking)}
      >
        <Visibility fontSize="small" />
      </IconButton>
      {canCancel && (
        <CancelBookingDialog
          open={confirmOpen}
          onClose={() => setConfirmOpen(false)}
          bookingId={booking.booking_id}
          audience="customer"
        />
      )}
    </Box>
  );
};

export default BookingActionButtons;
