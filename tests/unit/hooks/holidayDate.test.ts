import { todayIso } from "@/hooks/useHolidays";

describe("todayIso", () => {
  it("formats a local date as YYYY-MM-DD with zero padding", () => {
    expect(todayIso(new Date(2027, 2, 3, 23, 59))).toBe("2027-03-03");
    expect(todayIso(new Date(2027, 11, 31, 0, 1))).toBe("2027-12-31");
  });
});
