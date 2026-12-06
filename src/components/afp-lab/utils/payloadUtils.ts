import { SPECIMENS } from "../constants/afpLabConstants";

import { validateAFPLabForm } from "./validation";

import type { AFPLabValidationOptions } from "./validation";

import { isSpecimenApplicable } from "./fieldApplicability";

import type {
  AFPLabFormErrors,
  AFPLabSpecimen,
  SpecimenKey,
  SpecimenReceivingPersonnel,
} from "../types/afpLab.types";

export interface AFPLabSpecimenPayload extends AFPLabSpecimen {
  specimenId: string;
}

export interface AFPLabPayload {
  caseId: string;
  specimens: Partial<Record<SpecimenKey, AFPLabSpecimenPayload>>;
  receivedBy: SpecimenReceivingPersonnel;
}

export interface AFPLabPayloadOptions extends AFPLabValidationOptions {
  readOnly?: boolean;
}

export type AFPLabPayloadResult =
  | {
      ok: true;
      payload: AFPLabPayload;
    }
  | {
      ok: false;
      errors: AFPLabFormErrors;
      formError: string | null;
    };

function normalizeSpecimen(
  specimen: AFPLabSpecimen,
  specimenId: string,
): AFPLabSpecimenPayload {
  return {
    specimenId,
    dateReceived: specimen.dateReceived,
    cold: specimen.cold,
    moist: specimen.moist,
    sufficientQuantity: specimen.sufficientQuantity,
    leakage: specimen.leakage,
    result: specimen.result.trim(),
  };
}

function normalizeReceivingPersonnel(
  receivedBy: SpecimenReceivingPersonnel,
): SpecimenReceivingPersonnel {
  return {
    name: receivedBy.name.trim(),
    designation: receivedBy.designation.trim(),
    signature: receivedBy.signature.trim(),
    date: receivedBy.date,
  };
}

export function prepareAFPLabPayload({
  formData,
  inheritedData,
  fieldRequirements,
  readOnly = false,
}: AFPLabPayloadOptions): AFPLabPayloadResult {
  if (readOnly) {
    return {
      ok: false,
      errors: {},
      formError: "The laboratory form is in read-only mode.",
    };
  }

  const validationResult = validateAFPLabForm({
    formData,
    inheritedData,

    ...(fieldRequirements !== undefined ? { fieldRequirements } : {}),
  });

  if (!validationResult.isValid) {
    return {
      ok: false,
      errors: validationResult.errors,
      formError: validationResult.formError,
    };
  }

  const specimens: AFPLabPayload["specimens"] = {};

  for (const { key } of SPECIMENS) {
    if (!isSpecimenApplicable(key, inheritedData)) {
      continue;
    }

    const inheritedSpecimen = inheritedData.specimens[key];

    if (!inheritedSpecimen.available) {
      continue;
    }

    specimens[key] = normalizeSpecimen(
      formData.specimens[key],
      inheritedSpecimen.specimenId,
    );
  }

  const payload: AFPLabPayload = {
    caseId: inheritedData.caseIdentification.caseId,
    specimens,
    receivedBy: normalizeReceivingPersonnel(formData.receivedBy),
  };

  return {
    ok: true,
    payload,
  };
}
