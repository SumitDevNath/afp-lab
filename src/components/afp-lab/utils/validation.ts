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

  function isRequired(fieldPath: AFPLabFieldPath): boolean {
    return isAFPLabFieldRequired(fieldPath, inheritedData, fieldRequirements);
  }

  function validateTextField(
    fieldPath: AFPLabFieldPath,
    value: string,
    requiredMessage: string,
  ): void {
    if (isRequired(fieldPath) && value.trim() === "") {
      errors[fieldPath] = requiredMessage;
    }
  }

  function validateDateField(
    fieldPath: AFPLabFieldPath,
    value: string,
    requiredMessage: string,
  ): boolean {
    if (value === "") {
      if (isRequired(fieldPath)) {
        errors[fieldPath] = requiredMessage;
      }

      return false;
    }

    if (!isValidDate(value)) {
      errors[fieldPath] = "Enter a valid date in DD-MM-YYYY format.";

      return false;
    }

    if (isFutureDate(value)) {
      errors[fieldPath] = "Future dates are not allowed.";

      return false;
    }

    return true;
  }

  for (const { key } of SPECIMENS) {
    if (!isSpecimenApplicable(key, inheritedData)) {
      continue;
    }

    const inheritedSpecimen = inheritedData.specimens[key];

    const specimen = formData.specimens[key];

    const datePath: SpecimenFieldPath = `specimens.${key}.dateReceived`;

    const dateIsValid = validateDateField(
      datePath,
      specimen.dateReceived,
      "Date received is required.",
    );

    if (dateIsValid) {
      const dateCollected = inheritedSpecimen.dateCollected;

      const dateSentToNPML = inheritedSpecimen.dateSentToNPML;

      if (
        dateCollected &&
        isValidDate(dateCollected) &&
        isDateBefore(specimen.dateReceived, dateCollected)
      ) {
        errors[datePath] = "Date received cannot be before the date collected.";
      } else if (
        dateSentToNPML &&
        isValidDate(dateSentToNPML) &&
        isDateBefore(specimen.dateReceived, dateSentToNPML)
      ) {
        errors[datePath] =
          "Date received cannot be before the date sent to NPML.";
      }
    }

    for (const field of SPECIMEN_CONDITION_FIELDS) {
      const fieldPath: SpecimenFieldPath = `specimens.${key}.${field.key}`;

      const value = specimen[field.key];

      if (value === null) {
        if (isRequired(fieldPath)) {
          errors[fieldPath] = "Please select Yes or No.";
        }
      } else if (value !== "yes" && value !== "no") {
        errors[fieldPath] = "Invalid selection. Please select Yes or No.";
      }
    }

    const resultPath: SpecimenFieldPath = `specimens.${key}.result`;

    validateTextField(resultPath, specimen.result, "Result is required.");
  }

  const handoverApplicable = isHandoverApplicable(inheritedData);

  if (handoverApplicable) {
    const receivedBy = formData.receivedBy;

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
