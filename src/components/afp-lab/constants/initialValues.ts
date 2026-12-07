import type {
  AFPLabFormData,
  AFPLabFormErrors,
  AFPLabInheritedData,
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
  return { name: "", designation: "", signature: "", date: "" };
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
// Empty standalone state, not a mock record. The host can supply its own data.
export function createInitialAFPLabInheritedData(): AFPLabInheritedData {
  return {
    caseIdentification: {
      caseId: "",
      patientName: null,
      fatherName: null,
      dateOfBirth: null,
      sex: null,
      district: null,
      upazilaMunicipalityCityCorporation: null,
    },
    specimens: {
      specimen1: {
        available: true,
        specimenId: "",
        dateCollected: null,
        dateSentToNPML: null,
      },
      specimen2: {
        available: true,
        specimenId: "",
        dateCollected: null,
        dateSentToNPML: null,
      },
    },
    deliveredBy: {
      name: null,
      designation: null,
      signatureReference: null,
      date: null,
    },
  };
}
