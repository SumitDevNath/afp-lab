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
} from "../types/afpLab.types";

// ============================================================
// Context Value
// ============================================================

export interface AFPLabFormContextValue {
  // Inherited NDSS information
  inheritedData: AFPLabInheritedData;

  // Editable laboratory state
  formData: AFPLabFormData;

  // Validation errors
  errors: AFPLabFormErrors;

  // Form configuration
  readOnly: boolean;
  fieldRequirements: AFPLabFieldRequirements;

  // Specimen updates
  updateSpecimenField: <K extends SpecimenField>(
    specimenKey: SpecimenKey,
    field: K,
    value: AFPLabSpecimen[K],
  ) => void;

  // Receiving personnel updates
  updateReceivingPersonnelField: <K extends ReceivingPersonnelField>(
    field: K,
    value: SpecimenReceivingPersonnel[K],
  ) => void;

  // Error management
  setErrors: (errors: AFPLabFormErrors) => void;

  clearFieldError: (fieldPath: AFPLabFieldPath) => void;

  clearErrors: () => void;

  // Form management
  resetForm: () => void;
}

// ============================================================
// Context Declaration
// ============================================================

export const AFPLabFormContext = createContext<
  AFPLabFormContextValue | undefined
>(undefined);
