export type TemplateId =
  | 'warish'
  | 'same-person'
  | 'citizenship'
  | 'character'
  | 'death'
  | 'unmarried'
  | 'income'
  | 'family';

export type TemplateVisualStyle = 'classic-table' | 'purple-dotted';

export type PrintColorMode = 'color' | 'bw';

export interface OfficeSettings {
  govtHeader: string;
  unionName: string;
  postOffice: string;
  upazila: string;
  district: string;
  country: string;
  signatoryName: string;
  signatoryTitle: string;
  signatorySubtitle: string;
  verifyBaseUrl: string;
  nextCertificateNo: string;
  nextSearchCode: string;
  signatureDataUrl?: string;
  sealDataUrl?: string;
  showDigitalSignature: boolean;
  showDigitalSeal: boolean;
}

export interface TablePersonRow {
  id: string;
  name: string;
  dob: string;
  age: string;
  relation: string;
}

export interface CertificateFields {
  // Common identifiers & dates
  certificateNo: string;
  issueDate: string;

  // Office overrides (optional per-certificate overrides; blank = inherit OfficeSettings)
  unionNameOverride: string;
  postOfficeOverride: string;
  upazilaOverride: string;
  districtOverride: string;
  signatoryNameOverride: string;
  signatoryTitleOverride: string;
  signatorySubtitleOverride: string;

  // Subject / applicant fields
  applicantName: string;
  relationPrefix: 'পিতা/স্বামীঃ' | 'পিতাঃ' | 'স্বামীঃ';
  fatherOrHusbandName: string;
  motherName: string;
  village: string;
  wardNo: string;
  nidOrBirthNo: string;
  dob: string;

  // Specific fields
  deathDate: string;
  deathCause: string;
  occupation: string;
  monthlyIncome: string;
  annualIncome: string;
  customNote: string;

  // Dynamic table rows (for Warish & Family certificates)
  rows: TablePersonRow[];
}

export interface CertificateTemplateMeta {
  id: TemplateId;
  title: string;
  shortTitle: string;
  description: string;
  style: TemplateVisualStyle;
  numberLabel: string;
  dateLabel: string;
  usesSearchCode: boolean;
  hasRowsTable: boolean;
  tableHeading?: string;
}

export interface SavedCertificateRecord {
  id: string;
  templateId: TemplateId;
  createdAt: string;
  updatedAt: string;
  certificateNo: string;
  applicantName: string;
  issueDate: string;
  fields: CertificateFields;
}
