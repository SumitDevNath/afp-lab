import { SPECIMENS } from "../constants/afpLabConstants";
import type { AFPLabInheritedData } from "../types/afpLab.types";
import { isFutureDate, isValidDate } from "./dateUtils";

export function validateDemoInheritedData(
  data: AFPLabInheritedData,
): string | null {
  function checkDate(
    label: string,
    value: string | null | undefined,
  ): string | null {
    if (value === null || value === undefined || value === "") return null;
    if (!isValidDate(value))
      return `${label}: Enter a valid date in DD-MM-YYYY format.`;
    if (isFutureDate(value)) return `${label}: Future dates are not allowed.`;
    return null;
  }
  for (const { key, label } of SPECIMENS) {
    const specimen = data.specimens[key];
    if (!specimen.available) continue;
    if (!specimen.specimenId.trim())
      return `${label}: Enter a Specimen ID before preparing the payload.`;
    const error =
      checkDate(`${label} — Date collected`, specimen.dateCollected) ??
      checkDate(`${label} — Date Sent to NPML`, specimen.dateSentToNPML);
    if (error) return error;
  }
  return checkDate("Person Delivering Specimen — Date", data.deliveredBy?.date);
}
