import React, { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Plus,
  RotateCcw,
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
import { toBengaliDigits } from '../utils/bengali';

interface CertificateFormProps {
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  onChange: (next: CertificateFields) => void;
  onFillSample: () => void;
  onReset: () => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20 transition';

const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

export const CertificateForm: React.FC<CertificateFormProps> = ({
  templateId,
  fields,
  settings,
  onChange,
  onFillSample,
  onReset,
}) => {
  const [showOfficeOverrides, setShowOfficeOverrides] = useState(false);
  const meta = getTemplateMeta(templateId);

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

  const removeRow = (id: string) => {
    if (fields.rows.length <= 1) return;
    onChange({
      ...fields,
      rows: fields.rows.filter((r) => r.id !== id),
    });
  };

  return (
    <div className="space-y-5">
      {/* Quick Form Actions */}
      <div className="flex flex-wrap items-center justify-between gap-2 bg-slate-50 border border-slate-200 rounded-xl p-3">
        <div>
          <div className="text-sm font-bold text-slate-800">{meta.title}</div>
          <div className="text-xs text-slate-500">{meta.description}</div>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onFillSample}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 border border-emerald-200 px-2.5 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100 transition cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            নমুনা তথ্য
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center gap-1.5 rounded-lg bg-white border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            নতুন/খালি ফর্ম
          </button>
        </div>
      </div>

      {/* Certificate Number & Date */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div>
          <label className={labelClass}>{meta.numberLabel}</label>
          <input
            type="text"
            value={fields.certificateNo}
            onChange={(e) => updateField('certificateNo', e.target.value, true)}
            placeholder="যেমনঃ ৩৩৫৩"
            className={inputClass}
          />
          <p className="text-[11px] text-slate-400 mt-0.5">
            ইংরেজি সংখ্যা লিখলে স্বয়ংক্রিয়ভাবে বাংলায় রূপান্তর হবে
          </p>
        </div>
        <div>
          <label className={labelClass}>{meta.dateLabel}</label>
          <input
            type="text"
            value={fields.issueDate}
            onChange={(e) => updateField('issueDate', e.target.value, true)}
            placeholder="যেমনঃ ২১-১২-২০২৬"
            className={inputClass}
          />
        </div>
      </div>

      {/* Subject / Applicant Information */}
      <div className="space-y-3 border-t border-slate-200 pt-4">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
          {templateId === 'warish' || templateId === 'death'
            ? 'সংশ্লিষ্ট / মৃত ব্যক্তির তথ্য'
            : 'আবেদনকারীর তথ্য'}
        </h3>

        <div>
          <label className={labelClass}>
            {templateId === 'warish'
              ? 'সংশ্লিষ্ট / মৃত ব্যক্তির নাম *'
              : templateId === 'death'
              ? 'মৃত ব্যক্তির নাম *'
              : templateId === 'same-person'
              ? 'ব্যক্তির নাম (উভয়/একাধিক নাম সহ) *'
              : 'নাম *'}
          </label>
          <input
            type="text"
            value={fields.applicantName}
            onChange={(e) => updateField('applicantName', e.target.value)}
            placeholder={
              templateId === 'same-person'
                ? 'যেমনঃ মোঃ সুকটা প্রামানিক ওরফে মোহাঃ আতাহার আলী'
                : 'পূর্ণ নাম লিখুন'
            }
            className={inputClass}
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div>
            <label className={labelClass}>সম্পর্কের ধরন</label>
            <select
              value={fields.relationPrefix}
              onChange={(e) =>
                updateField(
                  'relationPrefix',
                  e.target.value as CertificateFields['relationPrefix']
                )
              }
              className={inputClass}
            >
              <option value="পিতা/স্বামীঃ">পিতা/স্বামী</option>
              <option value="পিতাঃ">পিতা</option>
              <option value="স্বামীঃ">স্বামী</option>
            </select>
          </div>
          <div className="sm:col-span-2">
            <label className={labelClass}>পিতা/স্বামীর নাম *</label>
            <input
              type="text"
              value={fields.fatherOrHusbandName}
              onChange={(e) => updateField('fatherOrHusbandName', e.target.value)}
              placeholder="যেমনঃ মৃত আলী প্রামানিক"
              className={inputClass}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div>
            <label className={labelClass}>মাতার নাম</label>
            <input
              type="text"
              value={fields.motherName}
              onChange={(e) => updateField('motherName', e.target.value)}
              placeholder="মাতার নাম (না থাকলে ----)"
              className={inputClass}
            />
          </div>

          {templateId !== 'warish' && templateId !== 'family' && (
            <div>
              <label className={labelClass}>এনআইডি / জন্ম সনদ নং (ঐচ্ছিক)</label>
              <input
                type="text"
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
            <label className={labelClass}>জন্ম তারিখ (ঐচ্ছিক)</label>
            <input
              type="text"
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
              <label className={labelClass}>মৃত্যুর তারিখ *</label>
              <input
                type="text"
                value={fields.deathDate}
                onChange={(e) => updateField('deathDate', e.target.value, true)}
                placeholder="যেমনঃ ১০-০৮-২০২৬"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>মৃত্যুর কারণ (ঐচ্ছিক)</label>
              <input
                type="text"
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
              <label className={labelClass}>পেশা *</label>
              <input
                type="text"
                value={fields.occupation}
                onChange={(e) => updateField('occupation', e.target.value)}
                placeholder="যেমনঃ কৃষি"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>মাসিক আয় (টাকা)</label>
              <input
                type="text"
                value={fields.monthlyIncome}
                onChange={(e) => updateField('monthlyIncome', e.target.value, true)}
                placeholder="যেমনঃ ১৫,০০০"
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>বার্ষিক আয় (টাকা)</label>
              <input
                type="text"
                value={fields.annualIncome}
                onChange={(e) => updateField('annualIncome', e.target.value, true)}
                placeholder="যেমনঃ ১,৮০,০০০"
                className={inputClass}
              />
            </div>
          </div>
        )}

        {/* Address */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <div className="sm:col-span-2">
            <label className={labelClass}>গ্রাম / বাড়ী *</label>
            <input
              type="text"
              value={fields.village}
              onChange={(e) => updateField('village', e.target.value)}
              placeholder="যেমনঃ চকবাউসা"
              className={inputClass}
            />
          </div>
          <div>
            <label className={labelClass}>ওয়ার্ড নম্বর *</label>
            <input
              type="text"
              value={fields.wardNo}
              onChange={(e) => updateField('wardNo', e.target.value, true)}
              placeholder="যেমনঃ ০৬"
              className={inputClass}
            />
          </div>
        </div>
      </div>

      {/* Dynamic Heir / Family Rows */}
      {meta.hasRowsTable && (
        <div className="space-y-3 border-t border-slate-200 pt-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600">
              {meta.tableHeading} ({toBengaliDigits(fields.rows.length)} জন)
            </h3>
            <button
              type="button"
              onClick={addRow}
              className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              {templateId === 'warish' ? 'ওয়ারিশ যোগ করুন' : 'সদস্য যোগ করুন'}
            </button>
          </div>

          <div className="space-y-2.5">
            {fields.rows.map((row, idx) => (
              <div
                key={row.id}
                className="rounded-xl border border-slate-200 bg-slate-50/80 p-3 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-600">
                    ক্রমিক নং: {toBengaliDigits(idx + 1)}
                  </span>
                  {fields.rows.length > 1 && (
                    <button
                      type="button"
                      onClick={() => removeRow(row.id)}
                      className="inline-flex items-center gap-1 text-xs font-medium text-rose-600 hover:text-rose-700 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      বাদ দিন
                    </button>
                  )}
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={row.name}
                    onChange={(e) => updateRow(row.id, 'name', e.target.value)}
                    placeholder="নাম *"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={row.relation}
                    onChange={(e) => updateRow(row.id, 'relation', e.target.value)}
                    placeholder="সম্পর্ক (যেমনঃ স্ত্রী, পুত্র, কন্যা)"
                    className={inputClass}
                  />
                </div>
                <div className="grid grid-cols-2 gap-2">
                  <input
                    type="text"
                    value={row.dob}
                    onChange={(e) => updateRow(row.id, 'dob', e.target.value, true)}
                    placeholder="জন্ম তারিখ (ঐচ্ছিক)"
                    className={inputClass}
                  />
                  <input
                    type="text"
                    value={row.age}
                    onChange={(e) => updateRow(row.id, 'age', e.target.value, true)}
                    placeholder="বয়স (ঐচ্ছিক)"
                    className={inputClass}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Optional Custom Note */}
      <div className="border-t border-slate-200 pt-4">
        <label className={labelClass}>অতিরিক্ত মন্তব্য / বিশেষ দ্রষ্টব্য (ঐচ্ছিক)</label>
        <textarea
          rows={2}
          value={fields.customNote}
          onChange={(e) => updateField('customNote', e.target.value)}
          placeholder="সনদে অতিরিক্ত কোনো তথ্য বা মন্তব্য যোগ করতে চাইলে লিখুন..."
          className={inputClass}
        />
      </div>

      {/* Collapsible Office Override */}
      <div className="border border-slate-200 rounded-xl overflow-hidden">
        <button
          type="button"
          onClick={() => setShowOfficeOverrides((v) => !v)}
          className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-50 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
        >
          <span>কার্যালয় ও স্বাক্ষরকারী পরিবর্তন (শুধু এই সনদের জন্য)</span>
          {showOfficeOverrides ? (
            <ChevronUp className="w-4 h-4 text-slate-500" />
          ) : (
            <ChevronDown className="w-4 h-4 text-slate-500" />
          )}
        </button>
        {showOfficeOverrides && (
          <div className="p-3.5 space-y-3 bg-white border-t border-slate-200">
            <p className="text-[11px] text-slate-500">
              খালি রাখলে মূল কার্যালয় সেটিংস ({settings.unionName}, {settings.signatoryName})
              ব্যবহৃত হবে।
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
                  placeholder={settings.signatoryName}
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
        )}
      </div>
    </div>
  );
};
