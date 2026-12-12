import { normalizeMobileInput } from "@/lib/normalizeMobileInput";

describe("normalizeMobileInput", () => {
  it.each([
    ["+91 98290 12345", "9829012345"],
    ["+919829012345", "9829012345"],
    ["098290 12345", "9829012345"],
    ["98290-12345", "9829012345"],
    ["(98290) 12345", "9829012345"],
    ["9198290123", "9198290123"], // a real number that starts with 91 is kept
    ["982901234567890", "982901234567890"], // too long stays too long, so validation fails
    ["abcdefghij", "abcdefghij"],
    ["98290-12#45", "9829012#45"],
  ])("%s -> %s", (input, out) => {
    expect(normalizeMobileInput(input)).toBe(out);
  });
});
