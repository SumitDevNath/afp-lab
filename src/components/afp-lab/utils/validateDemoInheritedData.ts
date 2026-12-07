import { SPECIMENS } from "../constants/afpLabConstants";
import type { AFPLabInheritedData } from "../types/afpLab.types";

/** Compatibility check: the standalone demo previously required specimen IDs before preparing a payload.
 * All specimen dates and delivering-personnel fields are validated centrally in validation.ts.
 */
export function validateDemoInheritedData(data: AFPLabInheritedData): string | null {
  for (const { key, label } of SPECIMENS) {
    const specimen = data.specimens[key];
    if (specimen.available && !specimen.specimenId.trim()) {
      return `${label}: Enter a Specimen ID before preparing the payload.`;
    }
  }
  return null;
}
