// ============================================================
// Context and Provider
// ============================================================

export { AFPLabFormProvider } from "./context/AFPLabFormProvider";

export type { AFPLabFormProviderProps } from "./context/AFPLabFormProvider";

export type { AFPLabFormContextValue } from "./context/AFPLabFormContext";

// ============================================================
// Hooks
// ============================================================

export { useAFPLabForm } from "./hooks/useAFPLabForm";

// ============================================================
// Reusable Components
// ============================================================

export { default as SectionCard } from "./components/SectionCard";

export { default as ReadOnlyField } from "./components/ReadOnlyField";

export { default as SpecimenHeader } from "./components/SpecimenHeader";

export { default as FormActions } from "./components/FormActions";

export { default as JsonPreview } from "./components/JsonPreview";

export { default as ValidationSummary } from "./components/ValidationSummary";

// ============================================================
// Reusable Fields
// ============================================================

export { default as DateField } from "./fields/DateField";

export { default as YesNoField } from "./fields/YesNoField";

export { default as TextInputField } from "./fields/TextInputField";

// ============================================================
// Laboratory Sections
// ============================================================

export { default as CaseIdentificationSection } from "./sections/CaseIdentificationSection";

export { default as StoolSpecimenSection } from "./sections/StoolSpecimenSection";

export { default as SpecimenConditionSection } from "./sections/SpecimenConditionSection";

export { default as SpecimenHandoverSection } from "./sections/SpecimenHandoverSection";

// ============================================================
// Constants and Initial Values
// ============================================================

export * from "./constants/afpLabConstants";

export * from "./constants/initialValues";

export * from "./constants/fieldRequirements";

// ============================================================
// Utilities
// ============================================================

export * from "./utils/dateUtils";

export * from "./utils/fieldApplicability";

export * from "./utils/validation";

export * from "./utils/scrollToError";

export * from "./utils/payloadUtils";

// ============================================================
// Types
// ============================================================

export type * from "./types/afpLab.types";
