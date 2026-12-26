import React, { useState } from 'react';
import { CheckCircle2, Printer, Search, ShieldCheck, XCircle } from 'lucide-react';
import { getTemplateMeta } from '../data/templates';
import type { SavedCertificateRecord } from '../types/certificate';
import { toAsciiDigits, toBengaliDigits } from '../utils/bengali';

interface VerifyViewProps {
  records: SavedCertificateRecord[];
  onOpenPrintSheet: (record: SavedCertificateRecord) => void;
}

const VERIFY_GROUPS = [
  { id: 'trade-licence', title: 'ট্রেড লাইসেন্স যাচাই', placeholder: 'লাইসেন্স নং লিখুন' },
  { id: 'warish', title: 'ওয়ারিশ সনদ যাচাই', placeholder: 'সনদ নং লিখুন' },
  { id: 'citizenship', title: 'নাগরিক সনদ যাচাই', placeholder: 'কোড নং লিখুন' },
  { id: 'citizenship-en', title: 'নাগরিক সনদ (English)', placeholder: 'Tracking No' },
  { id: 'unmarried', title: 'অবিবাহিত সনদ যাচাই', placeholder: 'কোড নং লিখুন' },
  { id: 'character', title: 'চারিত্রিক সনদ যাচাই', placeholder: 'কোড নং লিখুন' },
];

export const VerifyView: React.FC<VerifyViewProps> = ({ records, onOpenPrintSheet }) => {
  const [inputs, setInputs] = useState<Record<string, string>>({});
  const [globalQuery, setGlobalQuery] = useState('');
  const [searchedCode, setSearchedCode] = useState<string | null>(null);
  const [matchedRecord, setMatchedRecord] = useState<SavedCertificateRecord | null>(null);

  const runVerify = (rawCode: string, preferredTemplate?: string) => {
    const clean = rawCode.trim();
    if (!clean) return;
    const ascii = toAsciiDigits(clean).toLowerCase();
    const bn = toBengaliDigits(clean).toLowerCase();

    const found =
      records.find((r) => {
        const recNo = r.certificateNo.trim().toLowerCase();
        const recAscii = toAsciiDigits(recNo);
        const matchesNo = recNo === clean.toLowerCase() || recNo === bn || recAscii === ascii;
        if (!matchesNo) return false;
        if (preferredTemplate && r.templateId !== preferredTemplate) return false;
        return true;
      }) ??
      records.find((r) => {
        const recNo = r.certificateNo.trim().toLowerCase();
        return (
          recNo === clean.toLowerCase() ||
          recNo === bn ||
          toAsciiDigits(recNo) === ascii
        );
      }) ??
      null;

    setSearchedCode(clean);
    setMatchedRecord(found);
  };

  return (
    <div className="space-y-5">
      {/* Quick Global Lookup Banner */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-5 space-y-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-lg bg-indigo-50 text-indigo-600 flex items-center justify-center">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              সনদ ও প্রত্যয়নপত্র যাচাই (Verification)
            </h2>
            <p className="text-xs text-slate-500">
              সংরক্ষিত তালিকা থেকে সনদ নং বা অনুসন্ধান কোড দিয়ে সনদের সত্যতা যাচাই করুন।
            </p>
          </div>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            runVerify(globalQuery);
          }}
          className="flex flex-wrap gap-2"
        >
          <input
            type="text"
            value={globalQuery}
            onChange={(e) => setGlobalQuery(e.target.value)}
            placeholder="যেকোনো সনদ নং / অনুসন্ধান কোড নং লিখুন (যেমনঃ ৩৩৫৩ বা 3353)..."
            className="studio-control flex-1 min-w-[220px] rounded-lg border border-slate-300 px-3.5 py-2 text-sm focus:border-teal-600 focus:outline-none"
          />
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] px-5 py-2 text-xs font-bold text-white hover:bg-[#16a085] cursor-pointer"
          >
            <Search className="w-4 h-4" />
            যাচাই করুন
          </button>
        </form>
      </div>

      {/* 6 Verification Cards (Matching Prottoyon 6 Verify Boxes) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {VERIFY_GROUPS.map((g) => (
          <form
            key={g.id}
            onSubmit={(e) => {
              e.preventDefault();
              runVerify(inputs[g.id] ?? '', g.id);
            }}
            className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 space-y-2.5"
          >
            <div className="text-xs font-bold text-slate-800">{g.title}</div>
            <div className="flex gap-2">
              <input
                type="text"
                value={inputs[g.id] ?? ''}
                onChange={(e) =>
                  setInputs((prev) => ({ ...prev, [g.id]: e.target.value }))
                }
                placeholder={g.placeholder}
                className="flex-1 min-w-0 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-indigo-500 focus:outline-none"
              />
              <button
                type="submit"
                className="shrink-0 rounded-lg bg-[#5b5be6] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#4949cc] cursor-pointer"
              >
                Submit
              </button>
            </div>
          </form>
        ))}
      </div>

      {/* Verification Result */}
      {searchedCode !== null && (
        <div
          className={`rounded-xl border p-5 shadow-xs ${
            matchedRecord
              ? 'bg-emerald-50/70 border-emerald-200'
              : 'bg-rose-50/70 border-rose-200'
          }`}
        >
          {matchedRecord ? (
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <CheckCircle2 className="w-6 h-6 text-emerald-700 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <div className="text-sm font-bold text-emerald-900">
                    যাচাই সফল — বৈধ সনদ পাওয়া গেছে
                  </div>
                  <div className="text-xs text-slate-700">
                    <span className="font-semibold">ধরন:</span>{' '}
                    {getTemplateMeta(matchedRecord.templateId).title} &bull;{' '}
                    <span className="font-semibold">নম্বর:</span>{' '}
                    {matchedRecord.certificateNo} &bull;{' '}
                    <span className="font-semibold">ইস্যু তারিখ:</span>{' '}
                    {matchedRecord.issueDate}
                  </div>
                  <div className="text-sm font-bold text-slate-900">
                    নাম: {matchedRecord.applicantName} (পিতা/স্বামী:{' '}
                    {matchedRecord.fields.fatherOrHusbandName || '---'})
                  </div>
                </div>
              </div>
              <button
                type="button"
                onClick={() => onOpenPrintSheet(matchedRecord)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#00acc1] px-4 py-2 text-xs font-bold text-white hover:bg-[#008fa1] cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                সনদ দেখুন ও প্রিন্ট
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-3 text-rose-800">
              <XCircle className="w-6 h-6 shrink-0" />
              <div>
                <div className="text-sm font-bold">
                  "{searchedCode}" নম্বরের কোনো সনদ সংরক্ষিত তালিকায় পাওয়া যায়নি
                </div>
                <p className="text-xs text-rose-700 mt-0.5">
                  সনদ তৈরি করার সময় "সংরক্ষণ করুন" বাটনে ক্লিক করলে তা এখানে যাচাইযোগ্য হবে।
                </p>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
