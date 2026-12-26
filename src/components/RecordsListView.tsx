import React, { useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Copy,
  Download,
  Edit3,
  Eye,
  FileUp,
  Plus,
  Search,
  Trash2,
} from 'lucide-react';
import { CERTIFICATE_TEMPLATES, getTemplateMeta } from '../data/templates';
import type { SavedCertificateRecord, TemplateId } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';

interface RecordsListViewProps {
  records: SavedCertificateRecord[];
  onCreateNew: () => void;
  onViewPrint: (record: SavedCertificateRecord) => void;
  onEditRecord: (record: SavedCertificateRecord) => void;
  onDuplicateRecord: (record: SavedCertificateRecord) => void;
  onDeleteRecord: (id: string) => void;
  onExportBackup: () => void;
  onImportBackup: (jsonText: string) => void;
}

const PAGE_SIZE = 10;

export const RecordsListView: React.FC<RecordsListViewProps> = ({
  records,
  onCreateNew,
  onViewPrint,
  onEditRecord,
  onDuplicateRecord,
  onDeleteRecord,
  onExportBackup,
  onImportBackup,
}) => {
  const [query, setQuery] = useState('');
  const [filterTemplate, setFilterTemplate] = useState<TemplateId | 'all'>('all');
  const [page, setPage] = useState(1);
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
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
        rec.fields.village.toLowerCase().includes(q) ||
        rec.fields.fatherOrHusbandName.toLowerCase().includes(q) ||
        rec.issueDate.toLowerCase().includes(q)
      );
    });
  }, [records, query, filterTemplate]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paged = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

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
    <div className="space-y-4">
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5 space-y-4">
        {/* Header Row */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold text-slate-900">
              সকল সনদ ও আবেদনের তালিকা ({toBengaliDigits(records.length)}টি)
            </h2>
            <p className="text-xs text-slate-500">
              সংরক্ষিত যেকোনো সনদ দেখুন, প্রিন্ট করুন, সম্পাদনা করুন বা নতুন নম্বরে কপি করুন।
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onCreateNew}
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] px-3.5 py-2 text-xs font-bold text-white hover:bg-[#16a085] transition cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              নিউ যোগ
            </button>
            <button
              type="button"
              onClick={onExportBackup}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              ব্যাকআপ ডাউনলোড
            </button>
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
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

        {/* Search & Filter Row */}
        <search className="flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="নাম / পিতা-স্বামী / গ্রাম / সনদ নং দিয়ে খুঁজুন..."
              className="studio-control w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-sm text-slate-900 focus:border-teal-600 focus:outline-none"
            />
          </div>
          <select
            value={filterTemplate}
            onChange={(e) => {
              setFilterTemplate(e.target.value as TemplateId | 'all');
              setPage(1);
            }}
            className="studio-control rounded-lg border border-slate-300 px-3 py-2 text-sm bg-white text-slate-800 focus:border-teal-600 focus:outline-none"
          >
            <option value="all">সকল সনদ ধরন</option>
            {CERTIFICATE_TEMPLATES.map((tpl) => (
              <option key={tpl.id} value={tpl.id}>
                {tpl.shortTitle}
              </option>
            ))}
          </select>
        </search>

        {importError && (
          <div
            role="alert"
            className="rounded-lg bg-rose-50 border border-rose-200 px-3 py-2 text-xs text-rose-700"
          >
            {importError}
          </div>
        )}

        {/* Data Table with Prottoyon-style #38414a Dark Header */}
        <div className="overflow-x-auto rounded-lg border border-slate-200">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[#38414a] text-white">
                <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap">সনদ / কোড নং</th>
                <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap">ধরন</th>
                <th className="px-2.5 py-2.5 font-semibold">নাম / প্রতিষ্ঠান</th>
                <th className="px-2.5 py-2.5 font-semibold hidden xl:table-cell">পিতা / স্বামী</th>
                <th className="px-2.5 py-2.5 font-semibold hidden 2xl:table-cell">গ্রাম ও ওয়ার্ড</th>
                <th className="px-2.5 py-2.5 font-semibold whitespace-nowrap">তারিখ</th>
                <th className="px-2.5 py-2.5 font-semibold text-right whitespace-nowrap">কর্ম</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 bg-white">
              {paged.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-slate-500 text-sm">
                    {records.length === 0
                      ? 'এখনো কোনো সনদ সংরক্ষণ করা হয়নি। যেকোনো ফর্ম পূরণ করে "সংরক্ষণ করুন" চাপুন।'
                      : 'আপনার অনুসন্ধানের সাথে মিলে এমন কোনো সনদ পাওয়া যায়নি।'}
                  </td>
                </tr>
              ) : (
                paged.map((rec) => {
                  const meta = getTemplateMeta(rec.templateId);
                  const isConfirming = confirmDeleteId === rec.id;
                  return (
                    <tr key={rec.id} className="hover:bg-slate-50/80 transition">
                      <td className="px-2.5 py-2.5 font-bold text-slate-900 whitespace-nowrap">
                        {rec.certificateNo || '---'}
                      </td>
                      <td className="px-2.5 py-2.5 whitespace-nowrap">
                        <span className="inline-flex items-center rounded-md bg-indigo-50 border border-indigo-100 px-2 py-0.5 text-[11px] font-semibold text-indigo-700">
                          {meta.shortTitle}
                        </span>
                      </td>
                      <td className="px-2.5 py-2.5 font-semibold text-slate-900 min-w-[140px]">
                        <div>{rec.applicantName || 'নামবিহীন'}</div>
                        {rec.fields.trade?.organizationName && (
                          <div className="text-[11px] text-slate-500 font-normal">
                            {rec.fields.trade.organizationName}
                          </div>
                        )}
                      </td>
                      <td className="px-2.5 py-2.5 text-slate-700 hidden xl:table-cell">
                        {rec.fields.fatherOrHusbandName || '---'}
                      </td>
                      <td className="px-2.5 py-2.5 text-slate-600 hidden 2xl:table-cell">
                        {rec.fields.village || '---'}
                        {rec.fields.wardNo ? `, ওয়ার্ড ${rec.fields.wardNo}` : ''}
                      </td>
                      <td className="px-2.5 py-2.5 text-slate-600 whitespace-nowrap">
                        {rec.issueDate || '---'}
                      </td>
                      <td className="px-2.5 py-2.5 text-right whitespace-nowrap">
                        {isConfirming ? (
                          <div className="inline-flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteRecord(rec.id);
                                setConfirmDeleteId(null);
                              }}
                              className="rounded bg-rose-600 px-2.5 py-1 text-xs font-semibold text-white hover:bg-rose-700 cursor-pointer"
                            >
                              নিশ্চিত মুছুন
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="rounded border border-slate-300 bg-white px-2 py-1 text-xs font-semibold text-slate-700 cursor-pointer"
                            >
                              বাতিল
                            </button>
                          </div>
                        ) : (
                          <div className="inline-flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => onViewPrint(rec)}
                              className="inline-flex items-center gap-1 rounded bg-[#00acc1] px-2.5 py-1 text-xs font-semibold text-white hover:bg-[#008fa1] cursor-pointer"
                              title="দেখুন ও প্রিন্ট করুন"
                            >
                              <Eye className="w-3.5 h-3.5" />
                              দেখুন
                            </button>
                            <button
                              type="button"
                              onClick={() => onEditRecord(rec)}
                              className="inline-flex items-center gap-1 rounded bg-amber-500 px-2.5 py-1 text-xs font-semibold text-white hover:bg-amber-600 cursor-pointer"
                              title="এডিট করুন"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                              এডিট
                            </button>
                            <button
                              type="button"
                              onClick={() => onDuplicateRecord(rec)}
                              className="inline-flex items-center rounded border border-slate-300 bg-white p-1.5 text-slate-700 hover:bg-slate-100 cursor-pointer"
                              title="নতুন নম্বরে কপি করুন"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(rec.id)}
                              className="inline-flex items-center rounded border border-rose-200 bg-rose-50 p-1.5 text-rose-600 hover:bg-rose-100 cursor-pointer"
                              title="মুছে ফেলুন"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-1 text-xs text-slate-600">
            <span>
              পৃষ্ঠা {toBengaliDigits(safePage)} / {toBengaliDigits(totalPages)} (মোট{' '}
              {toBengaliDigits(filtered.length)}টি)
            </span>
            <div className="inline-flex items-center gap-1.5">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                পূর্ববর্তী
              </button>
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                className="inline-flex items-center gap-1 rounded border border-slate-300 bg-white px-2.5 py-1 font-semibold disabled:opacity-40 cursor-pointer"
              >
                পরবর্তী
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
