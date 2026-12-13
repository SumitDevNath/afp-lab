import type {
  AFPLabFormData,
  AFPLabInheritedData,
  SpecimenKey,
} from "../types/afpLab.types";

import type {
  AFPLabReportResponse,
  AFPLabApiSpecimen,
} from "../api/afpLabApi.types";

const keys: readonly SpecimenKey[] = ["specimen1", "specimen2"];

const blank = (value: string | null): string => value ?? "";

export function hostReportConflict(
  source: AFPLabInheritedData,
  report: AFPLabReportResponse,
): string | null {
  if (source.caseIdentification.caseId !== report.caseId) {
    return "Saved report belongs to another NDSS case.";
  }

  for (const key of keys) {
    const host = source.specimens[key];
    const saved = report.specimens[key];

    if (host.available !== saved.available) {
      return "Saved specimen availability differs from host data.";
    }

    if (!host.available) continue;

    if (
      blank(host.specimenId) !== blank(saved.specimenId) ||
      blank(host.dateCollected) !== blank(saved.dateCollected) ||
      blank(host.dateSentToNPML) !== blank(saved.dateSentToNPML)
    ) {
      return "Saved specimen collection data differs from host data.";
    }
  }

  const a = source.deliveredBy;
  const b = report.deliveredBy;

  if (
    blank(a?.name ?? null) !== b.name ||
    blank(a?.designation ?? null) !== b.designation ||
    blank(a?.signatureReference ?? null) !== blank(b.signatureReference) ||
    blank(a?.date ?? null) !== b.date
  ) {
    return "Saved delivering-personnel data differs from host data.";
  }

  return null;
}

export function reportToInheritedData(
  original: AFPLabInheritedData,
  report: AFPLabReportResponse,
): AFPLabInheritedData {
  const fromSpecimen = (entry: AFPLabApiSpecimen) =>
    entry.available
      ? {
          available: true as const,
          specimenId: entry.specimenId ?? "",
          dateCollected: entry.dateCollected,
          dateSentToNPML: entry.dateSentToNPML,
        }
      : {
          available: false as const,
          specimenId: null,
          dateCollected: null,
          dateSentToNPML: null,
        };

  return {
    caseIdentification: {
      ...original.caseIdentification,
      caseId: report.caseId,
    },

    specimens: {
      specimen1: fromSpecimen(report.specimens.specimen1),
      specimen2: fromSpecimen(report.specimens.specimen2),
    },

    deliveredBy: {
      ...report.deliveredBy,
    },
  };
}

export function reportToFormData(report: AFPLabReportResponse): AFPLabFormData {
  const fromSpecimen = (entry: AFPLabApiSpecimen) => ({
    dateReceived: blank(entry.dateReceived),
    cold: entry.cold,
    moist: entry.moist,
    sufficientQuantity: entry.sufficientQuantity,
    leakage: entry.leakage,
    result: blank(entry.result),
  });

  return {
    specimens: {
      specimen1: fromSpecimen(report.specimens.specimen1),
      specimen2: fromSpecimen(report.specimens.specimen2),
    },

    receivedBy: {
      name: report.receivedBy.name,
      designation: report.receivedBy.designation,
      signature: blank(report.receivedBy.signature),
      date: report.receivedBy.date,
    },
  };
}
