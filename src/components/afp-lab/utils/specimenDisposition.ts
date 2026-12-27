import type { AFPLabSpecimen } from "../types/afpLab.types";

/** Suggest acceptance only when all four existing receipt checks are favorable. */
export function shouldAutoAcceptSpecimen(
  specimen: Pick<AFPLabSpecimen, "cold" | "moist" | "sufficientQuantity" | "leakage">,
): boolean {
  return specimen.cold === "yes" &&
    specimen.moist === "yes" &&
    specimen.sufficientQuantity === "yes" &&
    specimen.leakage === "no";
}
