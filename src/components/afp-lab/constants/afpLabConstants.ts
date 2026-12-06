import type {
  ReceivingPersonnelField,
  SpecimenConditionField,
  SpecimenField,
  SpecimenKey,
  SpecimenNumber,
  YesNo,
} from "../types/afpLab.types";

export const AFP_LAB_TITLE = "AFP Laboratory Module";

export const AFP_LAB_SUBTITLE = "National Disease Surveillance System (NDSS)";

export const DATE_FORMAT = "DD-MM-YYYY";

export const DATE_PLACEHOLDER = "DD-MM-YYYY";

export interface SpecimenDefinition {
  readonly key: SpecimenKey;
  readonly number: SpecimenNumber;
  readonly label: string;
}

export const SPECIMENS = [
  {
    key: "specimen1",
    number: 1,
    label: "Specimen #1",
  },
  {
    key: "specimen2",
    number: 2,
    label: "Specimen #2",
  },
] as const satisfies readonly SpecimenDefinition[];

interface YesNoOption {
  readonly label: string;
  readonly value: Exclude<YesNo, null>;
}

export const YES_NO_OPTIONS = [
  {
    label: "Yes",
    value: "yes",
  },
  {
    label: "No",
    value: "no",
  },
] as const satisfies readonly YesNoOption[];

interface SpecimenConditionDefinition {
  readonly key: SpecimenConditionField;
  readonly label: string;
}

export const SPECIMEN_CONDITION_FIELDS = [
  {
    key: "cold",
    label: "Cold?",
  },
  {
    key: "moist",
    label: "Moist?",
  },
  {
    key: "sufficientQuantity",
    label: "Sufficient Quantity?",
  },
  {
    key: "leakage",
    label: "Leakage?",
  },
] as const satisfies readonly SpecimenConditionDefinition[];

export const SPECIMEN_FIELD_LABELS = {
  dateReceived: "Date Received at NPML",
  cold: "Cold?",
  moist: "Moist?",
  sufficientQuantity: "Sufficient Quantity?",
  leakage: "Leakage?",
  result: "Result",
} as const satisfies Record<SpecimenField, string>;

export const RECEIVING_PERSONNEL_FIELD_LABELS = {
  name: "Name",
  designation: "Designation",
  signature: "Signature",
  date: "Date",
} as const satisfies Record<ReceivingPersonnelField, string>;

export const AFP_LAB_SECTION_TITLES = {
  caseIdentification: "Case Identification",

  stoolSpecimen: "Stool Specimen Collection",

  laboratoryUse: "For Laboratory Use Only",

  specimenCondition: "Condition of Specimens",

  specimenHandover: "Specimen Handover Information",
} as const;

export const SPECIMEN_UNAVAILABLE_MESSAGE =
  "No specimen information available.";

export const INHERITED_INFORMATION_UNAVAILABLE = "Not available";

export const DEVELOPMENT_DISCLAIMER =
  "Frontend development environment. Do not enter real patient information.";

export const PROVISIONAL_SIGNATURE_HELPER_TEXT =
  "Provisional signature entry for frontend development only. This is not a verified digital signature.";
