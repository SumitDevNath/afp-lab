import { useCallback, useMemo, useState } from "react";
import type { ReactNode } from "react";

import type { AFPLabReportResponse } from "../api/afpLabApi.types";

import {
  hostReportConflict,
  reportToFormData,
  reportToInheritedData,
} from "../utils/apiResponseAdapter";

import { AFPLabFormContext } from "./AFPLabFormContext";

import type {
  AFPLabFormContextValue,
  InheritedSpecimenField,
  InheritedDeliveringField,
} from "./AFPLabFormContext";

import {
  createInitialAFPLabFormData,
  createInitialAFPLabFormErrors,
  createInitialAFPLabInheritedData,
  createInitialAFPLabSpecimen,
} from "../constants/initialValues";

import { AFP_LAB_FIELD_REQUIREMENTS } from "../constants/fieldRequirements";

import {
  isSpecimenApplicable,
  isHandoverApplicable,
} from "../utils/fieldApplicability";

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

export interface AFPLabFormProviderProps {
  children: ReactNode;
  inheritedData?: AFPLabInheritedData;
  initialFormData?: AFPLabFormData;
  readOnly?: boolean;
  fieldRequirements?: AFPLabFieldRequirements;

  /** Enable inherited laboratory editing only when approved. */
  allowInheritedEditing?: boolean;
}

interface AFPLabState {
  formData: AFPLabFormData;
  errors: AFPLabFormErrors;
  inheritedOverride: AFPLabInheritedData | null;
}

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

  const next = { ...errors };
  delete next[fieldPath];

  return next;
}

