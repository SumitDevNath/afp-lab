import { useCallback, useMemo, useState } from "react";

import type { ReactNode } from "react";

import { AFPLabFormContext } from "./AFPLabFormContext";

import type { AFPLabFormContextValue } from "./AFPLabFormContext";

import {
  createInitialAFPLabFormData,
  createInitialAFPLabFormErrors,
} from "../constants/initialValues";

import { AFP_LAB_FIELD_REQUIREMENTS } from "../constants/fieldRequirements";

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
// Provider Props
// ============================================================

export interface AFPLabFormProviderProps {
  children: ReactNode;

  inheritedData: AFPLabInheritedData;

  initialFormData?: AFPLabFormData;

  readOnly?: boolean;

  fieldRequirements?: AFPLabFieldRequirements;
}

// ============================================================
// Internal Form State
// ============================================================

interface AFPLabState {
  formData: AFPLabFormData;
  errors: AFPLabFormErrors;
}

// ============================================================
// Internal Helpers
// ============================================================

function cloneFormData(formData: AFPLabFormData): AFPLabFormData {
  return {
    specimens: {
      specimen1: {
        ...formData.specimens.specimen1,
      },

      specimen2: {
        ...formData.specimens.specimen2,
      },
    },

    receivedBy: {
      ...formData.receivedBy,
    },
  };
}

function removeFieldError(
  errors: AFPLabFormErrors,
  fieldPath: AFPLabFieldPath,
): AFPLabFormErrors {
  if (errors[fieldPath] === undefined) {
    return errors;
  }

  const updatedErrors = {
    ...errors,
  };

  delete updatedErrors[fieldPath];

  return updatedErrors;
}

// ============================================================
// AFP Laboratory Form Provider
// ============================================================

export function AFPLabFormProvider({
  children,
  inheritedData,
  initialFormData,
  readOnly = false,
  fieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
}: AFPLabFormProviderProps) {
  // ----------------------------------------------------------
  // Initial Form Snapshot
  // ----------------------------------------------------------

  const [initialSnapshot] = useState<AFPLabFormData>(() =>
    cloneFormData(initialFormData ?? createInitialAFPLabFormData()),
  );

  // ----------------------------------------------------------
  // Centralized State
  // ----------------------------------------------------------

  const [state, setState] = useState<AFPLabState>(() => ({
    formData: cloneFormData(initialSnapshot),

    errors: createInitialAFPLabFormErrors(),
  }));

  // ----------------------------------------------------------
  // Update Specimen Field
  // ----------------------------------------------------------

  const updateSpecimenField = useCallback(
    <K extends SpecimenField>(
      specimenKey: SpecimenKey,
      field: K,
      value: AFPLabSpecimen[K],
    ): void => {
      if (readOnly) {
        return;
      }

      if (!inheritedData.specimens[specimenKey].available) {
        return;
      }

      const fieldPath: AFPLabFieldPath = `specimens.${specimenKey}.${field}`;

      setState((previousState) => {
        const currentSpecimen = previousState.formData.specimens[specimenKey];

        if (currentSpecimen[field] === value) {
          return previousState;
        }

        return {
          formData: {
            ...previousState.formData,

            specimens: {
              ...previousState.formData.specimens,

              [specimenKey]: {
                ...currentSpecimen,

                [field]: value,
              },
            },
          },

          errors: removeFieldError(previousState.errors, fieldPath),
        };
      });
    },

    [inheritedData.specimens, readOnly],
  );

  // ----------------------------------------------------------
  // Update Receiving Personnel Field
  // ----------------------------------------------------------

  const updateReceivingPersonnelField = useCallback(
    <K extends ReceivingPersonnelField>(
      field: K,
      value: SpecimenReceivingPersonnel[K],
    ): void => {
      if (readOnly) {
        return;
      }

      const fieldPath: AFPLabFieldPath = `receivedBy.${field}`;

      setState((previousState) => {
        const currentPersonnel = previousState.formData.receivedBy;

        if (currentPersonnel[field] === value) {
          return previousState;
        }

        return {
          formData: {
            ...previousState.formData,

            receivedBy: {
              ...currentPersonnel,

              [field]: value,
            },
          },

          errors: removeFieldError(previousState.errors, fieldPath),
        };
      });
    },

    [readOnly],
  );

  // ----------------------------------------------------------
  // Set Validation Errors
  // ----------------------------------------------------------

  const setErrors = useCallback(
    (errors: AFPLabFormErrors): void => {
      if (readOnly) {
        return;
      }

      setState((previousState) => ({
        ...previousState,

        errors: {
          ...errors,
        },
      }));
    },

    [readOnly],
  );

  // ----------------------------------------------------------
  // Clear Individual Field Error
  // ----------------------------------------------------------

  const clearFieldError = useCallback(
    (fieldPath: AFPLabFieldPath): void => {
      if (readOnly) {
        return;
      }

      setState((previousState) => {
        const updatedErrors = removeFieldError(previousState.errors, fieldPath);

        if (updatedErrors === previousState.errors) {
          return previousState;
        }

        return {
          ...previousState,

          errors: updatedErrors,
        };
      });
    },

    [readOnly],
  );

  // ----------------------------------------------------------
  // Clear All Validation Errors
  // ----------------------------------------------------------

  const clearErrors = useCallback((): void => {
    if (readOnly) {
      return;
    }

    setState((previousState) => {
      if (Object.keys(previousState.errors).length === 0) {
        return previousState;
      }

      return {
        ...previousState,

        errors: createInitialAFPLabFormErrors(),
      };
    });
  }, [readOnly]);

  // ----------------------------------------------------------
  // Reset Laboratory Form
  // ----------------------------------------------------------

  const resetForm = useCallback((): void => {
    if (readOnly) {
      return;
    }

    setState({
      formData: cloneFormData(initialSnapshot),

      errors: createInitialAFPLabFormErrors(),
    });
  }, [initialSnapshot, readOnly]);

  // ----------------------------------------------------------
  // Memoized Context Value
  // ----------------------------------------------------------

  const contextValue = useMemo<AFPLabFormContextValue>(
    () => ({
      inheritedData,

      formData: state.formData,

      errors: state.errors,

      readOnly,

      fieldRequirements,

      updateSpecimenField,

      updateReceivingPersonnelField,

      setErrors,

      clearFieldError,

      clearErrors,

      resetForm,
    }),

    [
      inheritedData,
      state.formData,
      state.errors,
      readOnly,
      fieldRequirements,
      updateSpecimenField,
      updateReceivingPersonnelField,
      setErrors,
      clearFieldError,
      clearErrors,
      resetForm,
    ],
  );

  // ----------------------------------------------------------
  // Context Provider
  // ----------------------------------------------------------

  return (
    <AFPLabFormContext.Provider value={contextValue}>
      {children}
    </AFPLabFormContext.Provider>
  );
}
