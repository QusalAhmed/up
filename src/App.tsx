import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  CheckCircle2,
  ChevronRight,
  Edit3,
  Eye,
  FileText,
  History,
  Maximize2,
  Menu,
  Palette,
  Printer,
  Save,
  Settings,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { CertificateForm } from './components/CertificateForm';
import { CertificatePreview } from './components/CertificatePreview';
import { HistoryModal } from './components/HistoryModal';
import { SettingsModal } from './components/SettingsModal';
import { TemplateDrawer } from './components/TemplateDrawer';
import {
  createEmptyFields,
  createSampleFields,
  getTemplateMeta,
} from './data/templates';
import type {
  CertificateFields,
  OfficeSettings,
  PrintColorMode,
  SavedCertificateRecord,
  TemplateId,
} from './types/certificate';
import { incrementBengaliNumber, toBengaliDigits } from './utils/bengali';
import {
  createBackupJson,
  loadCertificateHistory,
  loadOfficeSettings,
  parseBackupJson,
  saveCertificateHistory,
  saveOfficeSettings,
} from './utils/storage';

type DraftMap = Record<TemplateId, CertificateFields>;
type MobileTab = 'form' | 'preview';

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

function buildInitialDrafts(settings: OfficeSettings): DraftMap {
  return {
    warish: createSampleFields('warish'),
    'same-person': createSampleFields('same-person'),
    citizenship: createEmptyFields('citizenship', settings),
    character: createEmptyFields('character', settings),
    death: createEmptyFields('death', settings),
    unmarried: createEmptyFields('unmarried', settings),
    income: createEmptyFields('income', settings),
    family: createEmptyFields('family', settings),
  };
}

