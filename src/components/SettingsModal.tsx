import React, { useEffect, useId, useRef, useState } from 'react';
import { RotateCcw, Save, Upload, X } from 'lucide-react';
import { DEFAULT_OFFICE_SETTINGS } from '../data/templates';
import type { OfficeSettings } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';
import { attachLightDismissFallback, closeDialogSmoothly } from '../utils/dialog';

interface SettingsModalProps {
  isOpen: boolean;
  settings: OfficeSettings;
  onClose: () => void;
  onSave: (next: OfficeSettings) => void;
}

const inputClass =
  'studio-control w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-emerald-600 focus:outline-none';

const labelClass = 'block text-xs font-semibold text-slate-700 mb-1';

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  settings,
  onClose,
  onSave,
}) => {
  const [draft, setDraft] = useState<OfficeSettings>(settings);
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const baseId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (isOpen) {
      setDraft(settings);
      if (!dialog.open) dialog.showModal();
    } else if (dialog.open) {
      void closeDialogSmoothly(dialog);
    }
  }, [isOpen, settings]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    const handleCancel = (e: Event) => {
      e.preventDefault();
      void closeDialogSmoothly(dialog);
    };

    const handleClose = () => {
      dialog.returnValue = '';
      onClose();
    };

    const cleanupLightDismiss = attachLightDismissFallback(dialog, () => {
      void closeDialogSmoothly(dialog);
    });

    dialog.addEventListener('cancel', handleCancel);
    dialog.addEventListener('close', handleClose);
    return () => {
      dialog.removeEventListener('cancel', handleCancel);
      dialog.removeEventListener('close', handleClose);
      cleanupLightDismiss();
    };
  }, [onClose]);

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

  const requestClose = () => {
    const dialog = dialogRef.current;
    if (dialog?.open) {
      void closeDialogSmoothly(dialog);
    } else {
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(draft);
    requestClose();
  };

  return (
    <dialog
      ref={dialogRef}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="modern-dialog w-full max-w-2xl no-print"
    >
      <form
        onSubmit={handleSubmit}
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-h-[90dvh] flex flex-col overflow-hidden"
      >
        <div className="flex items-center justify-between gap-3 px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h1 id={titleId} className="text-base sm:text-lg font-bold text-slate-900">
              কার্যালয় ও স্বাক্ষর সেটিংস
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              সকল সনদের ডিফল্ট ইউনিয়ন পরিষদ, স্বাক্ষরকারী ও সিল/স্বাক্ষরের ছবি নির্ধারণ করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={requestClose}
            className="rounded-xl p-2 text-slate-500 hover:bg-slate-200 hover:text-slate-800 transition cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 sm:p-6 space-y-6">
          {/* Union Details */}
          <fieldset className="space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              কার্যালয়ের ঠিকানা ও শিরোনাম
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div className="sm:col-span-2">
                <label htmlFor={`${baseId}-govt`} className={labelClass}>
                  সরকারি শিরোনাম
                </label>
                <input
                  id={`${baseId}-govt`}
                  name="govtHeader"
                  type="text"
                  autoFocus
                  value={draft.govtHeader}
                  onChange={(e) => update('govtHeader', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-union`} className={labelClass}>
                  ইউনিয়ন পরিষদের নাম
                </label>
                <input
                  id={`${baseId}-union`}
                  name="unionName"
                  type="text"
                  value={draft.unionName}
                  onChange={(e) => update('unionName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-post`} className={labelClass}>
                  ডাকঘর ও কোড
                </label>
                <input
                  id={`${baseId}-post`}
                  name="postOffice"
                  type="text"
                  value={draft.postOffice}
                  onChange={(e) => update('postOffice', e.target.value, true)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-upazila`} className={labelClass}>
                  উপজেলা / থানা
                </label>
                <input
                  id={`${baseId}-upazila`}
                  name="upazila"
                  type="text"
                  value={draft.upazila}
                  onChange={(e) => update('upazila', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-district`} className={labelClass}>
                  জেলা
                </label>
                <input
                  id={`${baseId}-district`}
                  name="district"
                  type="text"
                  value={draft.district}
                  onChange={(e) => update('district', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Signatory */}
          <fieldset className="border-t border-slate-200 pt-5 space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              স্বাক্ষরকারীর তথ্য
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor={`${baseId}-sig-name`} className={labelClass}>
                  স্বাক্ষরকারীর নাম
                </label>
                <input
                  id={`${baseId}-sig-name`}
                  name="signatoryName"
                  type="text"
                  value={draft.signatoryName}
                  onChange={(e) => update('signatoryName', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-sig-title`} className={labelClass}>
                  প্রাথমিক পদবী
                </label>
                <input
                  id={`${baseId}-sig-title`}
                  name="signatoryTitle"
                  type="text"
                  value={draft.signatoryTitle}
                  onChange={(e) => update('signatoryTitle', e.target.value)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-sig-sub`} className={labelClass}>
                  অতিরিক্ত পদবী (ঐচ্ছিক)
                </label>
                <input
                  id={`${baseId}-sig-sub`}
                  name="signatorySubtitle"
                  type="text"
                  value={draft.signatorySubtitle}
                  onChange={(e) => update('signatorySubtitle', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Numbering & QR */}
          <fieldset className="border-t border-slate-200 pt-5 space-y-3">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
              স্বয়ংক্রিয় নম্বর ও QR যাচাই লিংক
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label htmlFor={`${baseId}-next-cert`} className={labelClass}>
                  পরবর্তী সনদ নং
                </label>
                <input
                  id={`${baseId}-next-cert`}
                  name="nextCertificateNo"
                  type="text"
                  inputMode="numeric"
                  value={draft.nextCertificateNo}
                  onChange={(e) => update('nextCertificateNo', e.target.value, true)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-next-search`} className={labelClass}>
                  পরবর্তী অনুসন্ধান কোড
                </label>
                <input
                  id={`${baseId}-next-search`}
                  name="nextSearchCode"
                  type="text"
                  inputMode="numeric"
                  value={draft.nextSearchCode}
                  onChange={(e) => update('nextSearchCode', e.target.value, true)}
                  className={inputClass}
                />
              </div>
              <div>
                <label htmlFor={`${baseId}-verify-url`} className={labelClass}>
                  QR যাচাই মূল ঠিকানা (URL)
                </label>
                <input
                  id={`${baseId}-verify-url`}
                  name="verifyBaseUrl"
                  type="url"
                  autoCapitalize="none"
                  autoCorrect="off"
                  spellCheck={false}
                  value={draft.verifyBaseUrl}
                  onChange={(e) => update('verifyBaseUrl', e.target.value)}
                  className={inputClass}
                />
              </div>
            </div>
          </fieldset>

          {/* Digital Signature & Seal Upload */}
          <fieldset className="border-t border-slate-200 pt-5">
            <legend className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3">
              ডিজিটাল স্বাক্ষর ও সিলমোহর (ঐচ্ছিক)
            </legend>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">ডিজিটাল স্বাক্ষর</span>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showDigitalSignature}
                      onChange={(e) => update('showDigitalSignature', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-400 accent-emerald-700"
                    />
                    প্রিন্টে দেখান
                  </label>
                </div>
                {draft.signatureDataUrl ? (
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2.5">
                    <img
                      src={draft.signatureDataUrl}
                      alt="আপলোডকৃত স্বাক্ষর"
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
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      সরান
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    আপলোড না করলে প্রিন্টের পর কলমে স্বাক্ষরের জন্য ফাঁকা জায়গা থাকবে।
                  </p>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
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

              <div className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/70">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-slate-800">অফিসিয়াল সিল</span>
                  <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={draft.showDigitalSeal}
                      onChange={(e) => update('showDigitalSeal', e.target.checked)}
                      className="w-4 h-4 rounded border-slate-400 accent-emerald-700"
                    />
                    প্রিন্টে দেখান
                  </label>
                </div>
                {draft.sealDataUrl ? (
                  <div className="flex items-center justify-between bg-white border border-slate-200 rounded-xl p-2.5">
                    <img
                      src={draft.sealDataUrl}
                      alt="আপলোডকৃত সিল"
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
                      className="text-xs font-semibold text-rose-600 hover:underline cursor-pointer"
                    >
                      সরান
                    </button>
                  </div>
                ) : (
                  <p className="text-[11px] text-slate-500 leading-relaxed">
                    আপলোড না করলে প্রিন্টের পর বাস্তব সিলমোহর দেওয়ার জন্য ফাঁকা জায়গা থাকবে।
                  </p>
                )}
                <label className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer">
                  <Upload className="w-3.5 h-3.5" aria-hidden="true" />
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

        <div className="flex flex-wrap items-center justify-between gap-2 px-4 sm:px-6 py-3.5 sm:py-4 border-t border-slate-200 bg-slate-50">
          <button
            type="button"
            onClick={() => setDraft(DEFAULT_OFFICE_SETTINGS)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
            ডিফল্ট (৫নং বাউসা)
          </button>
          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={requestClose}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 transition cursor-pointer"
            >
              বাতিল
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-800 transition cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" aria-hidden="true" />
              সংরক্ষণ করুন
            </button>
          </div>
        </div>
      </form>
    </dialog>
  );
};
