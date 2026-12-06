const DISPLAY_DATE_PATTERN = /^(\d{2})-(\d{2})-(\d{4})$/;
const NATIVE_DATE_PATTERN = /^(\d{4})-(\d{2})-(\d{2})$/;

export function isValidDateFormat(value: string): boolean {
  return DISPLAY_DATE_PATTERN.test(value);
}

export function parseDisplayDate(value: string): Date | null {
  const match = DISPLAY_DATE_PATTERN.exec(value);
  if (!match) return null;
  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);
  if (year < 1 || month < 1 || month > 12 || day < 1 || day > 31) return null;

  // setFullYear avoids JavaScript's implicit 1900 offset for years 1–99.
  const date = new Date(0);
  date.setHours(12, 0, 0, 0);
  date.setFullYear(year, month - 1, day);
  return date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
    ? date
    : null;
}

export function isValidCalendarDate(value: string): boolean {
  return parseDisplayDate(value) !== null;
}

// Compatibility with the existing validation module.
export const parseDate = parseDisplayDate;
export const isValidDate = isValidCalendarDate;

function localDayKey(date: Date): number {
  return (
    date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate()
  );
}

export function formatDate(date: Date): string {
  if (
    !Number.isFinite(date.getTime()) ||
    date.getFullYear() < 1 ||
    date.getFullYear() > 9999
  )
    return "";
  const parts = {
    DD: String(date.getDate()).padStart(2, "0"),
    MM: String(date.getMonth() + 1).padStart(2, "0"),
    YYYY: String(date.getFullYear()).padStart(4, "0"),
  };
  return `${parts.DD}-${parts.MM}-${parts.YYYY}`;
}

export function isFutureDate(value: string): boolean {
  const date = parseDisplayDate(value);
  return date !== null && localDayKey(date) > localDayKey(new Date());
}

export function isDateBefore(firstDate: string, secondDate: string): boolean {
  const first = parseDisplayDate(firstDate);
  const second = parseDisplayDate(secondDate);
  return (
    first !== null &&
    second !== null &&
    localDayKey(first) < localDayKey(second)
  );
}

export function convertNativeDateToDisplay(value: string): string {
  const match = NATIVE_DATE_PATTERN.exec(value);
  if (!match) return "";
  const display = `${match[3]}-${match[2]}-${match[1]}`;
  return isValidCalendarDate(display) ? display : "";
}

export function convertDisplayDateToNative(value: string): string {
  if (!isValidCalendarDate(value)) return "";
  const [day, month, year] = value.split("-");
  return `${year}-${month}-${day}`;
}

export function getTodayAsNativeDate(): string {
  return convertDisplayDateToNative(formatDate(new Date()));
}
