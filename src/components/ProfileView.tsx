import React, { useState } from 'react';
import { RotateCcw, Save, Upload } from 'lucide-react';
import { DEFAULT_OFFICE_SETTINGS } from '../data/templates';
import type { OfficeSettings } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';

interface ProfileViewProps {
  settings: OfficeSettings;
  onSave: (next: OfficeSettings) => void;
}

const inputClass =
  'studio-control w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none';

const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

export const ProfileView: React.FC<ProfileViewProps> = ({ settings, onSave }) => {
  const [draft, setDraft] = useState<OfficeSettings>(settings);

  const update = <K extends keyof OfficeSettings>(
    key: K,
    value: OfficeSettings[K],
    convertDigits = false
  ) => {
    const finalVal =
      convertDigits && typeof value === 'string'
        ? (toBengaliDigits(value) as OfficeSettings[K])
        : value;
    setDraft((prev) => ({ ...prev, [key]: finalVal }));
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    key: 'signatureDataUrl' | 'sealDataUrl',
    toggleKey: 'showDigitalSignature' | 'showDigitalSeal'
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setDraft((prev) => ({
          ...prev,
          [key]: reader.result as string,
          [toggleKey]: true,
        }));
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-white rounded-xl border border-slate-200 shadow-xs overflow-hidden max-w-4xl mx-auto"
    >
      <div className="px-5 py-4 border-b border-slate-200 bg-[#38414a] text-white">
        <h2 className="text-base font-bold">কার্যালয় প্রোফাইল ও দ্বিভাষিক সেটিংস</h2>
        <p className="text-xs text-slate-300 mt-0.5">
          বাংলা ও ইংরেজি উভয় ভাষার সনদ এবং আবেদনপত্রে এই তথ্যগুলো স্বয়ংক্রিয়ভাবে যুক্ত হবে।
        </p>
      </div>

      <div className="p-5 space-y-6">
        {/* Bengali Union & Chairman Info */}
        <fieldset className="space-y-3">
          <legend className="text-xs font-bold uppercase tracking-wider text-teal-700 mb-2">
            বাংলা তথ্য (প্রতিষ্ঠান ও স্বাক্ষরকারী)
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label className={labelClass}>সরকারি শিরোনাম</label>
              <input
                type="text"
                value={draft.govtHeader}
                onChange={(e) => update('govtHeader', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>প্রতিষ্ঠানের নাম (ইউনিয়ন পরিষদ)</label>
              <input
                type="text"
                value={draft.unionName}
                onChange={(e) => update('unionName', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>ডাকঘর ও কোড</label>
              <input
                type="text"
                value={draft.postOffice}
                onChange={(e) => update('postOffice', e.target.value, true)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>উপজেলার নাম</label>
              <input
                type="text"
                value={draft.upazila}
                onChange={(e) => update('upazila', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>জেলার নাম</label>
              <input
                type="text"
                value={draft.district}
                onChange={(e) => update('district', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>পদবির নাম</label>
              <input
                type="text"
                value={draft.signatoryTitle}
                onChange={(e) => update('signatoryTitle', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>চেয়ারম্যানের নাম (খালি রাখলে সিলের জায়গা থাকবে)</label>
              <input
                type="text"
                value={draft.signatoryName}
                onChange={(e) => update('signatoryName', e.target.value)}
                placeholder="ঐচ্ছিক (সিলের জন্য ফাঁকা)"
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>

        {/* English Union & Chairman Info */}
        <fieldset className="border-t border-slate-200 pt-5 space-y-3">
          <legend className="text-xs font-bold uppercase tracking-wider text-indigo-700 mb-2">
            English Profile (For English Certificates)
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className={labelClass}>Organization Name (Union Parishad)</label>
              <input
                type="text"
                value={draft.unionNameEn}
                onChange={(e) => update('unionNameEn', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Post Office & Code</label>
              <input
                type="text"
                value={draft.postOfficeEn}
                onChange={(e) => update('postOfficeEn', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Upazila Name</label>
              <input
                type="text"
                value={draft.upazilaEn}
                onChange={(e) => update('upazilaEn', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>District Name</label>
              <input
                type="text"
                value={draft.districtEn}
                onChange={(e) => update('districtEn', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Podobi Name (Designation)</label>
              <input
                type="text"
                value={draft.signatoryTitleEn}
                onChange={(e) => update('signatoryTitleEn', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>Chairman Name (Optional)</label>
              <input
                type="text"
                value={draft.signatoryNameEn}
                onChange={(e) => update('signatoryNameEn', e.target.value)}
                placeholder="Leave blank for physical stamp"
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>

        {/* Numbering & QR */}
        <fieldset className="border-t border-slate-200 pt-5 space-y-3">
          <legend className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
            সনদ নম্বর ও QR যাচাই ঠিকানা
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className={labelClass}>পরবর্তী সনদ নং</label>
              <input
                type="text"
                value={draft.nextCertificateNo}
                onChange={(e) => update('nextCertificateNo', e.target.value, true)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>পরবর্তী অনুসন্ধান কোড</label>
              <input
                type="text"
                value={draft.nextSearchCode}
                onChange={(e) => update('nextSearchCode', e.target.value, true)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>QR যাচাই মূল ঠিকানা (URL)</label>
              <input
                type="url"
                value={draft.verifyBaseUrl}
                onChange={(e) => update('verifyBaseUrl', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>
        </fieldset>

        {/* Digital Signature & Seal Upload */}
        <fieldset className="border-t border-slate-200 pt-5">
          <legend className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-3">
            ডিজিটাল স্বাক্ষর ও সিলমোহর (ঐচ্ছিক)
          </legend>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">ডিজিটাল স্বাক্ষর</span>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showDigitalSignature}
                    onChange={(e) => update('showDigitalSignature', e.target.checked)}
                    className="w-4 h-4 accent-teal-700"
                  />
                  প্রিন্টে দেখান
                </label>
              </div>
              {draft.signatureDataUrl && (
                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2">
                  <img src={draft.signatureDataUrl} alt="স্বাক্ষর" className="h-10 object-contain" />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        signatureDataUrl: undefined,
                        showDigitalSignature: false,
                      }))
                    }
                    className="text-xs text-rose-600 hover:underline cursor-pointer"
                  >
                    সরান
                  </button>
                </div>
              )}
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                স্বাক্ষরের ছবি আপলোড
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) =>
                    handleImageUpload(e, 'signatureDataUrl', 'showDigitalSignature')
                  }
                  className="hidden"
                />
              </label>
            </div>

            <div className="rounded-xl border border-slate-200 p-4 space-y-3 bg-slate-50">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">অফিসিয়াল সিল</span>
                <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showDigitalSeal}
                    onChange={(e) => update('showDigitalSeal', e.target.checked)}
                    className="w-4 h-4 accent-teal-700"
                  />
                  প্রিন্টে দেখান
                </label>
              </div>
              {draft.sealDataUrl && (
                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2">
                  <img src={draft.sealDataUrl} alt="সিল" className="h-10 w-10 object-contain" />
                  <button
                    type="button"
                    onClick={() =>
                      setDraft((p) => ({
                        ...p,
                        sealDataUrl: undefined,
                        showDigitalSeal: false,
                      }))
                    }
                    className="text-xs text-rose-600 hover:underline cursor-pointer"
                  >
                    সরান
                  </button>
                </div>
              )}
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                <Upload className="w-3.5 h-3.5" />
                সিলের ছবি আপলোড
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => handleImageUpload(e, 'sealDataUrl', 'showDigitalSeal')}
                  className="hidden"
                />
              </label>
            </div>
          </div>
        </fieldset>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 border-t border-slate-200 bg-slate-50">
        <button
          type="button"
          onClick={() => setDraft(DEFAULT_OFFICE_SETTINGS)}
          className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          ডিফল্ট (৫নং বাউসা)
        </button>
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] px-5 py-2 text-xs font-bold text-white hover:bg-[#16a085] cursor-pointer"
        >
          <Save className="w-4 h-4" />
          সেটিংস সংরক্ষণ করুন
        </button>
      </div>
    </form>
  );
};
