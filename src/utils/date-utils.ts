import { format as formatFns, isValid } from "date-fns";

/** App-wide date-only display (e.g. 24-12-2026). */
export const APP_DISPLAY_DATE_FNS = "dd-MM-yyyy";

/** API / filter storage date format - not for user-facing labels. */
export const APP_API_DATE_FNS = "yyyy-MM-dd";

/** App-wide datetime display with 12-hour time and AM/PM. */
export const APP_DISPLAY_DATETIME_FNS = "dd-MM-yyyy hh:mm a";

type DateInput = string | number | Date | null | undefined;

function toDate(date: DateInput): Date | null {
  if (date === null || date === undefined || date === "") return null;
  const d = date instanceof Date ? date : new Date(date);
  return isValid(d) ? d : null;
}

/** Formats with a date-fns pattern; "-" for empty or invalid input. */
export const formatDate = (
  date: DateInput,
  pattern: string = APP_DISPLAY_DATETIME_FNS,
): string => {
  const d = toDate(date);
  return d ? formatFns(d, pattern) : "-";
};

export const formatAppDate = (date: DateInput): string =>
  formatDate(date, APP_DISPLAY_DATE_FNS);

export const formatAppDateTime = (date: DateInput): string =>
  formatDate(date, APP_DISPLAY_DATETIME_FNS);

/** True when the parsed datetime is exactly midnight (00:00:00). */
export const isMidnightDateTime = (date: DateInput): boolean => {
  const d = toDate(date);
  return (
    !!d && d.getHours() === 0 && d.getMinutes() === 0 && d.getSeconds() === 0
  );
};

/** Shows date-only when time is midnight; otherwise full datetime. */
export const formatAppDateTimeSmart = (date: DateInput): string =>
  isMidnightDateTime(date) ? formatAppDate(date) : formatAppDateTime(date);

export const formatAppDateTimeRange = (
  start: DateInput,
  end: DateInput,
  separator = " – ",
): string => `${formatAppDateTime(start)}${separator}${formatAppDateTime(end)}`;

/** Serialize a calendar date for API query params and form payloads. */
export const formatToApiDate = (date: Date | undefined): string =>
  date ? formatFns(date, APP_API_DATE_FNS) : "";
