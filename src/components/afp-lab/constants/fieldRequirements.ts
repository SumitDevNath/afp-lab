import type { AFPLabFieldPath, AFPLabFieldRequirements } from "../types/afpLab.types";

/** One source of truth for submit-time required indicators and validation. */
export const AFP_LAB_FIELD_REQUIREMENTS = {
  "inherited.specimens.specimen1.specimenId": { required: false },
  "inherited.specimens.specimen1.dateCollected": { required: true },
  "inherited.specimens.specimen1.dateSentToNPML": { required: true },
  "inherited.specimens.specimen2.specimenId": { required: false },
  "inherited.specimens.specimen2.dateCollected": { required: true },
  "inherited.specimens.specimen2.dateSentToNPML": { required: true },
  "inherited.deliveredBy.name": { required: true },
  "inherited.deliveredBy.designation": { required: true },
  "inherited.deliveredBy.signatureReference": { required: false },
  "inherited.deliveredBy.date": { required: true },
  "specimens.specimen1.dateReceived": { required: true },
  "specimens.specimen1.cold": { required: true },
  "specimens.specimen1.moist": { required: true },
  "specimens.specimen1.sufficientQuantity": { required: true },
  "specimens.specimen1.leakage": { required: true },
  "specimens.specimen1.result": { required: false },
  "specimens.specimen2.dateReceived": { required: true },
  "specimens.specimen2.cold": { required: true },
  "specimens.specimen2.moist": { required: true },
  "specimens.specimen2.sufficientQuantity": { required: true },
  "specimens.specimen2.leakage": { required: true },
  "specimens.specimen2.result": { required: false },
  "receivedBy.name": { required: true },
  "receivedBy.designation": { required: true },
  "receivedBy.signature": { required: false },
  "receivedBy.date": { required: true },
} as const satisfies AFPLabFieldRequirements;

export function isAFPLabFieldConfiguredRequired(
  fieldPath: AFPLabFieldPath,
  requirements: AFPLabFieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
): boolean {
  return requirements[fieldPath]?.required ?? AFP_LAB_FIELD_REQUIREMENTS[fieldPath]?.required ?? false;
}
