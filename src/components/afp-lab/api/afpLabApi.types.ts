import type { YesNo } from "../types/afpLab.types";

export interface AFPLabApiAvailableSpecimen {
  available: true;
  specimenId: string | null;
  dateCollected: string | null;
  dateSentToNPML: string | null;
  dateReceived: string | null;
  cold: YesNo;
  moist: YesNo;
  sufficientQuantity: YesNo;
  leakage: YesNo;
  result: string | null;
}

export interface AFPLabApiUnavailableSpecimen {
  available: false;
  specimenId: null;
  dateCollected: null;
  dateSentToNPML: null;
  dateReceived: null;
  cold: null;
  moist: null;
  sufficientQuantity: null;
  leakage: null;
  result: null;
}

export type AFPLabApiSpecimen =
  | AFPLabApiAvailableSpecimen
  | AFPLabApiUnavailableSpecimen;

export interface AFPLabApiSpecimens {
  specimen1: AFPLabApiSpecimen;
  specimen2: AFPLabApiSpecimen;
}

export interface AFPLabApiDeliveringPersonnel {
  name: string;
  designation: string;
  signatureReference: string | null;
  date: string;
}

export interface AFPLabApiReceivingPersonnel {
  name: string;
  designation: string;
  signature: string | null;
  date: string;
}

export interface AFPLabCreateRequest {
  caseId: string;
  specimens: AFPLabApiSpecimens;
  deliveredBy: AFPLabApiDeliveringPersonnel;
  receivedBy: AFPLabApiReceivingPersonnel;
}

export interface AFPLabReportResponse extends AFPLabCreateRequest {
  id: number;
  createdAt: string;
  updatedAt: string;
}

export interface AFPLabReportPage {
  items: AFPLabReportResponse[];
  total: number;
  limit: number;
  offset: number;
}

export interface AFPLabApiValidationError {
  errors: Record<string, string>;
  formError?: string;
}
