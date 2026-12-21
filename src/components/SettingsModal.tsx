import React, { useState } from 'react';
import { RotateCcw, Save, Upload, X } from 'lucide-react';
import { DEFAULT_OFFICE_SETTINGS } from '../data/templates';
import type { OfficeSettings } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';

interface SettingsModalProps {
  isOpen: boolean;
  settings: OfficeSettings;
  onClose: () => void;
  onSave: (next: OfficeSettings) => void;
}

const inputClass =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600/20';

const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<OfficeSettings>(settings);

  if (!isOpen) return null;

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
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4 no-print">
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[92vh] sm:max-h-[90vh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">কার্যালয় ও স্বাক্ষর সেটিংস</h2>
            <p className="text-xs text-slate-500">
              সকল সনদের ডিফল্ট ইউনিয়ন পরিষদ, স্বাক্ষরকারী ও সিল/স্বাক্ষরের ছবি নির্ধারণ করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-5">
          {/* Union Details */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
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
              <label className={labelClass}>ইউনিয়ন পরিষদের নাম</label>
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
              <label className={labelClass}>উপজেলা / থানা</label>
              <input
                type="text"
                value={draft.upazila}
                onChange={(e) => update('upazila', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>জেলা</label>
              <input
                type="text"
                value={draft.district}
                onChange={(e) => update('district', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Signatory */}
          <div className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>স্বাক্ষরকারীর নাম</label>
              <input
                type="text"
                value={draft.signatoryName}
                onChange={(e) => update('signatoryName', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>প্রাথমিক পদবী</label>
              <input
                type="text"
                value={draft.signatoryTitle}
                onChange={(e) => update('signatoryTitle', e.target.value)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>অতিরিক্ত পদবী (ঐচ্ছিক)</label>
              <input
                type="text"
                value={draft.signatorySubtitle}
                onChange={(e) => update('signatorySubtitle', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Numbering & QR */}
          <div className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelClass}>পরবর্তী সনদ নং (ওয়ারিশ/পারিবারিক)</label>
              <input
                type="text"
                value={draft.nextCertificateNo}
                onChange={(e) => update('nextCertificateNo', e.target.value, true)}
                className={inputClass}
              />
            </div>
            <div>
              <label className={labelClass}>পরবর্তী অনুসন্ধান কোড (প্রত্যয়ন)</label>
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
                type="text"
                value={draft.verifyBaseUrl}
                onChange={(e) => update('verifyBaseUrl', e.target.value)}
                className={inputClass}
              />
            </div>
          </div>

          {/* Digital Signature & Seal Upload */}
          <div className="border-t border-slate-200 pt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 bg-slate-50/70">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">ডিজিটাল স্বাক্ষর (ঐচ্ছিক)</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showDigitalSignature}
                    onChange={(e) => update('showDigitalSignature', e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600"
                  />
                  প্রিন্টে দেখান
                </label>
              </div>
              {draft.signatureDataUrl ? (
                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2">
                  <img
                    src={draft.signatureDataUrl}
                    alt="স্বাক্ষর"
                    className="h-10 object-contain"
                  />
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
              ) : (
                <div className="text-[11px] text-slate-500">
                  স্বাক্ষর আপলোড না করলে প্রিন্টের পর কলমে স্বাক্ষরের জন্য ফাঁকা জায়গা থাকবে।
                </div>
              )}
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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

            <div className="rounded-xl border border-slate-200 p-3.5 space-y-2.5 bg-slate-50/70">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-slate-800">অফিসিয়াল সিল (ঐচ্ছিক)</span>
                <label className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={draft.showDigitalSeal}
                    onChange={(e) => update('showDigitalSeal', e.target.checked)}
                    className="rounded border-slate-300 text-emerald-600"
                  />
                  প্রিন্টে দেখান
                </label>
              </div>
              {draft.sealDataUrl ? (
                <div className="flex items-center justify-between bg-white border border-slate-200 rounded-lg p-2">
                  <img
                    src={draft.sealDataUrl}
                    alt="সিল"
                    className="h-10 w-10 object-contain"
                  />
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
              ) : (
                <div className="text-[11px] text-slate-500">
                  সিল আপলোড না করলে প্রিন্টের পর বাস্তব সিলমোহর দেওয়ার জন্য ফাঁকা জায়গা থাকবে।
                </div>
              )}
              <label className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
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
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_OFFICE_SETTINGS)}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            ডিফল্ট (৫নং বাউসা) ফিরিয়ে আনুন
          </button>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="rounded-lg border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" />
              সংরক্ষণ করুন
            </button>
          </div>
        </div>
      </form>
    </div>
  );
};
