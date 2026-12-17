/**
 * Is this a mobile number someone could really own? Every SMS costs money, so numbers that are
 * clearly typed in to get past a form are refused before anything is sent.
 *
 * Refused: not 10 digits starting 6-9, one digit repeated 8+ times (9999999999, 9999999990),
 * a straight run up or down (1234567890, 9876543210), and a short block repeated (9898989898).
 * Keep in step with Blinkkaro_backend `src/utils/phone.ts`.
 */
export const isPlausibleIndianMobile = (value: string): boolean => {
  if (!/^[6-9]\d{9}$/.test(value)) return false;

  const digits = [...value].map(Number);

  // One digit used 8 or more times.
  const counts = new Array<number>(10).fill(0);
  digits.forEach((d) => counts[d]++);
  if (Math.max(...counts) >= 8) return false;

  // A straight run, up or down, wrapping 9 -> 0 (…7890, …3210).
  const step = (digits[1] - digits[0] + 10) % 10;
  if (
    (step === 1 || step === 9) &&
    digits.every((d, i) => i === 0 || (d - digits[i - 1] + 10) % 10 === step)
  ) {
    return false;
  }

  // A block of 1-5 digits repeated to fill the number (98989898, 9876598765).
  for (let size = 2; size <= 5; size++) {
    if (10 % size === 0 && digits.every((d, i) => d === digits[i % size])) {
      return false;
    }
  }
  return true;
};

export const INVALID_MOBILE_MESSAGE = "Enter a valid 10-digit mobile number";
