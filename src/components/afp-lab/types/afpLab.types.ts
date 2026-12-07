export type YesNo = "yes" | "no" | null;
export type SpecimenKey = "specimen1" | "specimen2";
export type SpecimenNumber = 1 | 2;
export interface AFPCaseIdentification {
  readonly caseId: string;
  readonly patientName: string | null;
  readonly fatherName: string | null;
  readonly dateOfBirth: string | null;
  readonly sex: string | null;
  readonly district: string | null;
  readonly upazilaMunicipalityCityCorporation: string | null;
}
export interface AvailableAFPSpecimen {
  readonly available: true;
  readonly specimenId: string;
  readonly dateCollected: string | null;
  readonly dateSentToNPML: string | null;
}
export interface UnavailableAFPSpecimen {
  readonly available: false;
  readonly specimenId: null;
  readonly dateCollected: null;
  readonly dateSentToNPML: null;
}
export type AFPInheritedSpecimen = AvailableAFPSpecimen | UnavailableAFPSpecimen;
export type AFPInheritedSpecimens = Readonly<Record<SpecimenKey, AFPInheritedSpecimen>>;
export interface SpecimenDeliveringPersonnel {
  readonly name: string | null;
  readonly designation: string | null;
  readonly signatureReference: string | null;
  readonly date: string | null;
}
export interface AFPLabInheritedData {
  readonly caseIdentification: AFPCaseIdentification;
  readonly specimens: AFPInheritedSpecimens;
  readonly deliveredBy: SpecimenDeliveringPersonnel | null;
}
export interface AFPLabSpecimen {
  dateReceived: string;
  cold: YesNo;
  moist: YesNo;
  sufficientQuantity: YesNo;
  leakage: YesNo;
  result: string;
}
export type AFPLabSpecimens = Record<SpecimenKey, AFPLabSpecimen>;
export interface SpecimenReceivingPersonnel { name: string; designation: string; signature: string; date: string; }
export interface AFPLabFormData { specimens: AFPLabSpecimens; receivedBy: SpecimenReceivingPersonnel; }
export type SpecimenField = keyof AFPLabSpecimen;
export type SpecimenConditionField = "cold" | "moist" | "sufficientQuantity" | "leakage";
export type ReceivingPersonnelField = keyof SpecimenReceivingPersonnel;
export type SpecimenFieldPath = `specimens.${SpecimenKey}.${SpecimenField}`;
export type ReceivingPersonnelFieldPath = `receivedBy.${ReceivingPersonnelField}`;
export type InheritedSpecimenFieldPath =
  `inherited.specimens.${SpecimenKey}.${"specimenId" | "dateCollected" | "dateSentToNPML"}`;
export type InheritedDeliveringFieldPath =
  `inherited.deliveredBy.${keyof SpecimenDeliveringPersonnel}`;
export type AFPLabFieldPath =
  SpecimenFieldPath | ReceivingPersonnelFieldPath | InheritedSpecimenFieldPath | InheritedDeliveringFieldPath;
export type AFPLabFormErrors = Partial<Record<AFPLabFieldPath, string>>;
export interface AFPLabFieldRequirement { required: boolean; }
export type AFPLabFieldRequirements = Readonly<Partial<Record<AFPLabFieldPath, Readonly<AFPLabFieldRequirement>>>>;
