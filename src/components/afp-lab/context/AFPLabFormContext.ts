import { createContext } from "react";
import type {
  AFPLabFieldPath,
  AFPLabFieldRequirements,
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabInheritedData,
  AFPLabSpecimen,
  ReceivingPersonnelField,
  SpecimenKey,
  SpecimenField,
  SpecimenReceivingPersonnel,
  SpecimenDeliveringPersonnel,
} from "../types/afpLab.types";

export type InheritedSpecimenField =
  | "specimenId"
  | "dateCollected"
  | "dateSentToNPML";
export type InheritedDeliveringField = keyof SpecimenDeliveringPersonnel;

export interface AFPLabFormContextValue {
  inheritedData: AFPLabInheritedData;
  formData: AFPLabFormData;
  errors: AFPLabFormErrors;
  readOnly: boolean;
  fieldRequirements: AFPLabFieldRequirements;
  canEditInherited: boolean;
  updateInheritedSpecimenField: (
    key: SpecimenKey,
    field: InheritedSpecimenField,
    value: string,
  ) => void;
  updateInheritedDeliveringField: (
    field: InheritedDeliveringField,
    value: string,
  ) => void;
  updateSpecimenField: <K extends SpecimenField>(
    key: SpecimenKey,
    field: K,
    value: AFPLabSpecimen[K],
  ) => void;
  updateReceivingPersonnelField: <K extends ReceivingPersonnelField>(
    field: K,
    value: SpecimenReceivingPersonnel[K],
  ) => void;
  setErrors: (errors: AFPLabFormErrors) => void;
  clearFieldError: (fieldPath: AFPLabFieldPath) => void;
  clearErrors: () => void;
  resetForm: () => void;
}

export const AFPLabFormContext = createContext<
  AFPLabFormContextValue | undefined
>(undefined);
