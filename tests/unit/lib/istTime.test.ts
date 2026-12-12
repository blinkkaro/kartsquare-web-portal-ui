import { bookingTimeRange, inIst, istAt } from "@/lib/istTime";

describe("India time helpers (device time zone does not matter)", () => {
  it("istAt builds the moment in India time", () => {
    expect(istAt("2026-12-11", "09:00").toISOString()).toBe("2026-12-11T03:30:00.000Z");
  });

  it("inIst shows a stored moment as India time", () => {
    expect(inIst("2026-12-11T03:30:00.000Z").format("D MMM h:mma")).toBe("11 Dec 9:00am");
    // 23:00 UTC is already the next day in India
    expect(inIst("2026-12-11T23:00:00.000Z").format("YYYY-MM-DD HH:mm")).toBe("2026-12-12 04:30");
  });
});

describe("bookingTimeRange", () => {
  const start = "2026-12-11T04:30:00.000Z"; // 10:00 am IST
  it("shows only the start when the service has no set duration", () => {
    expect(bookingTimeRange(start, null, false)).toBe("10:00 am");
    expect(bookingTimeRange(start, 90, false)).toBe("10:00 am");
  });
  it("shows start - end from the service duration", () => {
    expect(bookingTimeRange(start, 90, true)).toBe("10:00 am - 11:30 am");
  });
});
