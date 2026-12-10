import dayjs, { type ConfigType, type Dayjs } from "dayjs";
import timezone from "dayjs/plugin/timezone";
import utc from "dayjs/plugin/utc";

dayjs.extend(utc);
dayjs.extend(timezone);

/** Bookings, slots and working hours are in India time: Kartsquare serves Jaipur. */
export const IST = "Asia/Kolkata";

/** A moment as it reads in India, whatever time zone the device is set to. */
export function inIst(value?: ConfigType): Dayjs {
  return dayjs(value).tz(IST);
}

/** The moment `hh:mm` India time on the calendar day `ymd` (YYYY-MM-DD). */
export function istAt(ymd: string, hhmm: string): Dayjs {
  return dayjs.tz(`${ymd} ${hhmm}`, IST);
}

/**
 * "10:00 am" or, when the service has a set duration (minutes), "10:00 am - 11:30 am".
 * No made-up end time when the service has none.
 */
export function bookingTimeRange(
  start: ConfigType,
  durationMinutes?: number | null,
  hasDuration?: boolean | null,
): string {
  const from = inIst(start);
  if (!hasDuration || !durationMinutes || durationMinutes <= 0) return from.format("h:mm a");
  return `${from.format("h:mm a")} - ${from.add(durationMinutes, "minute").format("h:mm a")}`;
}
