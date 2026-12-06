import { SPECIMENS } from "../constants/afpLabConstants";

import {
  AFP_LAB_FIELD_REQUIREMENTS,
  isAFPLabFieldConfiguredRequired,
} from "../constants/fieldRequirements";

import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
  AFPLabInheritedData,
  SpecimenKey,
} from "../types/afpLab.types";

export function isSpecimenApplicable(
  specimenKey: SpecimenKey,
  inheritedData: AFPLabInheritedData,
): boolean {
  return inheritedData.specimens[specimenKey].available;
}

export function isHandoverApplicable(
  inheritedData: AFPLabInheritedData,
): boolean {
  return SPECIMENS.some(({ key }) => isSpecimenApplicable(key, inheritedData));
}

export function isAFPLabFieldApplicable(
  fieldPath: AFPLabFieldPath,
  inheritedData: AFPLabInheritedData,
): boolean {
  if (fieldPath.startsWith("specimens.specimen1.")) {
    return isSpecimenApplicable("specimen1", inheritedData);
  }

  if (fieldPath.startsWith("specimens.specimen2.")) {
    return isSpecimenApplicable("specimen2", inheritedData);
  }

  return isHandoverApplicable(inheritedData);
}

export function isAFPLabFieldRequired(
  fieldPath: AFPLabFieldPath,
  inheritedData: AFPLabInheritedData,
  fieldRequirements: AFPLabFieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
): boolean {
  return (
    isAFPLabFieldApplicable(fieldPath, inheritedData) &&
    isAFPLabFieldConfiguredRequired(fieldPath, fieldRequirements)
  );
}
