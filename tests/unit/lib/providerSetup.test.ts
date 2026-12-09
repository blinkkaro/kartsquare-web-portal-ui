import { customHours, handleError, hoursError, hoursForPreset, suggestHandle } from "@/lib/providerSetup";

describe("suggestHandle", () => {
  it("makes a clean handle from a business name", () => {
    expect(suggestHandle("Sharma Electricals & Co.")).toBe("sharma.electricals.co");
    expect(suggestHandle("  Café  Raj!! ")).toBe("cafe.raj");
  });
  it("never exceeds the limit or ends with a dot", () => {
    const h = suggestHandle("a ".repeat(40));
    expect(h.length).toBeLessThanOrEqual(30);
    expect(h.endsWith(".")).toBe(false);
  });
  it("is empty when the name has no usable characters", () => {
    expect(suggestHandle("***")).toBe("");
  });
});

describe("handleError", () => {
  it("accepts valid handles", () => {
    expect(handleError("sharma.electricals")).toBeNull();
    expect(handleError("a_b")).toBeNull();
  });
  it("rejects short, long and invalid ones", () => {
    expect(handleError("ab")).toMatch(/at least 3/);
    expect(handleError("x".repeat(31))).toMatch(/at most 30/);
    expect(handleError("has space")).toMatch(/letters, numbers/);
    expect(handleError("bad-dash")).toMatch(/letters, numbers/);
  });
});

describe("hours", () => {
  it("presets cover the right days", () => {
    const monSat = hoursForPreset("mon_sat");
    expect(monSat.filter((h) => h.is_active).map((h) => h.weekday)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(hoursForPreset("all_day").every((h) => h.is_active && h.start_time === "00:00")).toBe(true);
    expect(monSat).toHaveLength(7);
  });
  it("blocks all-closed and inverted hours", () => {
    expect(hoursError(customHours([], "09:00", "18:00"))).toMatch(/at least one day/);
    expect(hoursError(customHours([1], "18:00", "09:00"))).toMatch(/after opening/);
    expect(hoursError(hoursForPreset("mon_sat"))).toBeNull();
  });
});
