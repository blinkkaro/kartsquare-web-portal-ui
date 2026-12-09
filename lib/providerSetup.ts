/** Pure helpers for the one-page provider setup: handle (username) rules and working-hours presets. */

/** sessionStorage flag: set when the one-page setup finishes, cleared once My services has opened. */
export const SETUP_DONE_KEY = "kq_setup_done";

export interface SetupWorkingHour {
  weekday: number; // 0 = Sunday, as the backend and the schedule screen store it
  start_time: string;
  end_time: string;
  is_active: boolean;
}

export type HoursPresetId = "mon_sat" | "every_day" | "all_day" | "custom";

export const HANDLE_MIN = 3;
export const HANDLE_MAX = 30;
const HANDLE_PATTERN = /^[a-zA-Z0-9._]+$/;

/** The same rules the backend enforces (profile.schema usernameSchema). Returns an error message or null. */
export function handleError(handle: string): string | null {
  if (handle.length < HANDLE_MIN) return `Use at least ${HANDLE_MIN} characters.`;
  if (handle.length > HANDLE_MAX) return `Use at most ${HANDLE_MAX} characters.`;
  if (!HANDLE_PATTERN.test(handle)) return "Use only letters, numbers, dots and underscores.";
  return null;
}

/** A readable handle from the business name: "Sharma Electricals & Co." becomes "sharma.electricals.co". */
export function suggestHandle(businessName: string): string {
  const words = businessName
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, " ")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  return words.join(".").slice(0, HANDLE_MAX).replace(/\.+$/, "");
}

const range = (days: number[], start: string, end: string): SetupWorkingHour[] =>
  [0, 1, 2, 3, 4, 5, 6].map((weekday) => ({
    weekday,
    start_time: start,
    end_time: end,
    is_active: days.includes(weekday),
  }));

export function hoursForPreset(preset: Exclude<HoursPresetId, "custom">): SetupWorkingHour[] {
  if (preset === "mon_sat") return range([1, 2, 3, 4, 5, 6], "09:00", "19:00");
  if (preset === "every_day") return range([0, 1, 2, 3, 4, 5, 6], "09:00", "18:00");
  return range([0, 1, 2, 3, 4, 5, 6], "00:00", "23:59");
}

/** Days toggled by hand, all on one time range. */
export function customHours(days: number[], start: string, end: string): SetupWorkingHour[] {
  return range(days, start, end);
}

/** Null when the hours can be saved, otherwise what to tell the provider. */
export function hoursError(hours: SetupWorkingHour[]): string | null {
  const open = hours.filter((h) => h.is_active);
  if (open.length === 0) return "Choose at least one day you work.";
  const bad = open.find((h) => h.end_time <= h.start_time);
  if (bad) return "Closing time must be after opening time.";
  return null;
}
