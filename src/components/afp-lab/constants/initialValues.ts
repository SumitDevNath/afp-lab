import type {
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabSpecimen,
  AFPLabSpecimens,
  SpecimenReceivingPersonnel,
} from "../types/afpLab.types";

export function createInitialAFPLabSpecimen(): AFPLabSpecimen {
  return {
    dateReceived: "",
    cold: null,
    moist: null,
    sufficientQuantity: null,
    leakage: null,
    result: "",
  };
}

export function createInitialAFPLabSpecimens(): AFPLabSpecimens {
  return {
    specimen1: createInitialAFPLabSpecimen(),
    specimen2: createInitialAFPLabSpecimen(),
  };
}

export function createInitialReceivingPersonnel(): SpecimenReceivingPersonnel {
  return {
    name: "",
    designation: "",
    signature: "",
    date: "",
  };
}

export function createInitialAFPLabFormData(): AFPLabFormData {
  return {
    specimens: createInitialAFPLabSpecimens(),

    receivedBy: createInitialReceivingPersonnel(),
  };
}

export function createInitialAFPLabFormErrors(): AFPLabFormErrors {
  return {};
}
