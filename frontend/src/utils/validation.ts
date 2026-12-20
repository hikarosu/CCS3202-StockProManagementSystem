/** Largest value of a Java `int`; all quantities must stay within it. */
export const MAX_INT = 2147483647;

export type ParseResult = { value: number; error?: undefined } | { error: string; value?: undefined };

/**
 * Parse a user-entered whole number.
 * - `positive`: must be > 0 (stock movements). Otherwise 0 is allowed.
 */
export function parseWholeNumber(raw: string, label: string, positive = false): ParseResult {
  const s = raw.trim();
  if (!s) return { error: `${label} is required.` };
  if (!/^[+-]?\d+(\.\d+)?$/.test(s)) return { error: `${label} must be a number (digits only).` };
  if (s.startsWith("-")) return { error: positive ? `${label} must be greater than zero.` : `${label} cannot be negative.` };
  if (!/^\+?\d+$/.test(s)) return { error: `${label} must be a whole number.` };
  const digits = s.replace(/^\+?0*/, "");
  if (digits.length > 10 || Number(digits || "0") > MAX_INT)
    return { error: `${label} cannot exceed ${MAX_INT.toLocaleString()}.` };
  const n = Number(digits || "0");
  if (positive && n <= 0) return { error: `${label} must be greater than zero.` };
  return { value: n };
}

export const isJavaInt = (n: unknown): n is number =>
  typeof n === "number" && Number.isSafeInteger(n) && n >= 0 && n <= MAX_INT;
