import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
} from "../types/afpLab.types";

export const AFP_LAB_FIELD_REQUIREMENTS = {
  // Specimen #1
  "specimens.specimen1.dateReceived": {
    required: true,
  },

  "specimens.specimen1.cold": {
    required: true,
  },

  "specimens.specimen1.moist": {
    required: true,
  },

  "specimens.specimen1.sufficientQuantity": {
    required: true,
  },

  "specimens.specimen1.leakage": {
    required: true,
  },

  "specimens.specimen1.result": {
    required: false,
  },

  // Specimen #2
  "specimens.specimen2.dateReceived": {
    required: true,
  },

  "specimens.specimen2.cold": {
    required: true,
  },

  "specimens.specimen2.moist": {
    required: true,
  },

  "specimens.specimen2.sufficientQuantity": {
    required: true,
  },

  "specimens.specimen2.leakage": {
    required: true,
  },

  "specimens.specimen2.result": {
    required: false,
  },

  // Receiving Personnel
  "receivedBy.name": {
    required: true,
  },

  "receivedBy.designation": {
    required: true,
  },

  "receivedBy.signature": {
    required: false,
  },

  "receivedBy.date": {
    required: true,
  },
} as const satisfies AFPLabFieldRequirements;

export function isAFPLabFieldConfiguredRequired(
  fieldPath: AFPLabFieldPath,
  requirements: AFPLabFieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
): boolean {
  return requirements[fieldPath].required;
}
