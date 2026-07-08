import dayjs from "dayjs";
import advancedFormat from "dayjs/plugin/advancedFormat";

// Extend dayjs with advancedFormat to support ordinal day (Do)
dayjs.extend(advancedFormat);

/**
 * Formats a date string using dayjs.
 * Handles null, undefined, and invalid date strings.
 *
 * @param date - The date to format (string, number, Date, null, or undefined)
 * @param format - The desired output format (default: "Do MMM YYYY, h:mm A")
 * @returns The formatted date string or "-" if input is invalid
 */
export const formatDate = (
  date: string | number | Date | null | undefined,
  format: string = "DD/MM/YYYY",
): string => {
  if (!date) return "-";

  const d = dayjs(date);

  if (!d.isValid()) {
    return "-";
  }

  return d.format(format);
};
