import { SPECIMENS } from "../constants/afpLabConstants";
import { AFP_LAB_FIELD_REQUIREMENTS, isAFPLabFieldConfiguredRequired } from "../constants/fieldRequirements";
import type { AFPLabFieldPath, AFPLabFieldRequirements, AFPLabInheritedData, SpecimenKey } from "../types/afpLab.types";

export function isSpecimenApplicable(key: SpecimenKey, inheritedData: AFPLabInheritedData): boolean {
  return inheritedData.specimens[key].available;
}
export function isHandoverApplicable(inheritedData: AFPLabInheritedData): boolean {
  return SPECIMENS.some(({ key }) => isSpecimenApplicable(key, inheritedData));
}
export function isAFPLabFieldApplicable(path: AFPLabFieldPath, inheritedData: AFPLabInheritedData): boolean {
  if (path.startsWith("specimens.specimen1.") || path.startsWith("inherited.specimens.specimen1."))
    return isSpecimenApplicable("specimen1", inheritedData);
  if (path.startsWith("specimens.specimen2.") || path.startsWith("inherited.specimens.specimen2."))
    return isSpecimenApplicable("specimen2", inheritedData);
  return isHandoverApplicable(inheritedData);
}
export function isAFPLabFieldRequired(
  path: AFPLabFieldPath,
  inheritedData: AFPLabInheritedData,
  requirements: AFPLabFieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
): boolean {
  return isAFPLabFieldApplicable(path, inheritedData)
    && isAFPLabFieldConfiguredRequired(path, requirements);
}
