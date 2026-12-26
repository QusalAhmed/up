export type TemplateCategoryId =
  | 'protaon'
  | 'sonod'
  | 'birth-death'
  | 'voter'
  | 'contract-court'
  | 'others';

export type TemplateId =
  // 1. প্রত্যয়ন পত্র (13)
  | 'protaon-year'
  | 'protaon-month'
  | 'protaon-second-bibaho'
  | 'protaon-bhumihin'
  | 'same-person'
  | 'protaon-basinda'
  | 'protaon-muktijodha'
  | 'protaon-bhata'
  | 'protaon-pension'
  | 'protaon-voter-name'
  | 'protaon-voter-change'
  | 'protaon-birth'
  | 'protaon-other'
  // 2. সনদ (8)
  | 'citizenship'
  | 'citizenship-en'
  | 'warish'
  | 'trade-licence'
  | 'trade-licence-en'
  | 'character'
  | 'unmarried'
  | 'guardians-permit'
  // 3. জন্ম ও মৃত্যু (5)
  | 'birth-correction'
  | 'birth-protilipi'
  | 'birth-info-correction'
  | 'death'
  | 'death-en'
  // 4. ভোটার (5)
  | 'voter-migration'
  | 'voter-lost'
  | 'voter-info-correction'
  | 'voter-print-mistake'
  | 'new-voter'
  // 5. চুক্তি ও আদালত (5)
  | 'contract-shop-rent'
  | 'contract-aposhnama'
  | 'contract-land'
  | 'village-court-notice'
  | 'village-court-judgment'
  // 6. অন্যান্য (7)
  | 'office-forwarding'
  | 'thana-gd'
  | 'bank-chalan'
  | 'noc-form'
  | 'ngo-application'
  | 'passport-reissue'
  | 'family';

export type TemplateVisualStyle =
  | 'classic-table'
  | 'purple-dotted'
  | 'trade-licence'
  | 'official-application';

export type PrintColorMode = 'color' | 'bw';

export type ExtraFieldKey =
  | 'dob'
  | 'deathDate'
  | 'deathCause'
  | 'occupation'
  | 'monthlyIncome'
  | 'annualIncome'
  | 'purpose'
  | 'freedomFighterNo'
  | 'allowanceType'
  | 'pensionDepartment'
  | 'guardianRelation'
  | 'recipient'
  | 'subject'
  | 'wrongInfo'
  | 'correctInfo'
  | 'nidOrBirthNo'
  | 'secondPartyName'
  | 'secondPartyGuardian'
  | 'secondPartyAddress'
  | 'contractAmount'
  | 'contractDuration'
  | 'caseNo'
  | 'hearingDate'
  | 'bankName'
  | 'chalanNo'
  | 'depositAmount'
  | 'passportNo'
  | 'bodyText';

export interface ExtraFieldSpec {
  key: ExtraFieldKey;
  label: string;
  placeholder?: string;
  required?: boolean;
  numeric?: boolean;
  multiline?: boolean;
}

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
  // English bilingual settings
  unionNameEn: string;
  postOfficeEn: string;
  upazilaEn: string;
  districtEn: string;
  signatoryNameEn: string;
  signatoryTitleEn: string;
  // System & assets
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

export interface TradeLicenceDetails {
  organizationName: string;
  businessNature: string;
  businessType: string;
  area: string;
  holdingNo: string;
  roadNo: string;
  postCode: string;
  division: string;
  tin: string;
  bin: string;
  mobile: string;
  email: string;
  financialYear: string;
  startDate: string;
  photoDataUrl?: string;
  fees: {
    newFee: string;
    renewal: string;
    arrears: string;
    surcharge: string;
    correctionFee: string;
    signboard: string;
    professionTax: string;
    vat: string;
  };
}

export interface ApplicantBlock {
  name: string;
  guardian: string;
  mother: string;
  village: string;
  union: string;
  upazila: string;
  district: string;
}

export interface CertificateFields {
  certificateNo: string;
  issueDate: string;
  language: 'bn' | 'en';
  documentMode: 'certificate' | 'application';

  // Office overrides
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
  purpose: string;
  freedomFighterNo: string;
  allowanceType: string;
  pensionDepartment: string;
  guardianRelation: string;
  recipient: string;
  subject: string;
  wrongInfo: string;
  correctInfo: string;
  secondPartyName: string;
  secondPartyGuardian: string;
  secondPartyAddress: string;
  contractAmount: string;
  contractDuration: string;
  caseNo: string;
  hearingDate: string;
  bankName: string;
  chalanNo: string;
  depositAmount: string;
  passportNo: string;
  bodyText: string;
  customNote: string;

  // Applicant block (for Warish Application form)
  applicantDetails: ApplicantBlock;

  // Trade licence structured block
  trade: TradeLicenceDetails;

  // Dynamic table rows (Warish & Family)
  rows: TablePersonRow[];
}

export interface CertificateTemplateMeta {
  id: TemplateId;
  category: TemplateCategoryId;
  title: string;
  shortTitle: string;
  englishTitle?: string;
  description: string;
  style: TemplateVisualStyle;
  numberLabel: string;
  dateLabel: string;
  usesSearchCode: boolean;
  hasRowsTable: boolean;
  hasTradeFields?: boolean;
  supportsEnglish?: boolean;
  supportsApplicationMode?: boolean;
  defaultLanguage?: 'bn' | 'en';
  tableHeading?: string;
  extraFields: ExtraFieldSpec[];
  defaultRecipient?: string;
  defaultSubject?: string;
  defaultBody?: string;
}

export interface TemplateCategoryMeta {
  id: TemplateCategoryId;
  title: string;
  subtitle: string;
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
