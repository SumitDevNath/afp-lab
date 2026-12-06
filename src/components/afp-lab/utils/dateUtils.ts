import dayjs from "dayjs";
import type { Dayjs } from "dayjs";

import customParseFormat from "dayjs/plugin/customParseFormat";

import { DATE_FORMAT } from "../constants/afpLabConstants";

dayjs.extend(customParseFormat);

export function parseDate(value: string): Dayjs | null {
  if (!/^\d{2}-\d{2}-\d{4}$/.test(value)) {
    return null;
  }

  const parsedDate = dayjs(value, DATE_FORMAT, true);

  return parsedDate.isValid() ? parsedDate : null;
}

export function formatDate(value: Dayjs): string {
  return value.isValid() ? value.format(DATE_FORMAT) : "";
}

export function isValidDate(value: string): boolean {
  return parseDate(value) !== null;
}

export function isFutureDate(value: string): boolean {
  const parsedDate = parseDate(value);

  return parsedDate !== null && parsedDate.isAfter(dayjs(), "day");
}

export function isDateBefore(firstDate: string, secondDate: string): boolean {
  const first = parseDate(firstDate);
  const second = parseDate(secondDate);

  if (!first || !second) {
    return false;
  }

  return first.isBefore(second, "day");
}