export function AFPLabFormProvider({
  children,
  inheritedData: suppliedInheritedData,
  initialFormData,
  readOnly = false,
  fieldRequirements = AFP_LAB_FIELD_REQUIREMENTS,
  allowInheritedEditing = suppliedInheritedData === undefined,
}: AFPLabFormProviderProps) {
  const [standaloneInitialData] = useState(createInitialAFPLabInheritedData);

  const sourceInheritedData = suppliedInheritedData ?? standaloneInitialData;

  const [initialSnapshot] = useState<AFPLabFormData>(() =>
    cloneFormData(initialFormData ?? createInitialAFPLabFormData()),
  );

  const [state, setState] = useState<AFPLabState>(() => ({
    formData: cloneFormData(initialSnapshot),
    errors: createInitialAFPLabFormErrors(),
    inheritedOverride: null,
  }));

  const isStandalone = suppliedInheritedData === undefined;

  const inheritedData = allowInheritedEditing
    ? (state.inheritedOverride ?? sourceInheritedData)
    : sourceInheritedData;

  const canEditInherited = allowInheritedEditing && !readOnly;

  const handoverApplicable = isHandoverApplicable(inheritedData);

  const updateSpecimenAvailability = useCallback(
    (key: SpecimenKey, available: boolean): void => {
      if (!canEditInherited) return;

      setState((previous) => {
        const current = previous.inheritedOverride ?? sourceInheritedData;
        if (current.specimens[key].available === available) return previous;

        const otherKey: SpecimenKey =
          key === "specimen1" ? "specimen2" : "specimen1";
        const other = current.specimens[otherKey];
        const nextSpecimen = available
          ? {
              available: true as const,
              specimenId: other.available ? other.specimenId : "",
              dateCollected: null,
              dateSentToNPML: null,
            }
          : {
              available: false as const,
              specimenId: null,
              dateCollected: null,
              dateSentToNPML: null,
            };

        const errors = { ...previous.errors };
        for (const field of Object.keys(errors) as AFPLabFieldPath[]) {
          if (
            field.startsWith(`specimens.${key}.`) ||
            field.startsWith(`inherited.specimens.${key}.`)
          ) {
            delete errors[field];
          }
        }

        return {
          ...previous,
          errors,
          inheritedOverride: {
            ...current,
            specimens: { ...current.specimens, [key]: nextSpecimen },
          },
          formData: {
            ...previous.formData,
            specimens: {
              ...previous.formData.specimens,
              [key]: createInitialAFPLabSpecimen(),
            },
          },
        };
      });
    },
    [canEditInherited, sourceInheritedData],
  );

  const updateInheritedSpecimenField = useCallback(
    (key: SpecimenKey, field: InheritedSpecimenField, value: string): void => {
      if (!canEditInherited) return;

      setState((previous) => {
        const current = previous.inheritedOverride ?? sourceInheritedData;

        const specimen = current.specimens[key];

        if (!specimen.available || specimen[field] === value) {
          return previous;
        }

        const inheritedOverride: AFPLabInheritedData = {
          ...current,
          specimens: {
            ...current.specimens,
            [key]: {
              ...specimen,
              [field]: value,
            },
          },
        };

        let errors = removeFieldError(
          previous.errors,
          `inherited.specimens.${key}.${field}`,
        );

        if (field !== "specimenId") {
          errors = removeFieldError(errors, `specimens.${key}.dateReceived`);

          if (field === "dateCollected") {
            errors = removeFieldError(
              errors,
              `inherited.specimens.${key}.dateSentToNPML`,
            );
          }
        }

        return {
          ...previous,
          inheritedOverride,
          errors,
        };
      });
    },
    [canEditInherited, sourceInheritedData],
  );

  const updateInheritedDeliveringField = useCallback(
    (field: InheritedDeliveringField, value: string): void => {
      if (!canEditInherited) return;

      setState((previous) => {
        const current = previous.inheritedOverride ?? sourceInheritedData;

        if (!isHandoverApplicable(current)) {
          return previous;
        }

        const delivering = current.deliveredBy ?? {
          name: null,
          designation: null,
          signatureReference: null,
          date: null,
        };

        if (delivering[field] === value) {
          return previous;
        }

        return {
          ...previous,
          inheritedOverride: {
            ...current,
            deliveredBy: {
              ...delivering,
              [field]: value,
            },
          },
          errors: removeFieldError(
            previous.errors,
            `inherited.deliveredBy.${field}`,
          ),
        };
      });
    },
    [canEditInherited, sourceInheritedData],
  );

  const updateSpecimenField = useCallback(
    <K extends SpecimenField>(
      key: SpecimenKey,
      field: K,
      value: AFPLabSpecimen[K],
    ): void => {
      if (readOnly || !isSpecimenApplicable(key, inheritedData)) {
        return;
      }

      const path: AFPLabFieldPath = `specimens.${key}.${field}`;

      setState((previous) => {
        const specimen = previous.formData.specimens[key];

        if (specimen[field] === value) {
          return previous;
        }

        return {
          ...previous,
          formData: {
            ...previous.formData,
            specimens: {
              ...previous.formData.specimens,
              [key]: {
                ...specimen,
                [field]: value,
              },
            },
          },
          errors: removeFieldError(previous.errors, path),
        };
      });
    },
    [inheritedData, readOnly],
  );

  const updateReceivingPersonnelField = useCallback(
    <K extends ReceivingPersonnelField>(
      field: K,
      value: SpecimenReceivingPersonnel[K],
    ): void => {
      if (readOnly || !handoverApplicable) return;

      const path: AFPLabFieldPath = `receivedBy.${field}`;

      setState((previous) => {
        if (previous.formData.receivedBy[field] === value) {
          return previous;
        }

        return {
          ...previous,
          formData: {
            ...previous.formData,
            receivedBy: {
              ...previous.formData.receivedBy,
              [field]: value,
            },
          },
          errors: removeFieldError(previous.errors, path),
        };
      });
    },
    [readOnly, handoverApplicable],
  );

  const setErrors = useCallback(
    (errors: AFPLabFormErrors): void => {
      if (!readOnly) {
        setState((previous) => ({
          ...previous,
          errors: { ...errors },
        }));
      }
    },
    [readOnly],
  );

  const clearFieldError = useCallback(
    (path: AFPLabFieldPath): void => {
      if (readOnly) return;

      setState((previous) => {
        const errors = removeFieldError(previous.errors, path);

        return errors === previous.errors
          ? previous
          : {
              ...previous,
              errors,
            };
      });
    },
    [readOnly],
  );

  const clearErrors = useCallback((): void => {
    if (readOnly) return;

    setState((previous) =>
      Object.keys(previous.errors).length === 0
        ? previous
        : {
            ...previous,
            errors: createInitialAFPLabFormErrors(),
          },
    );
  }, [readOnly]);

  const resetForm = useCallback((): void => {
    if (readOnly) return;

    setState({
      formData: cloneFormData(initialSnapshot),
      errors: createInitialAFPLabFormErrors(),
      inheritedOverride: null,
    });
  }, [initialSnapshot, readOnly]);

  /**
   * The case ID is only editable for standalone
   * local development without host-supplied inherited data.
   */
  const setStandaloneCaseId = useCallback(
    (caseId: string): void => {
      if (!isStandalone || !canEditInherited) {
        return;
      }

      setState((previous) => {
        const current = previous.inheritedOverride ?? sourceInheritedData;

        if (current.caseIdentification.caseId === caseId) {
          return previous;
        }

        return {
          ...previous,
          inheritedOverride: {
            ...current,
            caseIdentification: {
              ...current.caseIdentification,
              caseId,
            },
          },
        };
      });
    },
    [isStandalone, canEditInherited, sourceInheritedData],
  );

  /**
   * Explicit report hydration.
   * Does not mutate the supplied inheritedData prop.
   * May be used in read-only mode for retrieval.
   */
  const loadSavedReport = useCallback(
    (report: AFPLabReportResponse): string | null => {
      if (!isStandalone) {
        const conflict = hostReportConflict(sourceInheritedData, report);

        if (conflict) {
          return conflict;
        }
      } else if (!allowInheritedEditing) {
        return "Standalone report loading requires inherited-data editing to be enabled.";
      }

      setState({
        formData: reportToFormData(report),
        inheritedOverride: isStandalone
          ? reportToInheritedData(sourceInheritedData, report)
          : null,
        errors: createInitialAFPLabFormErrors(),
      });

      return null;
    },
    [isStandalone, allowInheritedEditing, sourceInheritedData],
  );

  const contextValue = useMemo<AFPLabFormContextValue>(
    () => ({
      inheritedData,
      formData: state.formData,
      errors: state.errors,
      readOnly,
      fieldRequirements,

      isStandalone,
      setStandaloneCaseId,
      loadSavedReport,

      canEditInherited,
      updateInheritedSpecimenField,
      updateSpecimenAvailability,
      updateInheritedDeliveringField,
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
      canEditInherited,
      updateInheritedSpecimenField,
      updateSpecimenAvailability,
      updateInheritedDeliveringField,
      updateSpecimenField,
      updateReceivingPersonnelField,
      setErrors,
      clearFieldError,
      clearErrors,
      resetForm,
      isStandalone,
      setStandaloneCaseId,
      loadSavedReport,
    ],
  );

  return (
    <AFPLabFormContext.Provider value={contextValue}>
      {children}
    </AFPLabFormContext.Provider>
  );
}
