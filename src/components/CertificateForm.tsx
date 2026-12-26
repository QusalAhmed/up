import React, { useId, useMemo, useRef } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ChevronDown,
  FileText,
  Globe,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
  Upload,
} from 'lucide-react';
import { getTemplateMeta } from '../data/templates';
import type {
  CertificateFields,
  ExtraFieldKey,
  OfficeSettings,
  TablePersonRow,
  TemplateId,
} from '../types/certificate';
import { toAsciiDigits, toBengaliDigits, todayBengaliDate } from '../utils/bengali';

interface CertificateFormProps {
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  onChange: (next: CertificateFields) => void;
  onFillSample: () => void;
  onReset: () => void;
  onSave: () => void;
  onPrint: () => void;
}

const inputClass =
  'studio-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-teal-600 focus:outline-none transition';

const labelClass = 'block text-xs font-semibold text-slate-800 mb-1';

const RELATION_SUGGESTIONS = [
  'স্ত্রী',
  'স্বামী',
  'পুত্র',
  'কন্যা',
  'সহদর ভাই',
  'বোন',
  'মাতা',
  'পিতা',
  'নাতি',
  'নাতনি',
  'নিজ (পরিবার প্রধান)',
];

const WARD_SUGGESTIONS = ['০১', '০২', '০৩', '০৪', '০৫', '০৬', '০৭', '০৮', '০৯'];

const RELATION_OPTIONS: Array<{
  value: CertificateFields['relationPrefix'];
  label: string;
}> = [
  { value: 'পিতা/স্বামীঃ', label: 'পিতা/স্বামী' },
  { value: 'পিতাঃ', label: 'পিতা' },
  { value: 'স্বামীঃ', label: 'স্বামী' },
];

function sumTradeFees(fees: CertificateFields['trade']['fees']): number {
  const vals = Object.values(fees);
  return vals.reduce((acc, v) => {
    const num = Number.parseFloat(toAsciiDigits(v || '0').replace(/[^0-9.]/g, ''));
    return acc + (Number.isFinite(num) ? num : 0);
  }, 0);
}

