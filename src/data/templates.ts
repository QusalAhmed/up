import type {
  CertificateFields,
  CertificateTemplateMeta,
  OfficeSettings,
  TemplateId,
} from '../types/certificate';
import { todayBengaliDate } from '../utils/bengali';

export const DEFAULT_OFFICE_SETTINGS: OfficeSettings = {
  govtHeader: 'গণপ্রজাতন্ত্রী বাংলাদেশ সরকার',
  unionName: '৫নং বাউসা ইউনিয়ন পরিষদ',
  postOffice: 'বাউসা-৬২৮০',
  upazila: 'বাঘা',
  district: 'রাজশাহী',
  country: 'বাংলাদেশ',
  signatoryName: 'মোঃ আব্দুর রহমান',
  signatoryTitle: 'প্যানেল চেয়ারম্যান',
  signatorySubtitle: 'প্যানেল চেয়ারম্যান-১',
  verifyBaseUrl: 'https://prottoyon.com/verify',
  nextCertificateNo: '৩৩৫৪',
  nextSearchCode: '২৩৩৮৫',
  signatureDataUrl: undefined,
  sealDataUrl: undefined,
  showDigitalSignature: false,
  showDigitalSeal: false,
};

export const CERTIFICATE_TEMPLATES: CertificateTemplateMeta[] = [
  {
    id: 'warish',
    title: 'ওয়ারিশ/উত্তরাধিকার সনদ',
    shortTitle: 'ওয়ারিশ সনদ',
    description: 'মৃত ব্যক্তির উত্তরাধিকারী/ওয়ারিশগণের তালিকা ও সম্পর্ক সম্বলিত সনদ।',
    style: 'classic-table',
    numberLabel: 'সনদ নং',
    dateLabel: 'ইস্যুর তারিখ',
    usesSearchCode: false,
    hasRowsTable: true,
    tableHeading: 'উত্তরাধিকারী/ওয়ারিশগণের তালিকা',
  },
  {
    id: 'same-person',
    title: 'প্রত্যয়ন পত্র (একই ব্যক্তির ভিন্ন নাম)',
    shortTitle: 'ভিন্ন নাম প্রত্যয়ন',
    description: 'একই ব্যক্তি একাধিক নামে পরিচিত মর্মে ইউনিয়ন পরিষদের প্রত্যয়ন পত্র।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'citizenship',
    title: 'নাগরিকত্ব সনদ',
    shortTitle: 'নাগরিকত্ব সনদ',
    description: 'ইউনিয়নের স্থায়ী বাসিন্দা ও জন্মসূত্রে বাংলাদেশের নাগরিকত্বের সনদ।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'character',
    title: 'চারিত্রিক সনদ',
    shortTitle: 'চারিত্রিক সনদ',
    description: 'আবেদনকারীর স্বভাব-চরিত্র ও সামাজিক অবস্থান সম্পর্কিত সনদপত্র।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'death',
    title: 'মৃত্যু সনদ',
    shortTitle: 'মৃত্যু সনদ',
    description: 'মৃত ব্যক্তির মৃত্যুর তারিখ ও পরিচয় নিশ্চিতকরণ সনদপত্র।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'unmarried',
    title: 'অবিবাহিত সনদ',
    shortTitle: 'অবিবাহিত সনদ',
    description: 'আবেদনকারী অবিবাহিত মর্মে ইউনিয়ন পরিষদের প্রত্যয়ন/সনদপত্র।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'income',
    title: 'বার্ষিক আয় সনদ',
    shortTitle: 'বার্ষিক আয় সনদ',
    description: 'পেশা ও আনুমানিক মাসিক/বার্ষিক আয় সংক্রান্ত সনদপত্র।',
    style: 'purple-dotted',
    numberLabel: 'অনুসন্ধান কোড নং',
    dateLabel: 'তারিখ',
    usesSearchCode: true,
    hasRowsTable: false,
  },
  {
    id: 'family',
    title: 'পারিবারিক সনদ',
    shortTitle: 'পারিবারিক সনদ',
    description: 'পরিবার প্রধান ও পরিবারের সকল সদস্যদের তালিকা সম্বলিত সনদ।',
    style: 'classic-table',
    numberLabel: 'সনদ নং',
    dateLabel: 'ইস্যুর তারিখ',
    usesSearchCode: false,
    hasRowsTable: true,
    tableHeading: 'পরিবারের সদস্যগণের তালিকা',
  },
];

