import { isPlausibleIndianMobile } from "@/utils/phone";

describe("isPlausibleIndianMobile", () => {
  it.each(["9876543211", "9314785620", "7014253689", "8209641357", "6350127894"])(
    "accepts %s",
    (n) => expect(isPlausibleIndianMobile(n)).toBe(true),
  );

  it.each([
    "1234567890", // starts below 6
    "5555555555",
    "9999999999", // one digit
    "9999999990", // 9 of one digit
    "9999999912", // 8 of one digit
    "6789012345", // straight run up, wraps
    "9876543210", // straight run down
    "9898989898", // two-digit block
    "9876598765", // five-digit block
    "9123456789", // run in the middle is fine for 9 digits? first differs
    "98765",
    "",
    "98765432101",
    "98765abcde",
    "+919876543211",
  ])("rejects %j", (n) => {
    // 9123456789 is a real-looking number with a run only after the first digit: it must stay allowed.
    expect(isPlausibleIndianMobile(n)).toBe(n === "9123456789");
  });
});
