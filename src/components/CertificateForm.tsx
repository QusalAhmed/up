import React, { useId, useMemo, useRef } from 'react';
import {
  AlertCircle,
  ArrowDown,
  ArrowUp,
  Calendar,
  CheckCircle2,
  ChevronDown,
  PanelLeft,
  Plus,
  Printer,
  RotateCcw,
  Save,
  Sparkles,
  Trash2,
} from 'lucide-react';
import { getTemplateMeta } from '../data/templates';
import type {
  CertificateFields,
  OfficeSettings,
  TablePersonRow,
  TemplateId,
} from '../types/certificate';
import { toBengaliDigits, todayBengaliDate } from '../utils/bengali';

interface CertificateFormProps {
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  onChange: (next: CertificateFields) => void;
  onFillSample: () => void;
  onReset: () => void;
  onSave: () => void;
  onPrint: () => void;
  onOpenDrawer: () => void;
}

const inputClass =
  'studio-control w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none transition';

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

export const CertificateForm: React.FC<CertificateFormProps> = ({
  templateId,
  fields,
  settings,
  onChange,
  onFillSample,
  onReset,
  onSave,
  onPrint,
  onOpenDrawer,
}) => {
  const formRef = useRef<HTMLFormElement>(null);
  const baseId = useId();
  const meta = getTemplateMeta(templateId);

  const readiness = useMemo(() => {
    const checks = [
      Boolean(fields.applicantName.trim()),
      Boolean(fields.fatherOrHusbandName.trim()),
      Boolean(fields.village.trim()),
      Boolean(fields.wardNo.trim()),
    ];
    if (templateId === 'death') checks.push(Boolean(fields.deathDate.trim()));
    if (templateId === 'income') checks.push(Boolean(fields.occupation.trim()));
    const done = checks.filter(Boolean).length;
    return { done, total: checks.length, isComplete: done === checks.length };
  }, [fields, templateId]);

  const updateField = <K extends keyof CertificateFields>(
    key: K,
    value: CertificateFields[K],
    convertDigits = false
  ) => {
    const finalVal =
      convertDigits && typeof value === 'string'
        ? (toBengaliDigits(value) as CertificateFields[K])
        : value;
    onChange({ ...fields, [key]: finalVal });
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
    const value = convertDigits ? toBengaliDigits(rawValue) : rawValue;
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

  return (
    <form
      ref={formRef}
      noValidate
      onSubmit={handleSubmit}
      aria-labelledby={headingId}
      className="space-y-5"
    >
      {/* Template Header Card & Readiness */}
      <div className="rounded-2xl border border-emerald-200/80 bg-gradient-to-br from-emerald-50/90 via-white to-slate-50 p-4 space-y-3">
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

        <div className="flex flex-wrap items-center gap-2 pt-1">
          <button
            type="button"
            onClick={onOpenDrawer}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-emerald-300 px-3 py-1.5 text-xs font-semibold text-emerald-800 hover:bg-emerald-50 transition cursor-pointer"
          >
            <PanelLeft className="w-3.5 h-3.5" aria-hidden="true" />
            অন্য সনদ বাছাই
          </button>
          <button
            type="button"
            onClick={onFillSample}
            className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer shadow-2xs"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            নমুনা তথ্য ভরুন
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            নতুন খালি ফর্ম
          </button>
        </div>
      </div>

      {/* Step 1: Certificate Number & Date */}
      <fieldset className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          ১. সনদ নম্বর ও তারিখ
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label htmlFor={`${baseId}-cert-no`} className={labelClass}>
              {meta.numberLabel}
            </label>
            <p id={`${baseId}-cert-no-hint`} className="text-[11px] text-slate-500 mb-1">
              ইংরেজি সংখ্যা লিখলে স্বয়ংক্রিয়ভাবে বাংলায় রূপান্তর হবে
            </p>
            <input
              id={`${baseId}-cert-no`}
              name="certificateNo"
              type="text"
              inputMode="numeric"
              enterKeyHint="next"
              autoComplete="off"
              aria-describedby={`${baseId}-cert-no-hint`}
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
                className="inline-flex items-center gap-1 rounded-md bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 px-2 py-0.5 text-[11px] font-semibold text-slate-700 transition cursor-pointer"
              >
                <Calendar className="w-3 h-3" aria-hidden="true" />
                আজকের তারিখ
              </button>
            </div>
            <p id={`${baseId}-date-hint`} className="text-[11px] text-slate-500 mb-1">
              ফরম্যাট: দিন-মাস-বছর (যেমন ২১-১২-২০২৬)
            </p>
            <input
              id={`${baseId}-issue-date`}
              name="issueDate"
              type="text"
              inputMode="numeric"
              enterKeyHint="next"
              aria-describedby={`${baseId}-date-hint`}
              value={fields.issueDate}
              onChange={(e) => updateField('issueDate', e.target.value, true)}
              placeholder="যেমনঃ ২১-১২-২০২৬"
              className={inputClass}
            />
          </div>
        </div>
      </fieldset>

      {/* Step 2: Subject / Applicant Information */}
      <fieldset className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3.5">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          {templateId === 'warish' || templateId === 'death'
            ? '২. সংশ্লিষ্ট / মৃত ব্যক্তির তথ্য'
            : '২. আবেদনকারীর তথ্য'}
        </legend>

        <div>
          <label htmlFor={`${baseId}-applicant`} className={labelClass}>
            {templateId === 'warish'
              ? 'সংশ্লিষ্ট / মৃত ব্যক্তির নাম'
              : templateId === 'death'
              ? 'মৃত ব্যক্তির নাম'
              : templateId === 'same-person'
              ? 'ব্যক্তির নাম (উভয়/একাধিক নাম সহ)'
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
            placeholder={
              templateId === 'same-person'
                ? 'যেমনঃ মোঃ সুকটা প্রামানিক ওরফে মোহাঃ আতাহার আলী'
                : 'বাংলায় পূর্ণ নাম লিখুন'
            }
            className={inputClass}
          />
          <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>অনুগ্রহ করে নাম লিখুন</span>
          </p>
        </div>

        {/* Radio choice for relation prefix (2–5 options -> visible radios per Forms guide) */}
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
                  className={`flex items-center justify-center gap-1.5 rounded-xl border px-2.5 py-2 text-xs font-semibold cursor-pointer transition min-h-[42px] ${
                    checked
                      ? 'border-emerald-600 bg-emerald-50 text-emerald-800 shadow-2xs'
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
                    className="accent-emerald-700 w-3.5 h-3.5"
                  />
                  <span>{opt.label}</span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div>
          <label htmlFor={`${baseId}-guardian`} className={labelClass}>
            {fields.relationPrefix === 'পিতাঃ'
              ? 'পিতার নাম'
              : fields.relationPrefix === 'স্বামীঃ'
              ? 'স্বামীর নাম'
              : 'পিতা / স্বামীর নাম'}{' '}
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
            placeholder="যেমনঃ মৃত আলী প্রামানিক"
            className={inputClass}
          />
          <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
            <span>অনুগ্রহ করে পিতা/স্বামীর নাম লিখুন</span>
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label htmlFor={`${baseId}-mother`} className={labelClass}>
              মাতার নাম
            </label>
            <input
              id={`${baseId}-mother`}
              name="motherName"
              type="text"
              enterKeyHint="next"
              value={fields.motherName}
              onChange={(e) => updateField('motherName', e.target.value)}
              placeholder="মাতার নাম (না থাকলে ----)"
              className={inputClass}
            />
          </div>

          {templateId !== 'warish' && templateId !== 'family' && (
            <div>
              <label htmlFor={`${baseId}-nid`} className={labelClass}>
                এনআইডি / জন্ম সনদ নং (ঐচ্ছিক)
              </label>
              <input
                id={`${baseId}-nid`}
                name="nidOrBirthNo"
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                value={fields.nidOrBirthNo}
                onChange={(e) => updateField('nidOrBirthNo', e.target.value, true)}
                placeholder="যেমনঃ ১৯৯৪৮১১০৫..."
                className={inputClass}
              />
            </div>
          )}
        </div>

        {/* Template-specific extra fields */}
        {(templateId === 'citizenship' || templateId === 'unmarried') && (
          <div>
            <label htmlFor={`${baseId}-dob`} className={labelClass}>
              জন্ম তারিখ (ঐচ্ছিক)
            </label>
            <input
              id={`${baseId}-dob`}
              name="dob"
              type="text"
              inputMode="numeric"
              enterKeyHint="next"
              value={fields.dob}
              onChange={(e) => updateField('dob', e.target.value, true)}
              placeholder="যেমনঃ ১৫-০৫-১৯৯৪"
              className={inputClass}
            />
          </div>
        )}

        {templateId === 'death' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label htmlFor={`${baseId}-death-date`} className={labelClass}>
                মৃত্যুর তারিখ <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <input
                id={`${baseId}-death-date`}
                name="deathDate"
                type="text"
                required
                inputMode="numeric"
                enterKeyHint="next"
                value={fields.deathDate}
                onChange={(e) => updateField('deathDate', e.target.value, true)}
                placeholder="যেমনঃ ১০-০৮-২০২৬"
                className={inputClass}
              />
              <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>মৃত্যুর তারিখ লিখুন</span>
              </p>
            </div>
            <div>
              <label htmlFor={`${baseId}-death-cause`} className={labelClass}>
                মৃত্যুর কারণ (ঐচ্ছিক)
              </label>
              <input
                id={`${baseId}-death-cause`}
                name="deathCause"
                type="text"
                enterKeyHint="next"
                value={fields.deathCause}
                onChange={(e) => updateField('deathCause', e.target.value)}
                placeholder="যেমনঃ বার্ধক্যজনিত স্বাভাবিক মৃত্যু"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {templateId === 'income' && (
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label htmlFor={`${baseId}-occupation`} className={labelClass}>
                পেশা <span className="text-rose-600" aria-hidden="true">*</span>
              </label>
              <input
                id={`${baseId}-occupation`}
                name="occupation"
                type="text"
                required
                enterKeyHint="next"
                value={fields.occupation}
                onChange={(e) => updateField('occupation', e.target.value)}
                placeholder="যেমনঃ কৃষি"
                className={inputClass}
              />
              <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
                <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                <span>পেশা লিখুন</span>
              </p>
            </div>
            <div>
              <label htmlFor={`${baseId}-monthly`} className={labelClass}>
                মাসিক আয় (টাকা)
              </label>
              <input
                id={`${baseId}-monthly`}
                name="monthlyIncome"
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                value={fields.monthlyIncome}
                onChange={(e) => updateField('monthlyIncome', e.target.value, true)}
                placeholder="যেমনঃ ১৫,০০০"
                className={inputClass}
              />
            </div>
            <div>
              <label htmlFor={`${baseId}-annual`} className={labelClass}>
                বার্ষিক আয় (টাকা)
              </label>
              <input
                id={`${baseId}-annual`}
                name="annualIncome"
                type="text"
                inputMode="numeric"
                enterKeyHint="next"
                value={fields.annualIncome}
                onChange={(e) => updateField('annualIncome', e.target.value, true)}
                placeholder="যেমনঃ ১,৮০,০০০"
                className={inputClass}
              />
            </div>
          </div>
        )}
      </fieldset>

      {/* Step 3: Address */}
      <fieldset className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
        <legend className="px-1.5 text-xs font-bold text-slate-700">
          ৩. স্থায়ী ঠিকানা
        </legend>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label htmlFor={`${baseId}-village`} className={labelClass}>
              গ্রাম / বাড়ী <span className="text-rose-600" aria-hidden="true">*</span>
            </label>
            <input
              id={`${baseId}-village`}
              name="village"
              type="text"
              required
              enterKeyHint="next"
              value={fields.village}
              onChange={(e) => updateField('village', e.target.value)}
              placeholder="যেমনঃ চকবাউসা"
              className={inputClass}
            />
            <p className="field-error items-center gap-1 text-xs font-medium text-rose-600 mt-1">
              <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              <span>গ্রাম বা বাড়ীর নাম লিখুন</span>
            </p>
          </div>
          <div>
            <label htmlFor={`${baseId}-ward`} className={labelClass}>
              ওয়ার্ড নম্বর <span className="text-rose-600" aria-hidden="true">*</span>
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
              placeholder="যেমনঃ ০৬"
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
        <fieldset className="rounded-2xl border border-slate-200 bg-white p-4 space-y-3">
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
              className="inline-flex items-center gap-1 rounded-xl bg-emerald-700 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" aria-hidden="true" />
              {templateId === 'warish' ? 'ওয়ারিশ যোগ করুন' : 'সদস্য যোগ করুন'}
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
                  <span className="inline-flex items-center rounded-lg bg-white border border-slate-200 px-2 py-0.5 text-xs font-bold text-slate-700">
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
                  <div>
                    <label htmlFor={`${baseId}-row-name-${row.id}`} className="visually-hidden">
                      সদস্য {toBengaliDigits(idx + 1)} এর নাম
                    </label>
                    <input
                      id={`${baseId}-row-name-${row.id}`}
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                      placeholder="নাম *"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${baseId}-row-rel-${row.id}`} className="visually-hidden">
                      সদস্য {toBengaliDigits(idx + 1)} এর সম্পর্ক
                    </label>
                    <input
                      id={`${baseId}-row-rel-${row.id}`}
                      type="text"
                      list={relationListId}
                      value={row.relation}
                      onChange={(e) => updateRow(row.id, 'relation', e.target.value)}
                      placeholder="সম্পর্ক (যেমনঃ স্ত্রী, পুত্র, কন্যা)"
                      className={inputClass}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <div>
                    <label htmlFor={`${baseId}-row-dob-${row.id}`} className="visually-hidden">
                      জন্ম তারিখ (ঐচ্ছিক)
                    </label>
                    <input
                      id={`${baseId}-row-dob-${row.id}`}
                      type="text"
                      inputMode="numeric"
                      value={row.dob}
                      onChange={(e) => updateRow(row.id, 'dob', e.target.value, true)}
                      placeholder="জন্ম তারিখ (ঐচ্ছিক)"
                      className={inputClass}
                    />
                  </div>
                  <div>
                    <label htmlFor={`${baseId}-row-age-${row.id}`} className="visually-hidden">
                      বয়স (ঐচ্ছিক)
                    </label>
                    <input
                      id={`${baseId}-row-age-${row.id}`}
                      type="text"
                      inputMode="numeric"
                      value={row.age}
                      onChange={(e) => updateRow(row.id, 'age', e.target.value, true)}
                      placeholder="বয়স (ঐচ্ছিক)"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </fieldset>
      )}

      {/* Animated Native <details> Disclosure for Secondary Options */}
      <details className="modern-details border border-slate-200 rounded-2xl bg-white overflow-hidden">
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
              className="studio-control w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none"
            />
          </div>

          <div className="border-t border-slate-100 pt-3 space-y-3">
            <p className="text-[11px] text-slate-500">
              শুধু এই সনদের জন্য কার্যালয় বা স্বাক্ষরকারী পরিবর্তন (খালি রাখলে ডিফল্ট{' '}
              <span className="font-semibold text-slate-700">{settings.unionName}</span> ব্যবহৃত হবে):
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor={`${baseId}-ov-union`} className={labelClass}>
                  ইউনিয়ন পরিষদ
                </label>
                <input
                  id={`${baseId}-ov-union`}
                  type="text"
                  value={fields.unionNameOverride}
                  onChange={(e) => updateField('unionNameOverride', e.target.value)}
                  placeholder={settings.unionName}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-ov-post`} className={labelClass}>
                  ডাকঘর / ইউনিয়ন কোড
                </label>
                <input
                  id={`${baseId}-ov-post`}
                  type="text"
                  value={fields.postOfficeOverride}
                  onChange={(e) => updateField('postOfficeOverride', e.target.value, true)}
                  placeholder={settings.postOffice}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-ov-upazila`} className={labelClass}>
                  উপজেলা / থানা
                </label>
                <input
                  id={`${baseId}-ov-upazila`}
                  type="text"
                  value={fields.upazilaOverride}
                  onChange={(e) => updateField('upazilaOverride', e.target.value)}
                  placeholder={settings.upazila}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-ov-district`} className={labelClass}>
                  জেলা
                </label>
                <input
                  id={`${baseId}-ov-district`}
                  type="text"
                  value={fields.districtOverride}
                  onChange={(e) => updateField('districtOverride', e.target.value)}
                  placeholder={settings.district}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-ov-sig-name`} className={labelClass}>
                  স্বাক্ষরকারীর নাম
                </label>
                <input
                  id={`${baseId}-ov-sig-name`}
                  type="text"
                  value={fields.signatoryNameOverride}
                  onChange={(e) => updateField('signatoryNameOverride', e.target.value)}
                  placeholder={settings.signatoryName || 'ঐচ্ছিক (সিলের জন্য ফাঁকা)'}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-ov-sig-title`} className={labelClass}>
                  পদবী
                </label>
                <input
                  id={`${baseId}-ov-sig-title`}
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
      <div className="hidden sm:flex sticky bottom-0 z-20 -mx-3.5 sm:-mx-5 -mb-3.5 sm:-mb-5 mt-2 px-4 sm:px-5 py-3 items-center justify-end gap-2.5 bg-white/95 backdrop-blur-xs border-t border-slate-200 lg:rounded-b-2xl shadow-[0_-4px_14px_-6px_rgba(15,23,42,0.12)]">
        <button
          type="button"
          onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-4 py-2.5 text-xs font-bold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          তালিকায় সংরক্ষণ করুন
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-5 py-2.5 text-xs font-bold text-white hover:bg-emerald-800 shadow-xs transition cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          প্রিন্ট / পিডিএফ তৈরি করুন
        </button>
      </div>
    </form>
  );
};
