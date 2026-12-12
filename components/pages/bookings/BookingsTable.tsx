import React from "react";
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  useTheme,
} from "@mui/material";
import { CheckCircle, Cancel as CancelIcon } from "@mui/icons-material";
import { SERVICE_FALLBACK_IMAGE } from "@/constants/media";
import { BookingStatus, type UserBooking } from "@/services/booking/bookingInterface";
import { BOOKING_STATUS_COLOR } from "@/constants/bookingStatus";
import { COLORS } from "@/constants/colors";
import { english } from "@/features/i18n/en";
import { bookingTimeRange, inIst } from "@/lib/istTime";
import BookingActionButtons from "./BookingActionButtons";

interface BookingsTableProps {
  bookings: UserBooking[];
  onViewDetails: (booking: UserBooking) => void;
}

const BookingsTable: React.FC<BookingsTableProps> = ({ bookings, onViewDetails }) => {
  const theme = useTheme();
  const isDark = theme.palette.mode === "dark";

  // Reusable Table Cell Styles
  const cellStyle = {
    borderBottom: "none",
    color: isDark ? COLORS.TEXT.PRIMARY_DARK : COLORS.TEXT.PRIMARY_LIGHT,
    fontSize: "0.875rem",
    py: 2,
  };

  const headerCellStyle = {
    borderBottom: "none",
    color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT,
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "uppercase" as const,
    letterSpacing: "0.05em",
  };

  return (
    <TableContainer component={Paper} elevation={0} sx={{ bgcolor: "transparent" }}>
      <Table sx={{ minWidth: 650, borderSpacing: "0 12px", borderCollapse: "separate" }}>
        <TableHead>
          <TableRow>
            <TableCell sx={headerCellStyle}>S.No</TableCell>
            <TableCell sx={headerCellStyle}>{english.id}</TableCell>
            <TableCell sx={headerCellStyle}>{english.service_name}</TableCell>
            <TableCell sx={headerCellStyle}>{english.booking_date}</TableCell>
            <TableCell sx={headerCellStyle}>{english.service_charge}</TableCell>
            <TableCell sx={headerCellStyle}>{english.service_location}</TableCell>
            <TableCell sx={{ ...headerCellStyle, textAlign: "right" }}>{english.action}</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {bookings?.map((booking, index) => (
            <TableRow
              key={booking.booking_id}
              sx={{
                bgcolor: isDark ? COLORS.BACKGROUND.PAPER_DARK : COLORS.BACKGROUND.PRIMARY_LIGHT,
                boxShadow: COLORS.NEW_UI.CARD_SHADOW_LIGHT,
                "& > td:first-of-type": { borderRadius: "12px 0 0 12px" },
                "& > td:last-of-type": { borderRadius: "0 12px 12px 0" },
              }}
            >
              <TableCell sx={cellStyle}>
                <Typography
                  variant="body2"
                  fontWeight={600}
                  sx={{ color: isDark ? COLORS.TEXT.SECONDARY_DARK : COLORS.TEXT.SECONDARY_LIGHT }}
                >
                  {index + 1}.
                </Typography>
              </TableCell>
              <TableCell sx={cellStyle}>#{booking.booking_id.substring(0, 8)}...</TableCell>
              <TableCell sx={cellStyle}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
                  <Box
                    component="img"
                    src={
                      booking.service_images?.[0] ||
                      (booking as UserBooking & { service_image?: string[] }).service_image?.[0] ||
                      booking.photo_url?.[0] ||
                      SERVICE_FALLBACK_IMAGE
                    }
                    sx={{ width: 40, height: 40, borderRadius: "50%", objectFit: "cover" }}
                  />
                  <Typography variant="body2" fontWeight={600}>
                    {booking.service_name}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell sx={cellStyle}>
                <Box>
                  <Typography variant="body2" fontWeight={500}>
                    {inIst(booking.booking_at).format("MMM DD, YYYY")}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {bookingTimeRange(
                      booking.booking_at,
                      booking.service_duration,
                      booking.has_service_duration,
                    )}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell sx={cellStyle}>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  {booking.status === BookingStatus.COMPLETED && (
                    <CheckCircle
                      sx={{ fontSize: 16, color: BOOKING_STATUS_COLOR[BookingStatus.COMPLETED] }}
                    />
                  )}
                  {booking.status === BookingStatus.CANCELLED && (
                    <CancelIcon
                      sx={{ fontSize: 16, color: BOOKING_STATUS_COLOR[BookingStatus.CANCELLED] }}
                    />
                  )}

                  <Typography
                    variant="body2"
                    fontWeight={700}
                    sx={{ color: isDark ? "text.primary" : COLORS.TEXT.PRIMARY_LIGHT }}
                  >
                    {/* No price set (null) or 0: the provider quotes. A null used to crash the whole page. */}
                    {!booking.service_price
                      ? english.getQuote
                      : `${booking.currency ?? "INR"} ${Number(booking.service_price).toFixed(2)}`}
                  </Typography>
                </Box>
              </TableCell>
              <TableCell sx={cellStyle}>
                {booking.booking_address ? (
                  <Box>
                    <Typography
                      variant="caption"
                      sx={{
                        color: COLORS.PRIMARY_PURPLE,
                        fontWeight: 700,
                        display: "block",
                        mb: 0.5,
                        fontSize: "0.65rem",
                        textTransform: "uppercase",
                      }}
                    >
                      {booking.service_location === "virtual"
                        ? english.online_service
                        : booking.service_location === "at_customer"
                          ? english.at_home
                          : english.at_service_provider_location}
                    </Typography>
                    <Typography
                      variant="body2"
                      fontWeight={600}
                      sx={{
                        maxWidth: "180px",
                        overflow: "hidden",
                        textOverflow: "ellipsis",
                        whiteSpace: "nowrap",
                      }}
                    >
                      {booking.booking_address.address}
                    </Typography>
                    <Typography variant="caption" display="block" color="text.secondary">
                      {booking.booking_address.cityTown}, {booking.booking_address.state}
                    </Typography>
                  </Box>
                ) : (
                  <Box>
                    <Typography variant="body2" fontWeight={600} color="text.secondary">
                      {booking.service_location === "virtual"
                        ? english.online_service
                        : booking.service_location === "at_customer"
                          ? english.at_customer_location
                          : english.at_provider_location}
                    </Typography>
                  </Box>
                )}
              </TableCell>

              <TableCell sx={{ ...cellStyle, textAlign: "right" }}>
                <Box sx={{ display: "flex", justifyContent: "flex-end" }}>
                  <BookingActionButtons booking={booking} onViewDetails={onViewDetails} />
                </Box>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </TableContainer>
  );
};

export default BookingsTable;
