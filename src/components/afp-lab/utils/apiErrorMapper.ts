import type { AFPLabFieldPath, AFPLabFormErrors } from "../types/afpLab.types";

import type { AFPLabApiValidationError } from "../api/afpLabApi.types";

const specimenFields = [
  "dateReceived",
  "cold",
  "moist",
  "sufficientQuantity",
  "leakage",
  "result",
] as const;

const inheritedFields = [
  "specimenId",
  "dateCollected",
  "dateSentToNPML",
] as const;

const deliveringFields = [
  "name",
  "designation",
  "signatureReference",
  "date",
] as const;

const receivingFields = ["name", "designation", "signature", "date"] as const;

const allowed: ReadonlySet<string> = new Set<string>([
  ...(["specimen1", "specimen2"] as const).flatMap((key) => [
    ...specimenFields.map((field) => `specimens.${key}.${field}`),
    ...inheritedFields.map((field) => `inherited.specimens.${key}.${field}`),
  ]),
  ...deliveringFields.map((field) => `inherited.deliveredBy.${field}`),
  ...receivingFields.map((field) => `receivedBy.${field}`),
]);

function isFieldPath(value: string): value is AFPLabFieldPath {
  return allowed.has(value);
}

export function mapAFPLabApiErrors(data: AFPLabApiValidationError): {
  errors: AFPLabFormErrors;
  formError: string | null;
} {
  const errors: AFPLabFormErrors = {};
  const otherMessages: string[] = [];

  for (const [path, message] of Object.entries(data.errors)) {
    if (isFieldPath(path)) {
      errors[path] = message;
    } else if (path === "caseId") {
      otherMessages.push(message);
    } else {
      otherMessages.push(
        "The server reported an additional validation error. Please check the form.",
      );
    }
  }

  if (data.formError) {
    otherMessages.unshift(data.formError);
  }

  return {
    errors,
    formError: [...new Set(otherMessages)].join(" ") || null,
  };
}
