import { DEFAULT_DAY, dayProblem, fromRows, toRows } from "@/lib/schedule/weeklyHours";

describe("weekly hours mapping", () => {
  it("shows every day open with defaults when nothing is saved", () => {
    const days = fromRows([]);
    expect(Object.values(days).every((d) => d.isOpen)).toBe(true);
  });

  it("keeps Sunday (weekday 0) as Sunday and a missing day as closed", () => {
    const days = fromRows([
      { weekday: 1, start_time: "10:00:00", end_time: "19:00:00", is_active: true },
      { weekday: 0, start_time: "09:00:00", end_time: "12:00:00", is_active: true },
    ]);
    expect(days[0]).toMatchObject({ isOpen: true, startTime: "09:00", endTime: "12:00" });
    expect(days[1]).toMatchObject({ isOpen: true, startTime: "10:00" });
    expect(days[2].isOpen).toBe(false);
  });

  it("round-trips a break and a closed day", () => {
    const days = fromRows([
      {
        weekday: 3,
        start_time: "09:00",
        end_time: "18:00",
        is_active: true,
        break_start_time: "13:00:00",
        break_end_time: "14:00:00",
      },
      { weekday: 6, start_time: "09:00", end_time: "18:00", is_active: false },
    ]);
    const rows = toRows(days);
    expect(rows).toHaveLength(7);
    expect(rows.find((r) => r.weekday === 3)).toMatchObject({
      is_active: true,
      break_start_time: "13:00",
      break_end_time: "14:00",
    });
    expect(rows.find((r) => r.weekday === 6)).toMatchObject({
      is_active: false,
      break_start_time: null,
    });
    expect(rows.map((r) => r.weekday)).toEqual([1, 2, 3, 4, 5, 6, 0]);
  });

  it("explains bad times in plain words", () => {
    expect(dayProblem(DEFAULT_DAY)).toBeNull();
    expect(dayProblem({ ...DEFAULT_DAY, startTime: "18:00", endTime: "09:00" })).toMatch(
      /after the start/,
    );
    expect(
      dayProblem({ ...DEFAULT_DAY, hasBreak: true, breakStart: "08:00", breakEnd: "09:30" }),
    ).toMatch(/inside/);
    expect(
      dayProblem({ ...DEFAULT_DAY, isOpen: false, startTime: "18:00", endTime: "09:00" }),
    ).toBeNull();
  });
});
