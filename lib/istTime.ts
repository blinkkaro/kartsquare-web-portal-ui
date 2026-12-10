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
