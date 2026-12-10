/**
 * Cleans what people type or paste into a 10-digit mobile field: drops spaces, dashes, dots,
 * brackets and "+", then a leading country code 91 (12 digits) or trunk 0 (11 digits).
 * Letters and other symbols stay, so validation still reports them.
 *   "+91 98290 12345" -> "9829012345", "098290 12345" -> "9829012345"
 */
export function normalizeMobileInput(value: string): string {
  const v = value.replace(/[\s\-().+]/g, "");
  if (/^91\d{10}$/.test(v)) return v.slice(2);
  if (/^0\d{10}$/.test(v)) return v.slice(1);
  return v;
}