export function App() {
  const [settings, setSettings] = useState<OfficeSettings>(() => loadOfficeSettings());
  const [history, setHistory] = useState<SavedCertificateRecord[]>(() =>
    loadCertificateHistory()
  );
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('warish');
  const [drafts, setDrafts] = useState<DraftMap>(() =>
    buildInitialDrafts(loadOfficeSettings())
  );
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<PrintColorMode>('color');
  const [mobileTab, setMobileTab] = useState<MobileTab>('form');

  // Responsive auto-fit + manual zoom state
  const [zoomMode, setZoomMode] = useState<'auto' | 'manual'>('auto');
  const [manualZoom, setManualZoom] = useState<number>(0.78);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [paperSize, setPaperSize] = useState<{ width: number; height: number }>({
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [toastPaused, setToastPaused] = useState(false);

  const drawerId = useId();
  const toastTimerRef = useRef<number | null>(null);
  const toastPopoverRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const paperWrapperRef = useRef<HTMLDivElement>(null);

  const currentFields = drafts[activeTemplate];
  const currentMeta = useMemo(() => getTemplateMeta(activeTemplate), [activeTemplate]);
  const isAnyModalOpen = isDrawerOpen || isHistoryOpen || isSettingsOpen;

  useEffect(() => {
    saveOfficeSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCertificateHistory(history);
  }, [history]);

  // Measure preview container width & A4 paper height for responsive scaling
  useEffect(() => {
    const containerEl = previewContainerRef.current;
    const paperEl = paperWrapperRef.current;
    if (!containerEl && !paperEl) return;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        if (entry.target === containerEl) {
          const w = entry.contentRect.width;
          if (w > 0) setContainerWidth(w);
        } else if (entry.target === paperEl) {
          const el = entry.target as HTMLElement;
          if (el.offsetWidth > 0 && el.offsetHeight > 0) {
            setPaperSize({
              width: el.offsetWidth,
              height: el.offsetHeight,
            });
          }
        }
      }
    });

    if (containerEl) observer.observe(containerEl);
    if (paperEl) observer.observe(paperEl);
    return () => observer.disconnect();
  }, [mobileTab, activeTemplate]);

  // Manage popover="manual" toast visibility + auto-dismiss pause on focus/hover
  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    const el = toastPopoverRef.current;
    if (el && 'hidePopover' in el && el.matches(':popover-open')) {
      try {
        el.hidePopover();
      } catch {
        // Ignore if not open
      }
    }
    setToast(null);
  }, []);

  useEffect(() => {
    const el = toastPopoverRef.current;
    if (!el) return;

    if (toast && !isAnyModalOpen) {
      if ('showPopover' in el && !el.matches(':popover-open')) {
        try {
          el.showPopover();
        } catch {
          // Fallback handled by class
        }
      }
      if (!toastPaused) {
        if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
        toastTimerRef.current = window.setTimeout(dismissToast, 3600);
      }
    } else if ('hidePopover' in el && el.matches(':popover-open')) {
      try {
        el.hidePopover();
      } catch {
        // Ignore
      }
    }

    return () => {
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    };
  }, [toast, toastPaused, isAnyModalOpen, dismissToast]);

  const showToast = (msg: string) => {
    setToast(msg);
    setToastPaused(false);
    // Announce via native ariaNotify if supported
    const nav = document as unknown as { ariaNotify?: (text: string) => void };
    if (typeof nav.ariaNotify === 'function') {
      nav.ariaNotify(msg);
    }
  };

  const autoZoom = useMemo(() => {
    const padding = containerWidth < 520 ? 20 : 40;
    const available = Math.max(240, containerWidth - padding);
    const ratio = available / paperSize.width;
    return Math.min(0.95, Math.max(0.32, +ratio.toFixed(3)));
  }, [containerWidth, paperSize.width]);

  const effectiveZoom = zoomMode === 'auto' ? autoZoom : manualZoom;

  const handleTemplateSelect = (id: TemplateId) => {
    setActiveTemplate(id);
    setActiveRecordId(null);
  };

  const handleFieldsChange = (next: CertificateFields) => {
    setDrafts((prev) => ({ ...prev, [activeTemplate]: next }));
  };

  const handleFillSample = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeTemplate]: createSampleFields(activeTemplate),
    }));
    setActiveRecordId(null);
    showToast('নমুনা তথ্য লোড করা হয়েছে');
  };

  const handleResetForm = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeTemplate]: createEmptyFields(activeTemplate, settings),
    }));
    setActiveRecordId(null);
    showToast('নতুন খালি ফর্ম প্রস্তুত');
  };

  const persistCurrentRecord = (silent = false): SavedCertificateRecord | null => {
    if (!currentFields.applicantName.trim()) {
      if (!silent) showToast('সংরক্ষণের জন্য কমপক্ষে আবেদনকারীর নাম লিখুন');
      return null;
    }

    const now = new Date().toISOString();
    if (activeRecordId) {
      let updated: SavedCertificateRecord | null = null;
      setHistory((prev) =>
        prev.map((rec) => {
          if (rec.id !== activeRecordId) return rec;
          updated = {
            ...rec,
            templateId: activeTemplate,
            updatedAt: now,
            certificateNo: currentFields.certificateNo,
            applicantName: currentFields.applicantName,
            issueDate: currentFields.issueDate,
            fields: currentFields,
          };
          return updated;
        })
      );
      if (!silent) showToast('সনদ তথ্য হালনাগাদ ও সংরক্ষিত হয়েছে');
      return updated;
    }

    const newRecord: SavedCertificateRecord = {
      id: crypto.randomUUID(),
      templateId: activeTemplate,
      createdAt: now,
      updatedAt: now,
      certificateNo: currentFields.certificateNo,
      applicantName: currentFields.applicantName,
      issueDate: currentFields.issueDate,
      fields: currentFields,
    };

    setHistory((prev) => [newRecord, ...prev]);
    setActiveRecordId(newRecord.id);

    if (currentMeta.usesSearchCode) {
      if (currentFields.certificateNo === settings.nextSearchCode) {
        setSettings((prev) => ({
          ...prev,
          nextSearchCode: incrementBengaliNumber(prev.nextSearchCode),
        }));
      }
    } else if (currentFields.certificateNo === settings.nextCertificateNo) {
      setSettings((prev) => ({
        ...prev,
        nextCertificateNo: incrementBengaliNumber(prev.nextCertificateNo),
      }));
    }

    if (!silent) showToast('সনদটি সংরক্ষিত তালিকায় যুক্ত হয়েছে');
    return newRecord;
  };

  const handlePrintPdf = () => {
    if (currentFields.applicantName.trim()) {
      persistCurrentRecord(true);
    }
    const prevTitle = document.title;
    const safeName = (currentFields.applicantName || 'সনদ')
      .trim()
      .replace(/[\\/:*?"<>|]/g, '');
    const safeNo = (currentFields.certificateNo || '')
      .trim()
      .replace(/[\\/:*?"<>|]/g, '');
    document.title = `${currentMeta.shortTitle}${safeNo ? `-${safeNo}` : ''}-${safeName}`;

    window.print();
    window.setTimeout(() => {
      document.title = prevTitle;
    }, 500);
  };

  const handleLoadRecord = (record: SavedCertificateRecord) => {
    setActiveTemplate(record.templateId);
    setDrafts((prev) => ({ ...prev, [record.templateId]: record.fields }));
    setActiveRecordId(record.id);
    setIsHistoryOpen(false);
    showToast(`"${record.applicantName}"-এর সনদ লোড হয়েছে`);
  };

  const handleDuplicateRecord = (record: SavedCertificateRecord) => {
    const meta = getTemplateMeta(record.templateId);
    const nextNo = meta.usesSearchCode
      ? settings.nextSearchCode
      : settings.nextCertificateNo;
    setActiveTemplate(record.templateId);
    setDrafts((prev) => ({
      ...prev,
      [record.templateId]: {
        ...record.fields,
        certificateNo: nextNo,
      },
    }));
    setActiveRecordId(null);
    setIsHistoryOpen(false);
    showToast(`নতুন নম্বর (${nextNo}) সহ কপি তৈরি হয়েছে`);
  };

  const handleDeleteRecord = (id: string) => {
    setHistory((prev) => prev.filter((r) => r.id !== id));
    if (activeRecordId === id) setActiveRecordId(null);
    showToast('সনদটি তালিকা থেকে মুছে ফেলা হয়েছে');
  };

  const handleExportBackup = () => {
    const json = createBackupJson(settings, history);
    const blob = new Blob([json], { type: 'application/json;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `up-sanad-backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    showToast('ব্যাকআপ ফাইল ডাউনলোড হয়েছে');
  };

  const handleImportBackup = (jsonText: string) => {
    const payload = parseBackupJson(jsonText);
    setSettings(payload.settings);
    setHistory(payload.history);
    setIsHistoryOpen(false);
    showToast(
      `ব্যাকআপ ইমপোর্ট সফল (${toBengaliDigits(payload.history.length)}টি সনদ)`
    );
  };

  const handleZoomStep = (delta: number) => {
    const base = zoomMode === 'auto' ? autoZoom : manualZoom;
    const next = Math.min(1.15, Math.max(0.32, +(base + delta).toFixed(2)));
    setZoomMode('manual');
    setManualZoom(next);
  };

  const isBlankDraft = !currentFields.applicantName.trim() && !currentFields.fatherOrHusbandName.trim();

  return (
    <div className="min-h-screen flex flex-col bg-slate-100 text-slate-900 pb-20 lg:pb-0">
      {/* Top Action Bar */}
      <header className="no-print sticky top-0 z-30 bg-white/95 backdrop-blur-xs border-b border-slate-200 shadow-2xs">
        <div className="max-w-[1680px] mx-auto px-3 sm:px-5 py-2 sm:py-2.5 flex flex-wrap items-center justify-between gap-2 sm:gap-3">
          {/* Brand + Slidebar Menu Trigger */}
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setIsDrawerOpen(true)}
              aria-expanded={isDrawerOpen}
              aria-controls={drawerId}
              className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50/80 hover:bg-emerald-100 px-2.5 sm:px-3 py-2 text-xs font-bold text-emerald-900 transition cursor-pointer shrink-0"
              aria-label="আবেদন ও সনদ স্লাইডবার খুলুন"
            >
              <Menu className="w-4 h-4 text-emerald-700 shrink-0" aria-hidden="true" />
              <span className="hidden xs:inline sm:inline">সনদসমূহ</span>
              <span className="hidden md:inline-flex items-center gap-0.5 rounded-lg bg-white border border-emerald-200 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                {currentMeta.shortTitle}
                <ChevronRight className="w-3 h-3 text-emerald-600" aria-hidden="true" />
              </span>
            </button>

            <div className="flex items-center gap-2 min-w-0">
              <div className="hidden sm:flex w-8 h-8 shrink-0 rounded-xl bg-gradient-to-br from-emerald-700 to-teal-700 text-white items-center justify-center shadow-xs">
                <FileText className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <h1 className="text-sm sm:text-base font-bold text-slate-900 leading-tight truncate">
                  ইউনিয়ন পরিষদ সনদ স্টুডিও
                </h1>
                <p className="text-[11px] text-slate-500 truncate">
                  {settings.unionName}, {settings.upazila}
                </p>
              </div>
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap items-center gap-1.5 sm:gap-2">
            {/* Color Mode Toggle (Desktop lg+) */}
            <div
              role="group"
              aria-label="প্রিন্টের রঙের ধরন"
              className="hidden lg:inline-flex rounded-xl border border-slate-200 bg-slate-100/80 p-0.5"
            >
              <button
                type="button"
                aria-pressed={colorMode === 'color'}
                onClick={() => setColorMode('color')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  colorMode === 'color'
                    ? 'bg-white text-emerald-700 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                <Palette className="w-3.5 h-3.5" aria-hidden="true" />
                মূল রঙিন
              </button>
              <button
                type="button"
                aria-pressed={colorMode === 'bw'}
                onClick={() => setColorMode('bw')}
                className={`inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition cursor-pointer ${
                  colorMode === 'bw'
                    ? 'bg-white text-slate-900 shadow-2xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                সাদা-কালো প্রিন্ট
              </button>
            </div>

            <button
              type="button"
              onClick={() => setIsHistoryOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              title="সংরক্ষিত তালিকা"
            >
              <History className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline lg:hidden">তালিকা</span>
              <span className="hidden lg:inline">সংরক্ষিত তালিকা</span>
              <span className="inline-flex items-center justify-center rounded-full bg-emerald-50 border border-emerald-200 px-1.5 py-0.5 text-[10px] font-bold text-emerald-800">
                {toBengaliDigits(history.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-2.5 sm:px-3 py-1.5 sm:py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 transition cursor-pointer"
              title="কার্যালয় সেটিংস"
            >
              <Settings className="w-4 h-4 text-slate-600 shrink-0" aria-hidden="true" />
              <span className="hidden sm:inline lg:hidden">সেটিংস</span>
              <span className="hidden lg:inline">কার্যালয় সেটিংস</span>
            </button>

            <button
              type="button"
              onClick={() => persistCurrentRecord(false)}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-800 hover:bg-emerald-100 transition cursor-pointer"
            >
              <Save className="w-4 h-4" aria-hidden="true" />
              <span className="lg:hidden">সংরক্ষণ</span>
              <span className="hidden lg:inline">সংরক্ষণ করুন</span>
            </button>

            <button
              type="button"
              onClick={handlePrintPdf}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-xl bg-emerald-700 px-3.5 lg:px-4 py-2 text-xs font-bold text-white hover:bg-emerald-800 shadow-xs transition cursor-pointer"
            >
              <Printer className="w-4 h-4" aria-hidden="true" />
              প্রিন্ট / পিডিএফ (A4)
            </button>
          </div>
        </div>

        {/* Mobile / Tablet View Switcher (< lg) */}
        <div className="lg:hidden border-t border-slate-200 bg-white px-3 py-2 flex items-center justify-between gap-2">
          <div className="grid grid-cols-2 flex-1 rounded-xl bg-slate-100 p-1">
            <button
              type="button"
              aria-pressed={mobileTab === 'form'}
              onClick={() => setMobileTab('form')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                mobileTab === 'form'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-slate-600'
              }`}
            >
              <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
              তথ্য পূরণ
            </button>
            <button
              type="button"
              aria-pressed={mobileTab === 'preview'}
              onClick={() => setMobileTab('preview')}
              className={`inline-flex items-center justify-center gap-1.5 rounded-lg py-1.5 text-xs font-bold transition cursor-pointer ${
                mobileTab === 'preview'
                  ? 'bg-white text-emerald-700 shadow-2xs'
                  : 'text-slate-600'
              }`}
            >
              <Eye className="w-3.5 h-3.5" aria-hidden="true" />
              লাইভ প্রিভিউ (A4)
            </button>
          </div>

          <button
            type="button"
            onClick={() => setColorMode((m) => (m === 'color' ? 'bw' : 'color'))}
            className="lg:hidden shrink-0 inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-[11px] font-semibold text-slate-700 cursor-pointer"
            title="রঙিন / সাদা-কালো প্রিন্ট মোড"
          >
            <Palette className="w-3.5 h-3.5 text-emerald-700" aria-hidden="true" />
            {colorMode === 'color' ? 'রঙিন' : 'সাদা-কালো'}
          </button>
        </div>
      </header>

      {/* Main Split Workspace */}
      <main className="flex-1 max-w-[1680px] w-full mx-auto grid grid-cols-1 lg:grid-cols-12 gap-0 lg:gap-5 lg:p-5 print-only-container">
        {/* Left Form Panel */}
        <section
          className={`no-print lg:col-span-5 xl:col-span-4 bg-slate-50 lg:bg-white lg:rounded-2xl border-b lg:border border-slate-200 shadow-xs p-3.5 sm:p-5 lg:self-start ${
            mobileTab === 'form' ? 'block' : 'hidden lg:block'
          }`}
        >
          <CertificateForm
            templateId={activeTemplate}
            fields={currentFields}
            settings={settings}
            onChange={handleFieldsChange}
            onFillSample={handleFillSample}
            onReset={handleResetForm}
            onSave={() => persistCurrentRecord(false)}
            onPrint={handlePrintPdf}
            onOpenDrawer={() => setIsDrawerOpen(true)}
          />
        </section>

        {/* Right Live A4 Preview & Print Target */}
        <section
          ref={previewContainerRef}
          className={`lg:col-span-7 xl:col-span-8 flex-col items-center lg:rounded-2xl lg:border lg:border-slate-200/80 preview-desk-bg print-only-container ${
            mobileTab === 'preview' ? 'flex' : 'hidden lg:flex'
          }`}
        >
          {/* Preview Studio Toolbar */}
          <div className="no-print w-full flex flex-wrap items-center justify-between gap-2 px-3 sm:px-5 py-2.5 border-b border-slate-200/70 bg-white/80 backdrop-blur-xs lg:rounded-t-2xl">
            <div className="flex items-center gap-2 min-w-0">
              <span className="text-xs font-bold text-slate-800 truncate">
                {currentMeta.title}
              </span>
              <span className="hidden sm:inline-flex items-center rounded-md bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                A4 (২১০×২৯৭ মিমি)
              </span>
            </div>

            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-xl px-2 py-1 shadow-2xs ml-auto">
              <button
                type="button"
                onClick={() => handleZoomStep(-0.08)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="প্রিভিউ ছোট করুন"
              >
                <ZoomOut className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <span className="text-xs font-semibold text-slate-700 min-w-[40px] text-center">
                {toBengaliDigits(Math.round(effectiveZoom * 100))}%
              </span>
              <button
                type="button"
                onClick={() => handleZoomStep(0.08)}
                className="p-1 rounded-lg hover:bg-slate-100 text-slate-600 cursor-pointer"
                aria-label="প্রিভিউ বড় করুন"
              >
                <ZoomIn className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => setZoomMode('auto')}
                className={`ml-1 inline-flex items-center gap-1 rounded-lg px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                  zoomMode === 'auto'
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
                title="স্ক্রিন অনুযায়ী অটো-ফিট"
              >
                <Maximize2 className="w-3 h-3" aria-hidden="true" />
                ফিট
              </button>
              <button
                type="button"
                onClick={() => {
                  setZoomMode('manual');
                  setManualZoom(1);
                }}
                className={`hidden sm:inline-flex rounded-lg px-2 py-0.5 text-[11px] font-semibold transition cursor-pointer ${
                  zoomMode === 'manual' && manualZoom === 1
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                ১০০%
              </button>
            </div>
          </div>

          {/* Gentle Prompt when Template is Empty */}
          {isBlankDraft && (
            <div className="no-print mx-3 mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/95 border border-emerald-200 px-3.5 py-1.5 shadow-xs text-xs text-slate-700">
              <span>ফর্মটি এখনো খালি — তথ্য লিখুন অথবা নমুনা দেখে নিন:</span>
              <button
                type="button"
                onClick={handleFillSample}
                className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                নমুনা ভরুন
              </button>
            </div>
          )}

          {/* Responsive Scaled A4 Container */}
          <div className="w-full overflow-x-auto flex justify-center px-2 sm:px-4 py-5 pb-10 print-only-container">
            <div
              className="relative shrink-0 shadow-2xl ring-1 ring-slate-900/10 rounded-xs bg-white print-reset-box"
              style={{
                width: `${Math.round(paperSize.width * effectiveZoom)}px`,
                height: `${Math.round(paperSize.height * effectiveZoom)}px`,
              }}
            >
              <div
                ref={paperWrapperRef}
                className="origin-top-left print-reset-box"
                style={{
                  width: `${paperSize.width}px`,
                  transform: `scale(${effectiveZoom})`,
                }}
              >
                <CertificatePreview
                  templateId={activeTemplate}
                  fields={currentFields}
                  settings={settings}
                  colorMode={colorMode}
                />
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* Mobile Sticky Bottom Action Bar (< sm) */}
      <div className="no-print sm:hidden fixed bottom-0 inset-x-0 z-30 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-3 py-2 flex items-center gap-2 shadow-lg">
        <button
          type="button"
          onClick={() => persistCurrentRecord(false)}
          className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-emerald-600 bg-emerald-50 py-2.5 text-xs font-bold text-emerald-800 cursor-pointer"
        >
          <Save className="w-4 h-4" aria-hidden="true" />
          সংরক্ষণ
        </button>
        <button
          type="button"
          onClick={handlePrintPdf}
          className="flex-[1.4] inline-flex items-center justify-center gap-1.5 rounded-xl bg-emerald-700 py-2.5 text-xs font-bold text-white shadow-xs cursor-pointer"
        >
          <Printer className="w-4 h-4" aria-hidden="true" />
          প্রিন্ট / পিডিএফ (A4)
        </button>
      </div>

      {/* Top-Layer Slide-Out Template Drawer */}
      <TemplateDrawer
        drawerId={drawerId}
        isOpen={isDrawerOpen}
        activeTemplate={activeTemplate}
        settings={settings}
        onSelectTemplate={handleTemplateSelect}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Native <dialog> Modals */}
      <HistoryModal
        isOpen={isHistoryOpen}
        records={history}
        onClose={() => setIsHistoryOpen(false)}
        onLoadRecord={handleLoadRecord}
        onDuplicateRecord={handleDuplicateRecord}
        onDeleteRecord={handleDeleteRecord}
        onExportBackup={handleExportBackup}
        onImportBackup={handleImportBackup}
      />

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onClose={() => setIsSettingsOpen(false)}
        onSave={(next) => {
          setSettings(next);
          showToast('কার্যালয় সেটিংস সংরক্ষিত হয়েছে');
        }}
      />

      {/* Accessible Top-Layer Popover Toast Notification Region */}
      <div role="region" aria-label="বিজ্ঞপ্তি" className="no-print">
        <div
          ref={toastPopoverRef}
          {...({ popover: 'manual' } as Record<string, string>)}
          onMouseEnter={() => setToastPaused(true)}
          onMouseLeave={() => setToastPaused(false)}
          onFocus={() => setToastPaused(true)}
          onBlur={() => setToastPaused(false)}
          className={`toast-popover ${toast && !isAnyModalOpen ? 'toast-open-fallback' : ''}`}
        >
          {toast && !isAnyModalOpen && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-slate-900 text-white px-4 py-3 text-xs font-semibold shadow-xl border border-slate-700">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2
                  className="w-4 h-4 text-emerald-400 shrink-0"
                  aria-hidden="true"
                />
                <span>{toast}</span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                className="rounded-lg p-1 text-slate-300 hover:bg-slate-800 hover:text-white transition cursor-pointer shrink-0"
                aria-label="বিজ্ঞপ্তি বন্ধ করুন"
              >
                <X className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </div>
          )}
        </div>
        {/* Fallback live region for assistive tech without ariaNotify */}
        <p className="visually-hidden" aria-live="polite">
          {toast && !isAnyModalOpen ? toast : ''}
        </p>
      </div>
    </div>
  );
}

export default App;
