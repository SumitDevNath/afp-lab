import type {
  AFPLabFormData,
  AFPLabInheritedData,
  SpecimenKey,
} from "../types/afpLab.types";

import type {
  AFPLabApiSpecimen,
  AFPLabCreateRequest,
} from "../api/afpLabApi.types";

const optional = (value: string | null | undefined): string | null =>
  value?.trim() || null;

export function buildAFPLabApiPayload(
  formData: AFPLabFormData,
  inheritedData: AFPLabInheritedData,
): AFPLabCreateRequest {
  if (
    !inheritedData.specimens.specimen1.available &&
    !inheritedData.specimens.specimen2.available
  ) {
    throw new Error(
      "At least one specimen record must be available before preparing a laboratory report.",
    );
  }

  const specimen = (key: SpecimenKey): AFPLabApiSpecimen => {
    const inherited = inheritedData.specimens[key];

    if (!inherited.available) {
      return {
        available: false,
        specimenId: null,
        dateCollected: null,
        dateSentToNPML: null,
        dateReceived: null,
        cold: null,
        moist: null,
        sufficientQuantity: null,
        leakage: null,
        result: null,
      };
    }

    const entry = formData.specimens[key];

    return {
      available: true,
      specimenId: optional(inherited.specimenId),
      dateCollected: optional(inherited.dateCollected),
      dateSentToNPML: optional(inherited.dateSentToNPML),
      dateReceived: optional(entry.dateReceived),
      cold: entry.cold,
      moist: entry.moist,
      sufficientQuantity: entry.sufficientQuantity,
      leakage: entry.leakage,
      result: optional(entry.result),
    };
  };

  const delivering = inheritedData.deliveredBy;

  return {
    caseId: inheritedData.caseIdentification.caseId.trim(),

    specimens: {
      specimen1: specimen("specimen1"),
      specimen2: specimen("specimen2"),
    },

    deliveredBy: {
      name: delivering?.name?.trim() ?? "",
      designation: delivering?.designation?.trim() ?? "",
      signatureReference: optional(delivering?.signatureReference),
      date: delivering?.date ?? "",
    },

    receivedBy: {
      name: formData.receivedBy.name.trim(),
      designation: formData.receivedBy.designation.trim(),
      signature: optional(formData.receivedBy.signature),
      date: formData.receivedBy.date,
    },
  };
}
