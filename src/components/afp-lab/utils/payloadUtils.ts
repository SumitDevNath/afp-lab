import { SPECIMENS } from "../constants/afpLabConstants";
import { validateAFPLabForm } from "./validation";
import type { AFPLabValidationOptions } from "./validation";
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
  | { ok: true; payload: AFPLabPayload }
  | { ok: false; errors: AFPLabFormErrors; formError: string | null };
export function prepareAFPLabPayload({
  formData,
  inheritedData,
  fieldRequirements,
  readOnly = false,
}: AFPLabPayloadOptions): AFPLabPayloadResult {
  if (readOnly)
    return {
      ok: false,
      errors: {},
      formError: "The laboratory form is in read-only mode.",
    };
  const validation = validateAFPLabForm({
    formData,
    inheritedData,
    ...(fieldRequirements !== undefined ? { fieldRequirements } : {}),
  });
  if (!validation.isValid)
    return {
      ok: false,
      errors: validation.errors,
      formError: validation.formError,
    };
  const specimens: AFPLabPayload["specimens"] = {};
  for (const { key } of SPECIMENS) {
    const inherited = inheritedData.specimens[key];
    if (!inherited.available) continue;
    const specimen = formData.specimens[key];
    specimens[key] = {
      specimenId: inherited.specimenId,
      dateReceived: specimen.dateReceived,
      cold: specimen.cold,
      moist: specimen.moist,
      sufficientQuantity: specimen.sufficientQuantity,
      leakage: specimen.leakage,
      result: specimen.result.trim(),
    };
  }
  const { receivedBy } = formData;
  return {
    ok: true,
    payload: {
      caseId: inheritedData.caseIdentification.caseId,
      specimens,
      receivedBy: {
        name: receivedBy.name.trim(),
        designation: receivedBy.designation.trim(),
        signature: receivedBy.signature.trim(),
        date: receivedBy.date,
      },
    },
  };
}
