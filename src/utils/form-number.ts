const BLOCKED_ALWAYS = new Set(["+", "e", "E"]);

export function shouldBlockNumberInputKey(
  key: string,
  opts?: { integerOnly?: boolean; allowNegative?: boolean },
): boolean {
  if (BLOCKED_ALWAYS.has(key)) return true;
  if (key === "-" && !opts?.allowNegative) return true;
  if (opts?.integerOnly && (key === "." || key === ",")) return true;
  return false;
}

/** Strip minus signs unless signed input is allowed (one leading `-`). */
export function normalizeNumberInputValue(
  value: string,
  opts?: { allowNegative?: boolean },
): string {
  if (!opts?.allowNegative) return value.replace(/-/g, "");
  const neg = value.trimStart().startsWith("-");
  const body = value.replace(/-/g, "");
  return neg ? `-${body}` : body;
}

/** Cut digits past the caps. Anything that is not plain decimal text is left as is. */
export function limitNumberInputValue(
  value: string,
  opts: { maxIntegerDigits?: number; maxDecimalPlaces?: number },
): string {
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(value);
  if (!match) return value;
  const [, sign, integer, decimal] = match;
  const whole = `${sign}${integer.slice(0, opts.maxIntegerDigits)}`;
  if (decimal === undefined || opts.maxDecimalPlaces === 0) return whole;
  return `${whole}.${decimal.slice(0, opts.maxDecimalPlaces)}`;
}

/** Digits only - for page counts / whole-number fields. */
export function normalizeIntegerInputValue(
  value: string,
  opts?: { allowNegative?: boolean },
): string {
  if (!opts?.allowNegative) return value.replace(/[^\d]/g, "");
  const neg = value.trimStart().startsWith("-");
  const digits = value.replace(/[^\d]/g, "");
  return neg ? `-${digits}` : digits;
}