export function getTemplateMeta(id: TemplateId): CertificateTemplateMeta {
  return CERTIFICATE_TEMPLATES.find((t) => t.id === id) ?? CERTIFICATE_TEMPLATES[0];
}

export function createEmptyFields(
  templateId: TemplateId,
  settings: OfficeSettings
): CertificateFields {
  const meta = getTemplateMeta(templateId);
  return {
    certificateNo: meta.usesSearchCode ? settings.nextSearchCode : settings.nextCertificateNo,
    issueDate: todayBengaliDate(),
    unionNameOverride: '',
    postOfficeOverride: '',
    upazilaOverride: '',
    districtOverride: '',
    signatoryNameOverride: '',
    signatoryTitleOverride: '',
    signatorySubtitleOverride: '',
    applicantName: '',
    relationPrefix: 'পিতা/স্বামীঃ',
    fatherOrHusbandName: '',
    motherName: '----',
    village: '',
    wardNo: '',
    nidOrBirthNo: '',
    dob: '',
    deathDate: '',
    deathCause: '',
    occupation: '',
    monthlyIncome: '',
    annualIncome: '',
    customNote: '',
    rows: meta.hasRowsTable
      ? [
          {
            id: crypto.randomUUID(),
            name: '',
            dob: '',
            age: '',
            relation: '',
          },
        ]
      : [],
  };
}

/**
 * Sample presets inspired directly by the PDFs in /sample so users can test/preview immediately.
 */