export const CertificateForm: React.FC<CertificateFormProps> = ({
  templateId,
  fields,
  settings,
  onChange,
  onFillSample,
  onReset,
  onSave,
  onPrint,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const baseId = useId();
  const meta = getTemplateMeta(templateId);
  const isEn = meta.defaultLanguage === 'en' || fields.language === 'en';

  const readiness = useMemo(() => {
    const checks = [
      Boolean(fields.applicantName.trim()),
      Boolean(fields.fatherOrHusbandName.trim()),
      Boolean(fields.village.trim()),
      Boolean(fields.wardNo.trim()),
    ];
    if (meta.hasTradeFields) {
      checks.push(Boolean(fields.trade.organizationName.trim()));
    }
    meta.extraFields.forEach((ef) => {
      if (ef.required) {
        checks.push(Boolean(String(fields[ef.key] ?? '').trim()));
      }
    });
    const done = checks.filter(Boolean).length;
    return { done, total: checks.length, isComplete: done === checks.length };
  }, [fields, meta]);

  const updateField = <K extends keyof CertificateFields>(
    key: K,
    value: CertificateFields[K],
    convertDigits = false
  ) => {
    const finalVal =
      convertDigits && !isEn && typeof value === 'string'
        ? (toBengaliDigits(value) as CertificateFields[K])
        : value;
    onChange({ ...fields, [key]: finalVal });
  };

  const updateApplicantDetail = (key: keyof CertificateFields['applicantDetails'], val: string) => {
    onChange({
      ...fields,
      applicantDetails: { ...fields.applicantDetails, [key]: val },
    });
  };

  const updateTrade = <K extends keyof CertificateFields['trade']>(
    key: K,
    val: CertificateFields['trade'][K],
    convertDigits = false
  ) => {
    const finalVal =
      convertDigits && !isEn && typeof val === 'string'
        ? (toBengaliDigits(val) as CertificateFields['trade'][K])
        : val;
    onChange({
      ...fields,
      trade: { ...fields.trade, [key]: finalVal },
    });
  };

  const updateTradeFee = (
    feeKey: keyof CertificateFields['trade']['fees'],
    val: string
  ) => {
    onChange({
      ...fields,
      trade: {
        ...fields.trade,
        fees: {
          ...fields.trade.fees,
          [feeKey]: isEn ? val : toBengaliDigits(val),
        },
      },
    });
  };

  const handleTradePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateTrade('photoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  const addRow = () => {
    const nextRow: TablePersonRow = {
      id: crypto.randomUUID(),
      name: '',
      dob: '',
      age: '',
      relation: '',
    };
    onChange({ ...fields, rows: [...fields.rows, nextRow] });
  };

  const updateRow = (
    id: string,
    key: keyof Omit<TablePersonRow, 'id'>,
    rawValue: string,
    convertDigits = false
  ) => {
    const value = convertDigits && !isEn ? toBengaliDigits(rawValue) : rawValue;
    onChange({
      ...fields,
      rows: fields.rows.map((r) => (r.id === id ? { ...r, [key]: value } : r)),
    });
  };

  const moveRow = (index: number, direction: -1 | 1) => {
    const targetIndex = index + direction;
    if (targetIndex < 0 || targetIndex >= fields.rows.length) return;
    const next = [...fields.rows];
    const [item] = next.splice(index, 1);
    next.splice(targetIndex, 0, item);
    onChange({ ...fields, rows: next });
  };

  const removeRow = (id: string) => {
    if (fields.rows.length <= 1) return;
    onChange({
      ...fields,
      rows: fields.rows.filter((r) => r.id !== id),
    });
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = formRef.current;
    if (form && !form.checkValidity()) {
      const firstInvalid = form.querySelector<HTMLElement>(':invalid');
      firstInvalid?.focus();
      form.reportValidity();
      return;
    }
    onPrint();
  };

  const headingId = `${baseId}-form-title`;
  const relationListId = `${baseId}-relations`;
  const wardListId = `${baseId}-wards`;
  const totalTradeFee = meta.hasTradeFields ? sumTradeFees(fields.trade.fees) : 0;

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={headingId}
      className="space-y-4"
    >
      {/* Template Info & Quick Controls Card */}
      <div className="rounded-xl border border-slate-200 bg-gradient-to-r from-teal-50/70 via-white to-indigo-50/50 p-4 space-y-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <h2 id={headingId} className="text-base font-bold text-slate-900">
              {meta.title}
            </h2>
            <p className="text-xs text-slate-600 mt-0.5 leading-relaxed">
              {meta.description}
            </p>
          </div>
          <span
            className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-bold ${
              readiness.isComplete
                ? 'bg-emerald-100 text-emerald-800'
                : 'bg-amber-100 text-amber-800'
            }`}
          >
            {readiness.isComplete && <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />}
            {toBengaliDigits(readiness.done)}/{toBengaliDigits(readiness.total)} পূর্ণ
          </span>
        </div>

        {/* Mode Toggles (Language / Document Mode) & Sample Actions */}
        <div className="flex flex-wrap items-center gap-2 pt-0.5">
          {meta.supportsApplicationMode && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => updateField('documentMode', 'certificate')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  fields.documentMode === 'certificate'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <FileText className="w-3.5 h-3.5" />
                মূল সনদ
              </button>
              <button
                type="button"
                onClick={() => updateField('documentMode', 'application')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  fields.documentMode === 'application'
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                আবেদনপত্র
              </button>
            </div>
          )}

          {meta.supportsEnglish && fields.documentMode !== 'application' && (
            <div className="inline-flex rounded-lg border border-slate-200 bg-white p-0.5">
              <button
                type="button"
                onClick={() => updateField('language', 'bn')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  fields.language === 'bn'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                বাংলা
              </button>
              <button
                type="button"
                onClick={() => updateField('language', 'en')}
                className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-xs font-semibold cursor-pointer ${
                  fields.language === 'en'
                    ? 'bg-teal-600 text-white'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Globe className="w-3 h-3" />
                English
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={onFillSample}
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#16a085] transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            নমুনা তথ্য ভরুন
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            নতুন খালি ফর্ম
          </button>
        </div>
      </div>

      {/* Step 1: Certificate Number & Date */}
      <fieldset className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          ১. {meta.numberLabel} ও তারিখ
        </legend>

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${baseId}-cert-no`} className={labelClass}>
              {meta.numberLabel}
            </label>
            <input
              id={`${baseId}-cert-no`}
              name="certificateNo"
              type="text"
              inputMode="numeric"
              enterKeyHint="next"
              autoComplete="off"
              value={fields.certificateNo}
              onChange={(e) => updateField('certificateNo', e.target.value, true)}
              placeholder="যেমনঃ ৩৩৫৩"
              className={inputClass}
            />
          </div>

          <div>
            <div className="flex items-center justify-between mb-1">
              <label htmlFor={`${baseId}-issue-date`} className="text-xs font-semibold text-slate-800">
                {meta.dateLabel}
              </label>
              <button
                type="button"
                onClick={() => updateField('issueDate', todayBengaliDate())}
                className="inline-flex items-center gap-1 rounded bg-slate-100 hover:bg-teal-50 hover:text-teal-700 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition cursor-pointer"
              >
                <Calendar className="w-3 h-3" aria-hidden="true" />
                আজকের তারিখ
              </button>
            </div>
            <input
              id={`${baseId}-issue-date`}
              name="issueDate"
              type="text"
              inputMode="numeric"
              enterKeyHint="next"
              value={fields.issueDate}
              onChange={(e) => updateField('issueDate', e.target.value, true)}
              placeholder="যেমনঃ ২৬-১২-২০২৬"
              className={inputClass}
            />
          </div>
        </div>
      </fieldset>

      {/* Warish Application Mode: Applicant Block */}
      {templateId === 'warish' && fields.documentMode === 'application' && (
        <fieldset className="rounded-xl border border-indigo-200 bg-indigo-50/30 p-4 space-y-3">
          <legend className="px-1.5 text-xs font-bold text-indigo-800">
            আবেদনকারীর তথ্য (আবেদনপত্রের জন্য)
          </legend>
          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            <div>
              <label className={labelClass}>আবেদনকারীর নাম</label>
              <input
                type="text"
                value={fields.applicantDetails.name}
                onChange={(e) => updateApplicantDetail('name', e.target.value)}
                placeholder="যেমনঃ হালেমা বেওয়া"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>পিতা/স্বামী</label>
              <input
                type="text"
                value={fields.applicantDetails.guardian}
                onChange={(e) => updateApplicantDetail('guardian', e.target.value)}
                placeholder="পিতা/স্বামীর নাম"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>মাতা</label>
              <input
                type="text"
                value={fields.applicantDetails.mother}
                onChange={(e) => updateApplicantDetail('mother', e.target.value)}
                placeholder="মাতার নাম"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>গ্রাম</label>
              <input
                type="text"
                value={fields.applicantDetails.village}
                onChange={(e) => updateApplicantDetail('village', e.target.value)}
                placeholder="গ্রামের নাম"
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>
      )}

      {/* Trade Licence Structured Section */}
      {meta.hasTradeFields && (
        <fieldset className="rounded-xl border border-teal-200 bg-teal-50/20 p-4 space-y-3.5">
          <legend className="px-1.5 text-xs font-bold text-teal-800">
            প্রতিষ্ঠান ও ব্যবসার তথ্য (ট্রেড লাইসেন্স)
          </legend>

          <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label htmlFor={`${baseId}-org`} className={labelClass}>
                প্রতিষ্ঠানের নাম <span className="text-rose-600">*</span>
              </label>
              <input
                id={`${baseId}-org`}
                type="text"
                required
                value={fields.trade.organizationName}
                onChange={(e) => updateTrade('organizationName', e.target.value)}
                placeholder={isEn ? 'e.g. Mayer Doa Enterprise' : 'যেমনঃ মায়ের দোয়া এন্টারপ্রাইজ'}
                className={inputClass}
              />
              <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>প্রতিষ্ঠানের নাম লিখুন</span>
              </p>
            </div>
            <div>
              <label className={labelClass}>ব্যবসার প্রকৃতি</label>
              <input
                type="text"
                value={fields.trade.businessNature}
                onChange={(e) => updateTrade('businessNature', e.target.value)}
                placeholder={isEn ? 'Proprietorship / Partnership' : 'যেমনঃ একক মালিকানা'}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>ব্যবসার ধরন</label>
              <input
                type="text"
                value={fields.trade.businessType}
                onChange={(e) => updateTrade('businessType', e.target.value)}
                placeholder={isEn ? 'Grocery / Pharmacy' : 'যেমনঃ মুদি ও মনিহারী ব্যবসা'}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>অর্থ বছর</label>
              <input
                type="text"
                value={fields.trade.financialYear}
                onChange={(e) => updateTrade('financialYear', e.target.value, true)}
                placeholder="২০২৬-২০২৭"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>মোবাইল নং</label>
              <input
                type="tel"
                value={fields.trade.mobile}
                onChange={(e) => updateTrade('mobile', e.target.value, true)}
                placeholder="০১৭০০-০০০০০০"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>হোল্ডিং নম্বর</label>
              <input
                type="text"
                value={fields.trade.holdingNo}
                onChange={(e) => updateTrade('holdingNo', e.target.value, true)}
                placeholder="যেমনঃ ১০৫"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>রোড / বাজার</label>
              <input
                type="text"
                value={fields.trade.roadNo}
                onChange={(e) => updateTrade('roadNo', e.target.value)}
                placeholder="যেমনঃ বাউসা মেইন রোড"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>টিআইএন (TIN) নং (ঐচ্ছিক)</label>
              <input
                type="text"
                value={fields.trade.tin}
                onChange={(e) => updateTrade('tin', e.target.value, true)}
                className={inputClass}
              />
            </div>
            <div className="flex items-end">
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer w-full justify-center">
                <Upload className="w-3.5 h-3.5" aria-hidden="true" />
                {fields.trade.photoDataUrl ? 'ছবি পরিবর্তন করুন' : 'স্বত্বাধিকারীর ছবি আপলোড'}
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleTradePhotoUpload}
                  className="hidden"
                />
              </label>
            </div>
          </div>

          {/* Fee / Tax Schedule */}
          <div className="border-t border-teal-200 pt-3 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-700">ফি ও করের হিসাব (টাকা)</span>
              <span className="text-xs font-bold text-teal-800">
                সর্বমোটঃ {isEn ? totalTradeFee : toBengaliDigits(totalTradeFee)} টাকা
              </span>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {(
                [
                  ['newFee', 'নতুন ফি'],
                  ['renewal', 'নবায়ন'],
                  ['arrears', 'বকেয়া'],
                  ['surcharge', 'সারচার্জ'],
                  ['correctionFee', 'সংশোধন ফি'],
                  ['signboard', 'সাইনবোর্ড'],
                  ['professionTax', 'পেশা কর'],
                  ['vat', 'ভ্যাট'],
                ] as const
              ).map(([k, lbl]) => (
                <div key={k}>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">
                    {lbl}
                  </label>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={fields.trade.fees[k]}
                    onChange={(e) => updateTradeFee(k, e.target.value)}
                    className="studio-control w-full rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs text-slate-900"
                  />
                </div>
              ))}
            </div>
          </div>
        </fieldset>
      )}

      {/* Step 2: Subject / Applicant Information */}
      <fieldset className="rounded-xl border border-slate-200 bg-white p-4 space-y-3.5">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          {templateId === 'warish' || templateId === 'death' || templateId === 'death-en'
            ? '২. সংশ্লিষ্ট / মৃত ব্যক্তির তথ্য'
            : meta.hasTradeFields
            ? '২. স্বত্বাধিকারী / মালিকের তথ্য'
            : '২. আবেদনকারীর তথ্য'}
        </legend>

        <div>
          <label htmlFor={`${baseId}-applicant`} className={labelClass}>
            {templateId === 'warish'
              ? 'সংশ্লিষ্ট / মৃত ব্যক্তির নাম'
              : templateId === 'death' || templateId === 'death-en'
              ? 'মৃত ব্যক্তির নাম'
              : 'পূর্ণ নাম'}{' '}
            <span className="text-rose-600" aria-hidden="true">*</span>
          </label>
          <input
            id={`${baseId}-applicant`}
            name="applicantName"
            type="text"
            required
            enterKeyHint="next"
            autoComplete="name"
            value={fields.applicantName}
            onChange={(e) => updateField('applicantName', e.target.value)}
            placeholder={isEn ? 'Enter full name in English' : 'বাংলায় পূর্ণ নাম লিখুন'}
            className={inputClass}
          />
          <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>অনুগ্রহ করে নাম লিখুন</span>
          </p>
        </div>

        {/* Radio choice for relation prefix */}
        {!isEn && (
          <fieldset className="space-y-1.5">
            <legend className={labelClass}>সম্পর্কের পরিচয়</legend>
            <div className="grid grid-cols-3 gap-2">
              {RELATION_OPTIONS.map((opt) => {
                const checked = fields.relationPrefix === opt.value;
                const radioId = `${baseId}-rel-${opt.value}`;
                return (
                  <label
                    key={opt.value}
                    htmlFor={radioId}
                    className={`flex items-center justify-center gap-1.5 rounded-lg border px-2.5 py-2 text-xs font-semibold cursor-pointer transition min-h-[40px] ${
                      checked
                        ? 'border-teal-600 bg-teal-50 text-teal-800 shadow-2xs'
                        : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <input
                      id={radioId}
                      type="radio"
                      name="relationPrefix"
                      value={opt.value}
                      checked={checked}
                      onChange={() => updateField('relationPrefix', opt.value)}
                      className="accent-teal-700 w-3.5 h-3.5"
                    />
                    <span>{opt.label}</span>
                  </label>
                );
              })}
            </div>
          </fieldset>
        )}

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${baseId}-guardian`} className={labelClass}>
              {isEn ? 'Father / Husband Name' : 'পিতা / স্বামীর নাম'}{' '}
              <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-guardian`}
              name="fatherOrHusbandName"
              type="text"
              required
              enterKeyHint="next"
              value={fields.fatherOrHusbandName}
              onChange={(e) => updateField('fatherOrHusbandName', e.target.value)}
              placeholder={isEn ? 'Father or husband name' : 'যেমনঃ মৃত আলী প্রামানিক'}
              className={inputClass}
            />
            <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>পিতা/স্বামীর নাম লিখুন</span>
            </p>
          </div>

          <div>
            <label htmlFor={`${baseId}-mother`} className={labelClass}>
              {isEn ? 'Mother Name' : 'মাতার নাম'}
            </label>
            <input
              id={`${baseId}-mother`}
              name="motherName"
              type="text"
              enterKeyHint="next"
              value={fields.motherName}
              onChange={(e) => updateField('motherName', e.target.value)}
              placeholder="----"
              className={inputClass}
            />
          </div>
        </div>

        {/* Declarative Template-Specific Extra Fields */}
        {meta.extraFields.length > 0 && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1 border-t border-slate-100">
            {meta.extraFields.map((spec) => {
              const fieldKey = spec.key as ExtraFieldKey;
              const fieldId = `${baseId}-extra-${fieldKey}`;
              const val = String(fields[fieldKey] ?? '');
              return (
                <div
                  key={fieldKey}
                  className={spec.multiline ? 'sm:col-span-2' : ''}
                >
                  <label htmlFor={fieldId} className={labelClass}>
                    {spec.label}{' '}
                    {spec.required && (
                      <span className="text-rose-600" aria-hidden="true">*</span>
                    )}
                  </label>
                  {spec.multiline ? (
                    <textarea
                      id={fieldId}
                      rows={3}
                      required={spec.required}
                      value={val}
                      onChange={(e) => updateField(fieldKey, e.target.value)}
                      placeholder={spec.placeholder}
                      className={inputClass}
                    />
                  ) : (
                    <input
                      id={fieldId}
                      type="text"
                      required={spec.required}
                      inputMode={spec.numeric ? 'numeric' : 'text'}
                      value={val}
                      onChange={(e) =>
                        updateField(fieldKey, e.target.value, Boolean(spec.numeric))
                      }
                      placeholder={spec.placeholder}
                      className={inputClass}
                    />
                  )}
                  {spec.required && (
                    <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
                      <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>অনুগ্রহ করে {spec.label} লিখুন</span>
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {meta.hasTradeFields && (
          <div>
            <label className={labelClass}>এনআইডি / জন্ম নিবন্ধন নং</label>
            <input
              type="text"
              inputMode="numeric"
              value={fields.nidOrBirthNo}
              onChange={(e) => updateField('nidOrBirthNo', e.target.value, true)}
              className={inputClass}
            />
          </div>
        )}
      </fieldset>

      {/* Step 3: Address */}
      <fieldset className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          ৩. {isEn ? 'Permanent Address' : 'স্থায়ী ঠিকানা'}
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor={`${baseId}-village`} className={labelClass}>
              {isEn ? 'Village' : 'গ্রাম / বাড়ী'}{' '}
              <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-village`}
              name="village"
              type="text"
              required
              enterKeyHint="next"
              value={fields.village}
              onChange={(e) => updateField('village', e.target.value)}
              placeholder={isEn ? 'Village name' : 'যেমনঃ চকবাউসা'}
              className={inputClass}
            />
            <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>গ্রাম বা বাড়ীর নাম লিখুন</span>
            </p>
          </div>
          <div>
            <label htmlFor={`${baseId}-ward`} className={labelClass}>
              {isEn ? 'Ward No' : 'ওয়ার্ড নম্বর'}{' '}
              <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-ward`}
              name="wardNo"
              type="text"
              required
              list={wardListId}
              inputMode="numeric"
              enterKeyHint="next"
              value={fields.wardNo}
              onChange={(e) => updateField('wardNo', e.target.value, true)}
              placeholder={isEn ? '06' : 'যেমনঃ ০৬'}
              className={inputClass}
            />
            <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>ওয়ার্ড নম্বর দিন</span>
            </p>
            <datalist id={wardListId}>
              {WARD_SUGGESTIONS.map((w) => (
                <option key={w} value={w} />
              ))}
            </datalist>
          </div>
        </div>
      </fieldset>

      {/* Step 4: Dynamic Heir / Family Rows */}
      {meta.hasRowsTable && (
        <fieldset className="rounded-xl border border-slate-200 bg-white p-4 space-y-3">
          <legend className="px-1.5 text-xs font-bold text-slate-700">
            ৪. {meta.tableHeading} ({toBengaliDigits(fields.rows.length)} জন)
          </legend>

          <div className="flex items-center justify-between gap-2">
            <p className="text-[11px] text-slate-500">
              তালিকার ক্রমিক নং স্বয়ংক্রিয়ভাবে যুক্ত হবে
            </p>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 rounded-lg bg-[#1abc9c] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#16a085] transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              আরোও যোগ করুন
            </button>
          </div>

          <datalist id={relationListId}>
            {RELATION_SUGGESTIONS.map((rel) => (
              <option key={rel} value={rel} />
            ))}
          </datalist>

          <div className="space-y-2.5">
            {fields.rows.map((row, idx) => (
              <div
                key={row.id}
                className="rounded-xl border border-slate-200 bg-slate-50/70 p-3 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center rounded-md bg-white border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700">
                    ক্রমিক: {toBengaliDigits(idx + 1)}
                  </span>
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveRow(idx, -1)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      aria-label={`ক্রমিক ${toBengaliDigits(idx + 1)} উপরে নিন`}
                    >
                      <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === fields.rows.length - 1}
                      onClick={() => moveRow(idx, 1)}
                      className="rounded-lg p-1.5 text-slate-600 hover:bg-white disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                      aria-label={`ক্রমিক ${toBengaliDigits(idx + 1)} নিচে নিন`}
                    >
                      <ArrowDown className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                    {fields.rows.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRow(row.id)}
                        className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                        বাদ দিন
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                    placeholder="নাম *"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    list={relationListId}
                    value={row.relation}
                    onChange={(e) => updateRow(row.id, 'relation', e.target.value)}
                    placeholder="সম্পর্ক (যেমনঃ স্ত্রী, পুত্র, কন্যা)"
                    className={inputClass}
                  />
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.dob}
                    onChange={(e) => updateRow(row.id, 'dob', e.target.value, true)}
                    placeholder="জন্ম তারিখ (ঐচ্ছিক)"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    inputMode="numeric"
                    value={row.age}
                    onChange={(e) => updateRow(row.id, 'age', e.target.value, true)}
                    placeholder="বয়স (ঐচ্ছিক)"
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {/* Animated Native <details> Disclosure */}
      <details className="modern-details border border-slate-200 rounded-xl bg-white overflow-hidden">
        <summary className="flex items-center gap-2 px-4 py-3 bg-slate-50/90 text-xs font-bold text-slate-700 hover:bg-slate-100 transition">
          <ChevronDown className="w-4 h-4 text-slate-500 disclosure-chevron shrink-0" aria-hidden="true" />
          <span>অতিরিক্ত মন্তব্য ও কার্যালয় পরিবর্তন (ঐচ্ছিক)</span>
        </summary>
        <div className="p-4 space-y-4 border-t border-slate-200">
          <div>
            <label htmlFor={`${baseId}-custom-note`} className={labelClass}>
              অতিরিক্ত মন্তব্য / বিশেষ দ্রষ্টব্য
            </label>
            <textarea
              id={`${baseId}-custom-note`}
              name="customNote"
              rows={2}
              value={fields.customNote}
              onChange={(e) => updateField('customNote', e.target.value)}
              placeholder="সনদে অতিরিক্ত কোনো তথ্য বা মন্তব্য যোগ করতে চাইলে লিখুন..."
              className={inputClass}
            />
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-3">
            <p className="text-[11px] text-slate-500">
              শুধু এই সনদের জন্য কার্যালয় বা স্বাক্ষরকারী পরিবর্তন (খালি রাখলে ডিফল্ট{' '}
              <span className="font-semibold text-slate-700">{settings.unionName}</span> ব্যবহৃত হবে):
            </p>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              <div>
                <label className={labelClass}>ইউনিয়ন পরিষদ</label>
                <input
                  type="text"
                  value={fields.unionNameOverride}
                  onChange={(e) => updateField('unionNameOverride', e.target.value)}
                  placeholder={settings.unionName}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>ডাকঘর / ইউনিয়ন কোড</label>
                <input
                  type="text"
                  value={fields.postOfficeOverride}
                  onChange={(e) => updateField('postOfficeOverride', e.target.value, true)}
                  placeholder={settings.postOffice}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>উপজেলা / থানা</label>
                <input
                  type="text"
                  value={fields.upazilaOverride}
                  onChange={(e) => updateField('upazilaOverride', e.target.value)}
                  placeholder={settings.upazila}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>জেলা</label>
                <input
                  type="text"
                  value={fields.districtOverride}
                  onChange={(e) => updateField('districtOverride', e.target.value)}
                  placeholder={settings.district}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>স্বাক্ষরকারীর নাম</label>
                <input
                  type="text"
                  value={fields.signatoryNameOverride}
                  onChange={(e) => updateField('signatoryNameOverride', e.target.value)}
                  placeholder={settings.signatoryName || 'ঐচ্ছিক (সিলের জন্য ফাঁকা)'}
                  className={inputClass}
                />
              </div>
              <div>
                <label className={labelClass}>পদবী</label>
                <input
                  type="text"
                  value={fields.signatoryTitleOverride}
                  onChange={(e) => updateField('signatoryTitleOverride', e.target.value)}
                  placeholder={settings.signatoryTitle}
                  className={inputClass}
                />
              </div>
            </div>
          </div>
        </div>
      </details>

      {/* Sticky Save & Print Section (sm+) */}
      <div className="hidden sm:flex sticky bottom-0 z-20 -mx-3.5 sm:-mx-5 -mb-3.5 sm:-mb-5 mt-2 px-4 sm:px-5 py-3 items-center justify-end gap-2.5 bg-white/95 backdrop-blur-xs border-t border-slate-200 lg:rounded-b-xl shadow-[0_-4px_14px_-6px_rgba(15,23,42,0.12)]">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] px-4 py-2.5 text-xs font-bold text-white hover:bg-[#16a085] shadow-xs transition cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          সংরক্ষণ করুন
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#00acc1] px-5 py-2.5 text-xs font-bold text-white hover:bg-[#008fa1] shadow-xs transition cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          প্রিন্ট / পিডিএফ
        </button>
      </div>
    </form>
  );
};
