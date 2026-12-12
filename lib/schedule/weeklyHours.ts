/**
 * Maps the provider's weekly hours between the My Schedule screen and the API.
 * The API numbers days 0 = Sunday … 6 = Saturday (as the booking check and the onboarding screen do);
 * the screen lists them Monday first.
 */

/** Weekday numbers in the order the screen shows them: Monday … Sunday. */
export const DISPLAY_WEEKDAYS = [1, 2, 3, 4, 5, 6, 0] as const;

export interface DaySchedule {
  isOpen: boolean;
  startTime: string;
  endTime: string;
  hasBreak: boolean;
  breakStart: string;
  breakEnd: string;
}

export interface WorkingHourRow {
  weekday: number;
  start_time: string;
  end_time: string;
  is_active: boolean;
  break_start_time?: string | null;
  break_end_time?: string | null;
}

export const DEFAULT_DAY: DaySchedule = {
  isOpen: true,
  startTime: "09:00",
  endTime: "18:00",
  hasBreak: false,
  breakStart: "13:00",
  breakEnd: "14:00",
};

const hhmm = (t: string | null | undefined): string => (t ?? "").slice(0, 5);

/**
 * Builds the screen state keyed by API weekday. A provider who never set hours sees every day open with the
 * default times; once hours exist, a day with no active row is shown closed (their day off is kept).
 */
export function fromRows(rows: WorkingHourRow[] | undefined): Record<number, DaySchedule> {
  const configured = !!rows && rows.length > 0;
  const out: Record<number, DaySchedule> = {};
  for (const weekday of DISPLAY_WEEKDAYS) {
    const row = rows?.find((r) => Number(r.weekday) === weekday);
    if (!row) {
      out[weekday] = { ...DEFAULT_DAY, isOpen: !configured };
      continue;
    }
    const hasBreak = !!row.break_start_time && !!row.break_end_time;
    out[weekday] = {
      isOpen: row.is_active,
      startTime: hhmm(row.start_time) || DEFAULT_DAY.startTime,
      endTime: hhmm(row.end_time) || DEFAULT_DAY.endTime,
      hasBreak,
      breakStart: hasBreak ? hhmm(row.break_start_time) : DEFAULT_DAY.breakStart,
      breakEnd: hasBreak ? hhmm(row.break_end_time) : DEFAULT_DAY.breakEnd,
    };
  }
  return out;
}

/** One row per weekday, closed days included (is_active false), so a day off is saved as a day off. */
export function toRows(days: Record<number, DaySchedule>): WorkingHourRow[] {
  return DISPLAY_WEEKDAYS.map((weekday) => {
    const d = days[weekday] ?? DEFAULT_DAY;
    return {
      weekday,
      start_time: d.startTime,
      end_time: d.endTime,
      is_active: d.isOpen,
      break_start_time: d.isOpen && d.hasBreak ? d.breakStart : null,
      break_end_time: d.isOpen && d.hasBreak ? d.breakEnd : null,
    };
  });
}

const minutes = (t: string): number => {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
};

/** Plain-language problem with one open day, or null. Mirrors the server's rules so the provider learns first. */
export function dayProblem(d: DaySchedule): string | null {
  if (!d.isOpen) return null;
  if (!d.startTime || !d.endTime) return "Set both a start and an end time.";
  if (minutes(d.startTime) >= minutes(d.endTime))
    return "The end time must be after the start time.";
  if (d.hasBreak) {
    if (minutes(d.breakStart) >= minutes(d.breakEnd)) return "The break must end after it starts.";
    if (minutes(d.breakStart) < minutes(d.startTime) || minutes(d.breakEnd) > minutes(d.endTime))
      return "The break must be inside your working hours.";
  }
  return null;
}
