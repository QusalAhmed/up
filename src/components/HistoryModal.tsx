import React, { useMemo, useRef, useState } from 'react';
import {
  Copy,
  Download,
  FileUp,
  FolderOpen,
  Search,
  Trash2,
  X,
} from 'lucide-react';
import { CERTIFICATE_TEMPLATES, getTemplateMeta } from '../data/templates';
import type { SavedCertificateRecord, TemplateId } from '../types/certificate';
import { formatBengaliTimestamp, toBengaliDigits } from '../utils/bengali';

interface HistoryModalProps {
  isOpen: boolean;
  records: SavedCertificateRecord[];
  onClose: () => void;
  onLoadRecord: (record: SavedCertificateRecord) => void;
  onDuplicateRecord: (record: SavedCertificateRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  isOpen,
  records,
  onClose,
  onLoadRecord,
  onDuplicateRecord,
  onDeleteRecord,
  onExportBackup,
  onImportBackup,
}) => {
  const [query, setQuery] = useState('');
  const [filterTemplate, setFilterTemplate] = useState<TemplateId | 'all'>('all');
  const [importError, setImportError] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return records.filter((rec) => {
      if (filterTemplate !== 'all' && rec.templateId !== filterTemplate) return false;
      if (!q) return true;
      return (
        rec.applicantName.toLowerCase().includes(q) ||
        rec.certificateNo.toLowerCase().includes(q) ||
        rec.issueDate.toLowerCase().includes(q)
      );
    });
  }, [records, query, filterTemplate]);

  if (!isOpen) return null;

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImportError('');
    try {
      const text = await file.text();
      onImportBackup(text);
    } catch {
      setImportError('ব্যাকআপ ফাইলটি পড়া যায়নি বা ফরম্যাট সঠিক নয়।');
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-xs p-2 sm:p-4 no-print">
      <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-4xl max-h-[92vh] sm:max-h-[88vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-4 sm:px-6 py-3.5 sm:py-4 border-b border-slate-200 bg-slate-50">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              সংরক্ষিত সনদের তালিকা ({toBengaliDigits(records.length)}টি)
            </h2>
            <p className="text-xs text-slate-500">
              পূর্বের তৈরি সনদ খুঁজুন, পুনরায় প্রিন্ট করুন অথবা নতুন নম্বরে কপি করুন।
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 hover:bg-slate-200 transition cursor-pointer"
            aria-label="বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Search & Backup Bar */}
        <div className="px-4 sm:px-6 py-3 border-b border-slate-200 flex flex-wrap items-center gap-2.5 sm:gap-3 bg-white">
          <div className="relative flex-1 min-w-[200px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="নাম বা সনদ নং দিয়ে খুঁজুন..."
              className="w-full rounded-lg border border-slate-300 pl-9 pr-3 py-1.5 text-sm focus:border-emerald-600 focus:outline-none"
            />
          </div>
          <select
            value={filterTemplate}
            onChange={(e) => setFilterTemplate(e.target.value as TemplateId | 'all')}
            className="rounded-lg border border-slate-300 px-3 py-1.5 text-sm bg-white focus:border-emerald-600 focus:outline-none"
          >
            <option value="all">সকল সনদ ধরন</option>
            {CERTIFICATE_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.shortTitle}
              </option>
            ))}
          </select>

          <div className="flex items-center gap-2 ml-auto">
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              ব্যাকআপ ডাউনলোড
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <FileUp className="w-3.5 h-3.5" />
              ব্যাকআপ ইমপোর্ট
            </button>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>
        </div>

        {importError && (
          <div className="mx-6 mt-3 rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700">
            {importError}
          </div>
        )}

        {/* List */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6">
          {filtered.length === 0 ? (
            <div className="text-center py-12 text-slate-500 text-sm">
              {records.length === 0
                ? 'এখনো কোনো সনদ সংরক্ষণ করা হয়নি। সনদ পূরণ করে "সংরক্ষণ করুন" বা "প্রিন্ট / পিডিএফ" চাপুন।'
                : 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো সনদ পাওয়া যায়নি।'}
            </div>
          ) : (
            <div className="space-y-2.5">
              {filtered.map((rec) => {
                const meta = getTemplateMeta(rec.templateId);
                return (
                  <div
                    key={rec.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 p-3.5 hover:border-emerald-300 hover:bg-emerald-50/20 transition"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="inline-flex items-center rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-bold text-slate-700">
                          {meta.shortTitle}
                        </span>
                        <span className="text-xs font-semibold text-emerald-700">
                          {meta.numberLabel}: {rec.certificateNo || '---'}
                        </span>
                        <span className="text-xs text-slate-500">
                          তারিখ: {rec.issueDate || '---'}
                        </span>
                      </div>
                      <div className="font-bold text-slate-900 mt-1 truncate">
                        {rec.applicantName || 'নামবিহীন সনদ'}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">
                        সর্বশেষ হালনাগাদ: {formatBengaliTimestamp(rec.updatedAt)}
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onLoadRecord(rec)}
                        className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-emerald-700 transition cursor-pointer"
                      >
                        <FolderOpen className="w-3.5 h-3.5" />
                        খুলুন ও প্রিন্ট
                      </button>
                      <button
                        type="button"
                        onClick={() => onDuplicateRecord(rec)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
                        title="নতুন সনদ নম্বরে কপি করুন"
                      >
                        <Copy className="w-3.5 h-3.5" />
                        কপি
                      </button>
                      <button
                        type="button"
                        onClick={() => onDeleteRecord(rec.id)}
                        className="inline-flex items-center rounded-lg border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 transition cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
