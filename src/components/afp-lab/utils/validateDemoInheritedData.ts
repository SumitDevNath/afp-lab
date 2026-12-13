import { SPECIMENS } from "../constants/afpLabConstants";

import {
  AFP_LAB_FIELD_REQUIREMENTS,
  isAFPLabFieldConfiguredRequired,
} from "../constants/fieldRequirements";

import type {
  AFPLabInheritedData,
  AFPLabFieldRequirements,
} from "../types/afpLab.types";

export function validateDemoInheritedData(
  data: AFPLabInheritedData,
  requirements: AFPLabFieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
): string | null {
  for (const { key, label } of SPECIMENS) {
    const specimen = data.specimens[key];

    if (
      specimen.available &&
      isAFPLabFieldConfiguredRequired(
        `inherited.specimens.${key}.specimenId`,
        requirements,
      ) &&
      !specimen.specimenId.trim()
    ) {
      return `${label}: Enter a Specimen ID before preparing the payload.`;
    }
  }

  return null;
}
