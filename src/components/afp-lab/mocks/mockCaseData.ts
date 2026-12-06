import type { AFPLabInheritedData } from "../types/afpLab.types";

// ============================================================
// Mock Scenario 1: Both Specimens Available
// ============================================================
//
// Fictional development data only.
export const MOCK_AFP_LAB_CASE_DATA: AFPLabInheritedData = {
  caseIdentification: {
    caseId: "DEMO-AFP-2026-001",
    patientName: "Demo Patient",
    fatherName: "Demo Parent",
    dateOfBirth: "15-06-2020",
    sex: "Male",
    district: "Dhaka",
    upazilaMunicipalityCityCorporation: "Demo Area",
  },

  specimens: {
    specimen1: {
      available: true,
      specimenId: "DEMO-AFP-001-S1",
      dateCollected: "01-12-2026",
      dateSentToNPML: "03-12-2026",
    },

    specimen2: {
      available: true,
      specimenId: "DEMO-AFP-001-S2",
      dateCollected: "02-12-2026",
      dateSentToNPML: "03-12-2026",
    },
  },

  deliveredBy: {
    name: "Demo Specimen Officer",
    designation: "Specimen Management Officer",
    signatureReference: null,
    date: "03-12-2026",
  },
};

// ============================================================
// Mock Scenario 2: Only One Specimen Available
// ============================================================

export const MOCK_AFP_LAB_SINGLE_SPECIMEN_DATA: AFPLabInheritedData = {
  caseIdentification: {
    caseId: "DEMO-AFP-2026-002",
    patientName: "Demo Patient Two",
    fatherName: "Demo Parent Two",
    dateOfBirth: "20-08-2021",
    sex: "Female",
    district: "Dhaka",
    upazilaMunicipalityCityCorporation: "Demo Area",
  },

  specimens: {
    specimen1: {
      available: true,
      specimenId: "DEMO-AFP-002-S1",
      dateCollected: "02-12-2026",
      dateSentToNPML: "03-12-2026",
    },

    specimen2: {
      available: false,
      specimenId: null,
      dateCollected: null,
      dateSentToNPML: null,
    },
  },

  deliveredBy: {
    name: "Demo Specimen Officer",
    designation: "Specimen Management Officer",
    signatureReference: null,
    date: "03-12-2026",
  },
};