export function createSampleFields(templateId: TemplateId): CertificateFields {
  const base: CertificateFields = {
    certificateNo: '৩৩৫৩',
    issueDate: '০২-১২-২০২৬',
    unionNameOverride: '',
    postOfficeOverride: '',
    upazilaOverride: '',
    districtOverride: '',
    signatoryNameOverride: '',
    signatoryTitleOverride: '',
    signatorySubtitleOverride: '',
    applicantName: '',
    relationPrefix: 'পিতা/স্বামীঃ',
    fatherOrHusbandName: '',
    motherName: '----',
    village: '',
    wardNo: '',
    nidOrBirthNo: '',
    dob: '',
    deathDate: '',
    deathCause: '',
    occupation: '',
    monthlyIncome: '',
    annualIncome: '',
    customNote: '',
    rows: [],
  };

  switch (templateId) {
    case 'warish':
      return {
        ...base,
        certificateNo: '৩৩৫৩',
        issueDate: '০২-১২-২০২৬',
        applicantName: 'কেদার প্রামানিক',
        fatherOrHusbandName: 'মৃত আলী প্রামানিক',
        motherName: '----',
        village: 'চকবাউসা',
        wardNo: '০৬',
        rows: [
          { id: 'r1', name: 'হালেমা বেওয়া', dob: '', age: '', relation: 'স্ত্রী' },
          { id: 'r2', name: 'মঙ্গল প্রামানিক', dob: '', age: '০', relation: 'সহদর ভাই' },
        ],
      };
    case 'same-person':
      return {
        ...base,
        certificateNo: '২৩৩৮৪',
        issueDate: '০৮-১২-২০২৬',
        applicantName: 'মোঃ সুকটা প্রামানিক ওরফে মোহাঃ আতাহার আলী',
        fatherOrHusbandName: 'মৃত রহমান প্রামানিক',
        motherName: '-',
        village: 'বাউসা ফতেপুর',
        wardNo: '৫নং',
      };
    case 'citizenship':
      return {
        ...base,
        certificateNo: '২৩৩৮৫',
        issueDate: todayBengaliDate(),
        applicantName: 'মোঃ রফিকুল ইসলাম',
        fatherOrHusbandName: 'মোঃ আব্দুল করিম',
        motherName: 'মোছাঃ ফাতেমা বেগম',
        dob: '১৫-০৫-১৯৯৪',
        nidOrBirthNo: '১৯৯৪৮১১০৫১২০০০১২৩',
        village: 'বাউসা মাঝপাড়া',
        wardNo: '০৫',
      };
    case 'character':
      return {
        ...base,
        certificateNo: '২৩৩৮৬',
        issueDate: todayBengaliDate(),
        applicantName: 'মোঃ সোহেল রানা',
        fatherOrHusbandName: 'মোঃ মজিবর রহমান',
        motherName: 'মোছাঃ রোকেয়া বেগম',
        nidOrBirthNo: '৭৮০৪৫২১৯৮৩',
        village: 'চকবাউসা',
        wardNo: '০৬',
      };
    case 'death':
      return {
        ...base,
        certificateNo: '২৩৩৮৭',
        issueDate: todayBengaliDate(),
        applicantName: 'মৃত আশরাফ আলী',
        fatherOrHusbandName: 'মৃত কেফাত আলী',
        motherName: 'মৃত আমেনা বেওয়া',
        deathDate: '১০-০৮-২০২৬',
        deathCause: 'বার্ধক্যজনিত কারণে স্বাভাবিক মৃত্যু',
        nidOrBirthNo: '৮১১০৫৪৭৮৯৬৩২১',
        village: 'বাউসা মাঝপাড়া',
        wardNo: '০৫',
      };
    case 'unmarried':
      return {
        ...base,
        certificateNo: '২৩৩৮৮',
        issueDate: todayBengaliDate(),
        applicantName: 'মোছাঃ তাসনিম আক্তার',
        fatherOrHusbandName: 'মোঃ নজরুল ইসলাম',
        motherName: 'মোছাঃ সখিনা বেগম',
        dob: '২০-০৩-২০০২',
        nidOrBirthNo: '২০০২৮১১০৫১৪০০০৪৫৬',
        village: 'বাউসা ফতেপুর',
        wardNo: '০৪',
      };
    case 'income':
      return {
        ...base,
        certificateNo: '২৩৩৮৯',
        issueDate: todayBengaliDate(),
        applicantName: 'মোঃ জামাল উদ্দিন',
        fatherOrHusbandName: 'মোঃ হাসেম আলী',
        motherName: 'মোছাঃ ময়না বেগম',
        occupation: 'কৃষি ও ক্ষুদ্র ব্যবসা',
        monthlyIncome: '১৫,০০০',
        annualIncome: '১,৮০,০০০',
        nidOrBirthNo: '৫৫০১২৩৪৯৮৭',
        village: 'বাউসা বাজার',
        wardNo: '০৩',
      };
    case 'family':
      return {
        ...base,
        certificateNo: '৩৩৫৪',
        issueDate: todayBengaliDate(),
        applicantName: 'মোঃ আব্দুস সালাম',
        fatherOrHusbandName: 'মৃত তফিজ উদ্দিন',
        motherName: 'মোছাঃ হালিমা খাতুন',
        village: 'বাউসা',
        wardNo: '০২',
        rows: [
          { id: 'f1', name: 'মোঃ আব্দুস সালাম', dob: '০১-০১-১৯৭৫', age: '৫১', relation: 'নিজ (পরিবার প্রধান)' },
          { id: 'f2', name: 'মোছাঃ নাজমা বেগম', dob: '১২-০৬-১৯৮২', age: '৪৪', relation: 'স্ত্রী' },
          { id: 'f3', name: 'মোঃ তানভীর আহমেদ', dob: '০৫-০৯-২০০৫', age: '২১', relation: 'পুত্র' },
        ],
      };
  }
}
