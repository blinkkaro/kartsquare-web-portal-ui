import { COLORS } from "@/constants/colors";
import { BookingStatus } from "@/services/booking/bookingInterface";
import type { TranslationKey } from "@/features/i18n/TranslationContext";

/**
 * One colour per booking status, everywhere a status is shown (cards, tables, chips). Taken from the provider
 * bookings table, the first screen to colour statuses through the theme tokens.
 */
export const BOOKING_STATUS_COLOR: Record<BookingStatus, string> = {
  [BookingStatus.PENDING]: COLORS.PRIMARY_PURPLE,
  [BookingStatus.CONFIRMED]: COLORS.SECONDARY_ORANGE,
  [BookingStatus.ACTIVE]: COLORS.PRIMARY_BLUE,
  [BookingStatus.COMPLETED]: COLORS.SUCCESS_GREEN,
  [BookingStatus.CANCELLED]: COLORS.ERROR_RED,
};

/** The status's name as the bookings tabs say it (Confirmed is "Upcoming", Active is "In Progress"). */
export const BOOKING_STATUS_LABEL_KEY: Record<BookingStatus, TranslationKey> = {
  [BookingStatus.PENDING]: "pending",
  [BookingStatus.CONFIRMED]: "upcoming",
  [BookingStatus.ACTIVE]: "in_progress",
  [BookingStatus.COMPLETED]: "completed",
  [BookingStatus.CANCELLED]: "cancelled",
};

/** Statuses a customer may still cancel. The backend enforces the same rule (booking-rules.service.ts). */
export const CUSTOMER_CANCELLABLE: readonly BookingStatus[] = [
  BookingStatus.PENDING,
  BookingStatus.CONFIRMED,
];
