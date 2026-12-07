import {
  SPECIMENS,
  SPECIMEN_CONDITION_FIELDS,
} from "../constants/afpLabConstants";
import { AFP_LAB_FIELD_REQUIREMENTS } from "../constants/fieldRequirements";
import { isValidDate, isFutureDate, isDateBefore } from "./dateUtils";
import {
  isSpecimenApplicable,
  isHandoverApplicable,
  isAFPLabFieldRequired,
} from "./fieldApplicability";
import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabInheritedData,
  SpecimenFieldPath,
} from "../types/afpLab.types";
export interface AFPLabValidationOptions {
  formData: AFPLabFormData;
  inheritedData: AFPLabInheritedData;
  fieldRequirements?: AFPLabFieldRequirements;
}
export interface AFPLabValidationResult {
  isValid: boolean;
  errors: AFPLabFormErrors;
  formError: string | null;
}
export function validateAFPLabForm({
  formData,
  inheritedData,
  fieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
}: AFPLabValidationOptions): AFPLabValidationResult {
  const errors: AFPLabFormErrors = {};
  const isRequired = (path: AFPLabFieldPath) =>
    isAFPLabFieldRequired(path, inheritedData, fieldRequirements);
  function validateTextField(
    path: AFPLabFieldPath,
    value: string,
    message: string,
  ): void {
    if (isRequired(path) && value.trim() === "") errors[path] = message;
  }
  function validateDateField(
    path: AFPLabFieldPath,
    value: string,
    message: string,
  ): boolean {
    if (value === "") {
      if (isRequired(path)) errors[path] = message;
      return false;
    }
    if (!isValidDate(value)) {
      errors[path] = "Enter a valid date in DD-MM-YYYY format.";
      return false;
    }
    if (isFutureDate(value)) {
      errors[path] = "Future dates are not allowed.";
      return false;
    }
    return true;
  }
  for (const { key } of SPECIMENS) {
    if (!isSpecimenApplicable(key, inheritedData)) continue;
    const specimen = formData.specimens[key];
    const inherited = inheritedData.specimens[key];
    const path: SpecimenFieldPath = `specimens.${key}.dateReceived`;
    if (
      validateDateField(
        path,
        specimen.dateReceived,
        "Date received is required.",
      )
    ) {
      if (
        inherited.dateCollected &&
        isValidDate(inherited.dateCollected) &&
        isDateBefore(specimen.dateReceived, inherited.dateCollected)
      )
        errors[path] = "Date received cannot be before the date collected.";
      else if (
        inherited.dateSentToNPML &&
        isValidDate(inherited.dateSentToNPML) &&
        isDateBefore(specimen.dateReceived, inherited.dateSentToNPML)
      )
        errors[path] = "Date received cannot be before the date sent to NPML.";
    }
    for (const { key: field } of SPECIMEN_CONDITION_FIELDS) {
      const fieldPath: SpecimenFieldPath = `specimens.${key}.${field}`;
      const value = specimen[field];
      if (value === null) {
        if (isRequired(fieldPath))
          errors[fieldPath] = "Please select Yes or No.";
      } else if (value !== "yes" && value !== "no")
        errors[fieldPath] = "Invalid selection. Please select Yes or No.";
    }
    validateTextField(
      `specimens.${key}.result`,
      specimen.result,
      "Result is required.",
    );
  }
  const handoverApplicable = isHandoverApplicable(inheritedData);
  if (handoverApplicable) {
    const { receivedBy } = formData;
    validateTextField(
      "receivedBy.name",
      receivedBy.name,
      "Receiving person's name is required.",
    );
    validateTextField(
      "receivedBy.designation",
      receivedBy.designation,
      "Designation is required.",
    );
    validateTextField(
      "receivedBy.signature",
      receivedBy.signature,
      "Signature is required.",
    );
    validateDateField("receivedBy.date", receivedBy.date, "Date is required.");
  }
  const formError = handoverApplicable
    ? null
    : "At least one specimen record must be available before preparing a laboratory report.";
  return {
    isValid: Object.keys(errors).length === 0 && formError === null,
    errors,
    formError,
  };
}
