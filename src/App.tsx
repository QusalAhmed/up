import { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Eye,
  FileText,
  FolderKanban,
  Globe,
  LayoutDashboard,
  Maximize2,
  Menu,
  Palette,
  Printer,
  RotateCcw,
  Save,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  User,
  X,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import govtSealUrl from '../asset/Government_Seal_of_Bangladesh.svg';
import { CertificatePreview } from './components/CertificatePreview';
import { ProfileView } from './components/ProfileView';
import { RecordsListView } from './components/RecordsListView';
import { TemplateDrawer, type AppView } from './components/TemplateDrawer';
import { VerifyView } from './components/VerifyView';
import {
  CERTIFICATE_TEMPLATES,
  createEmptyFields,
  createSampleFields,
  getTemplateMeta,
  TEMPLATE_CATEGORIES,
} from './data/templates';
import type {
  CertificateFields,
  OfficeSettings,
  PrintColorMode,
  SavedCertificateRecord,
  TemplateCategoryId,
  TemplateId,
} from './types/certificate';
import {
  incrementBengaliNumber,
  toAsciiDigits,
  toBengaliDigits,
  todayBengaliDate,
} from './utils/bengali';
import {
  createBackupJson,
  loadCertificateHistory,
  loadOfficeSettings,
  parseBackupJson,
  saveCertificateHistory,
  saveOfficeSettings,
} from './utils/storage';

type DraftMap = Record<string, CertificateFields>;

const A4_WIDTH_PX = 794;
const A4_HEIGHT_PX = 1123;

function buildInitialDrafts(settings: OfficeSettings): DraftMap {
  return {
    warish: createSampleFields('warish', settings),
    'same-person': createSampleFields('same-person', settings),
  };
}

export function App() {
  const [settings, setSettings] = useState<OfficeSettings>(() => loadOfficeSettings());
  const [history, setHistory] = useState<SavedCertificateRecord[]>(() =>
    loadCertificateHistory()
  );

  // Default to Prottoyon-style Dashboard Hub
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [activeTemplate, setActiveTemplate] = useState<TemplateId>('warish');
  const [drafts, setDrafts] = useState<DraftMap>(() =>
    buildInitialDrafts(loadOfficeSettings())
  );
  const [activeRecordId, setActiveRecordId] = useState<string | null>(null);
  const [colorMode, setColorMode] = useState<PrintColorMode>('color');

  // Sidebar state (desktop collapsible + submenu)
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [formsMenuOpen, setFormsMenuOpen] = useState(true);
  const [openCategory, setOpenCategory] = useState<TemplateCategoryId | null>('sonod');
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  // Search queries
  const [dashboardSearch, setDashboardSearch] = useState('');
  const [editorSearchNo, setEditorSearchNo] = useState('');

  // Responsive A4 preview zoom
  const [zoomMode, setZoomMode] = useState<'auto' | 'manual'>('auto');
  const [manualZoom, setManualZoom] = useState<number>(0.78);
  const [containerWidth, setContainerWidth] = useState<number>(640);
  const [paperSize, setPaperSize] = useState<{ width: number; height: number }>({
    width: A4_WIDTH_PX,
    height: A4_HEIGHT_PX,
  });

  // Top-layer toast
  const [toast, setToast] = useState<string | null>(null);
  const [toastPaused, setToastPaused] = useState(false);

  const drawerId = useId();
  const toastTimerRef = useRef<number | null>(null);
  const toastPopoverRef = useRef<HTMLDivElement>(null);
  const previewContainerRef = useRef<HTMLDivElement>(null);
  const paperWrapperRef = useRef<HTMLDivElement>(null);

  const currentFields = useMemo(
    () => drafts[activeTemplate] ?? createEmptyFields(activeTemplate, settings),
    [drafts, activeTemplate, settings]
  );
  const currentMeta = useMemo(() => getTemplateMeta(activeTemplate), [activeTemplate]);

  useEffect(() => {
    saveOfficeSettings(settings);
  }, [settings]);

  useEffect(() => {
    saveCertificateHistory(history);
  }, [history]);

  // Measure preview container width & A4 paper height for responsive scaling
  useEffect(() => {
    if (activeView !== 'editor') return;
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
  }, [activeView, activeTemplate, sidebarCollapsed]);

  const dismissToast = useCallback(() => {
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    const el = toastPopoverRef.current;
    if (el && 'hidePopover' in el && el.matches(':popover-open')) {
      try {
        el.hidePopover();
      } catch {
        // Ignore
      }
    }
    setToast(null);
  }, []);

  useEffect(() => {
    const el = toastPopoverRef.current;
    if (!el) return;
    if (toast && !isDrawerOpen) {
      if ('showPopover' in el && !el.matches(':popover-open')) {
        try {
          el.showPopover();
        } catch {
          // Fallback class handles display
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
  }, [toast, toastPaused, isDrawerOpen, dismissToast]);

  const showToast = (msg: string) => {
    setToast(msg);
    setToastPaused(false);
  };

  const autoZoom = useMemo(() => {
    const padding = containerWidth < 520 ? 20 : 40;
    const available = Math.max(240, containerWidth - padding);
    const ratio = available / paperSize.width;
    return Math.min(0.95, Math.max(0.32, +ratio.toFixed(3)));
  }, [containerWidth, paperSize.width]);

  const effectiveZoom = zoomMode === 'auto' ? autoZoom : manualZoom;

  const openTemplateInEditor = (id: TemplateId) => {
    setActiveTemplate(id);
    setActiveRecordId(null);
    setActiveView('editor');
    const meta = getTemplateMeta(id);
    setOpenCategory(meta.category);
  };

  const handleFieldsChange = (next: CertificateFields) => {
    setDrafts((prev) => ({ ...prev, [activeTemplate]: next }));
  };

  const handleFillSample = () => {
    setDrafts((prev) => ({
      ...prev,
      [activeTemplate]: createSampleFields(activeTemplate, settings),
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

  const handleInlineSearchByNo = (e: React.FormEvent) => {
    e.preventDefault();
    const raw = editorSearchNo.trim();
    if (!raw) return;
    const ascii = toAsciiDigits(raw).toLowerCase();
    const bn = toBengaliDigits(raw).toLowerCase();
    const found = history.find((r) => {
      const no = r.certificateNo.trim().toLowerCase();
      return no === raw.toLowerCase() || no === bn || toAsciiDigits(no) === ascii;
    });
    if (!found) {
      showToast(`"${raw}" নম্বরের কোনো সংরক্ষিত সনদ পাওয়া যায়নি`);
      return;
    }
    setActiveTemplate(found.templateId);
    setDrafts((prev) => ({ ...prev, [found.templateId]: found.fields }));
    setActiveRecordId(found.id);
    showToast(`"${found.applicantName}"-এর সনদ লোড হয়েছে`);
  };

  const handleEditRecord = (record: SavedCertificateRecord) => {
    setActiveTemplate(record.templateId);
    setDrafts((prev) => ({ ...prev, [record.templateId]: record.fields }));
    setActiveRecordId(record.id);
    setActiveView('editor');
  };

  const handleViewPrintSheet = (record: SavedCertificateRecord) => {
    setActiveTemplate(record.templateId);
    setDrafts((prev) => ({ ...prev, [record.templateId]: record.fields }));
    setActiveRecordId(record.id);
    setActiveView('print-sheet');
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
    setActiveView('editor');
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

  const handleHamburgerClick = () => {
    if (window.innerWidth >= 1024) {
      setSidebarCollapsed((c) => !c);
    } else {
      setIsDrawerOpen(true);
    }
  };

  const dashboardFilteredTemplates = useMemo(() => {
    const q = dashboardSearch.trim().toLowerCase();
    if (!q) return CERTIFICATE_TEMPLATES;
    return CERTIFICATE_TEMPLATES.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [dashboardSearch]);

  const isBlankDraft =
    !currentFields.applicantName.trim() && !currentFields.fatherOrHusbandName.trim();

  // Standalone Print Sheet View (Prottoyon /user/show-oarish-sonod/{id} style)
  if (activeView === 'print-sheet') {
    return (
      <div className="min-h-screen bg-slate-200 flex flex-col items-center">
        <div className="no-print sticky top-0 z-30 w-full bg-[#38414a] text-white shadow-md px-4 py-2.5">
          <div className="max-w-5xl mx-auto flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setActiveView('editor')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4" />
                ফর্মে ফিরুন
              </button>
              <button
                type="button"
                onClick={() => setActiveView('list')}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                সকল তালিকা
              </button>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {currentMeta.supportsEnglish && (
                <button
                  type="button"
                  onClick={() =>
                    handleFieldsChange({
                      ...currentFields,
                      language: currentFields.language === 'en' ? 'bn' : 'en',
                    })
                  }
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] hover:bg-[#16a085] px-3 py-1.5 text-xs font-bold cursor-pointer"
                >
                  <Globe className="w-3.5 h-3.5" />
                  {currentFields.language === 'en' ? 'বাংলা দেখুন' : 'Show English'}
                </button>
              )}
              <button
                type="button"
                onClick={() => setColorMode((m) => (m === 'color' ? 'bw' : 'color'))}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold cursor-pointer"
              >
                <Palette className="w-3.5 h-3.5" />
                {colorMode === 'color' ? 'রঙিন মোড' : 'সাদা-কালো মোড'}
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#1abc9c] hover:bg-[#16a085] px-4 py-1.5 text-xs font-bold cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                Print Now / এখনই প্রিন্ট করুন
              </button>
            </div>
          </div>
        </div>

        <div className="py-6 px-2 sm:px-4 overflow-x-auto w-full flex justify-center print-only-container">
          <div className="shadow-2xl bg-white print-reset-box">
            <CertificatePreview
              templateId={activeTemplate}
              fields={currentFields}
              settings={settings}
              colorMode={colorMode}
            />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f6f8] text-slate-900 pb-16 lg:pb-0">
      {/* Prottoyon-style #38414a Dark Slate Topbar */}
      <header className="no-print sticky top-0 z-30 bg-[#38414a] text-white shadow-sm">
        <div className="px-3 sm:px-5 h-[58px] flex items-center justify-between gap-2 sm:gap-4">
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={handleHamburgerClick}
              aria-controls={drawerId}
              aria-label="সাইডবার মেনু টগল করুন"
              className="rounded-lg p-2 text-slate-200 hover:bg-white/10 hover:text-white transition cursor-pointer shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>

            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className="flex items-center gap-2.5 min-w-0 text-left cursor-pointer"
            >
              <img
                src={govtSealUrl}
                alt=""
                className="w-8 h-8 rounded-full bg-white p-0.5 object-contain shrink-0"
              />
              <div className="min-w-0">
                <div className="text-sm sm:text-base font-bold leading-tight truncate text-white">
                  অনলাইন প্রত্যয়নপত্র ও সনদ সেবা
                </div>
                <div className="text-[11px] text-slate-300 truncate">
                  {settings.unionName}, {settings.upazila}, {settings.district}
                </div>
              </div>
            </button>
          </div>

          {/* Right Topbar Controls */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setColorMode((m) => (m === 'color' ? 'bw' : 'color'))}
              className="hidden md:inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
              title="প্রিন্ট কালার মোড পরিবর্তন"
            >
              <Palette className="w-3.5 h-3.5 text-[#1abc9c]" />
              {colorMode === 'color' ? 'মূল রঙিন' : 'সাদা-কালো'}
            </button>

            {activeView === 'editor' && currentMeta.supportsEnglish && (
              <button
                type="button"
                onClick={() =>
                  handleFieldsChange({
                    ...currentFields,
                    language: currentFields.language === 'en' ? 'bn' : 'en',
                  })
                }
                className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#1abc9c] hover:bg-[#16a085] px-3 py-1.5 text-xs font-bold text-white transition cursor-pointer"
              >
                <Globe className="w-3.5 h-3.5" />
                {currentFields.language === 'en' ? 'বাংলা' : 'English'}
              </button>
            )}

            <button
              type="button"
              onClick={() => setActiveView('list')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
            >
              <FolderKanban className="w-4 h-4 text-[#1abc9c]" />
              <span className="hidden sm:inline">তালিকা</span>
              <span className="rounded-full bg-[#1abc9c] px-1.5 py-0.5 text-[10px] font-bold text-white">
                {toBengaliDigits(history.length)}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className="inline-flex items-center gap-1.5 rounded-lg bg-white/10 hover:bg-white/20 px-2.5 sm:px-3 py-1.5 text-xs font-semibold text-white transition cursor-pointer"
              title="কার্যালয় প্রোফাইল ও সেটিংস"
            >
              <User className="w-4 h-4 text-slate-200" />
              <span className="hidden sm:inline">প্রোফাইল</span>
            </button>
          </div>
        </div>
      </header>

      {/* Body with Collapsible White Left Sidebar + Cool-Gray Main Area */}
      <div className="flex-1 flex min-w-0 print-only-container">
        {/* Desktop Persistent Left Sidebar (lg+) */}
        <aside
          aria-label="প্রধান সাইডবার"
          className={`no-print hidden lg:flex flex-col bg-white border-r border-slate-200 shrink-0 transition-all duration-200 ${
            sidebarCollapsed ? 'w-[68px]' : 'w-[252px]'
          }`}
        >
          {/* Sidebar Office Card */}
          <div className="p-4 border-b border-slate-100 flex flex-col items-center text-center">
            <img
              src={govtSealUrl}
              alt=""
              className={`object-contain rounded-full border border-slate-200 p-0.5 ${
                sidebarCollapsed ? 'w-9 h-9' : 'w-12 h-12 mb-2'
              }`}
            />
            {!sidebarCollapsed && (
              <>
                <div className="text-xs font-bold text-slate-900 leading-snug">
                  {settings.unionName}
                </div>
                <div className="text-[11px] text-slate-500 mt-0.5">
                  {settings.upazila}, {settings.district}
                </div>
              </>
            )}
          </div>

          {/* Sidebar Nav Items */}
          <nav className="flex-1 overflow-y-auto p-2.5 space-y-1">
            <button
              type="button"
              onClick={() => setActiveView('dashboard')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                activeView === 'dashboard'
                  ? 'bg-[#e6faf5] text-[#0d9488]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="ড্যাশবোর্ড"
            >
              <LayoutDashboard className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>ড্যাশবোর্ড</span>}
            </button>

            {/* Expandable Forms Submenu (metismenu style) */}
            <div>
              <button
                type="button"
                onClick={() => {
                  if (sidebarCollapsed) {
                    setSidebarCollapsed(false);
                    setFormsMenuOpen(true);
                  } else {
                    setFormsMenuOpen((o) => !o);
                  }
                }}
                className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                  activeView === 'editor'
                    ? 'bg-[#e6faf5] text-[#0d9488]'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
                title="ফর্ম ও সনদসমূহ"
              >
                <span className="inline-flex items-center gap-2.5 min-w-0">
                  <FileText className="w-4 h-4 shrink-0" />
                  {!sidebarCollapsed && (
                    <span>ফর্ম ({toBengaliDigits(CERTIFICATE_TEMPLATES.length)})</span>
                  )}
                </span>
                {!sidebarCollapsed &&
                  (formsMenuOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0" />
                  ))}
              </button>

              {!sidebarCollapsed && formsMenuOpen && (
                <div className="mt-1 pl-2 space-y-1">
                  {TEMPLATE_CATEGORIES.map((cat) => {
                    const catItems = CERTIFICATE_TEMPLATES.filter((t) => t.category === cat.id);
                    const catOpen = openCategory === cat.id;
                    return (
                      <div key={cat.id}>
                        <button
                          type="button"
                          onClick={() =>
                            setOpenCategory((prev) => (prev === cat.id ? null : cat.id))
                          }
                          className="w-full flex items-center justify-between rounded-md px-2.5 py-1.5 text-[11px] font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <span>{cat.title}</span>
                          <span className="text-[10px] text-slate-400">
                            {toBengaliDigits(catItems.length)}
                          </span>
                        </button>
                        {catOpen && (
                          <div className="pl-2.5 space-y-0.5 border-l border-slate-200 ml-2 my-1">
                            {catItems.map((tpl) => {
                              const isCurr =
                                activeView === 'editor' && activeTemplate === tpl.id;
                              return (
                                <button
                                  key={tpl.id}
                                  type="button"
                                  onClick={() => openTemplateInEditor(tpl.id)}
                                  className={`w-full text-left rounded-md px-2 py-1.5 text-[11.5px] font-medium truncate transition cursor-pointer ${
                                    isCurr
                                      ? 'text-[#0d9488] font-bold bg-[#e6faf5]'
                                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
                                  }`}
                                >
                                  {tpl.shortTitle}
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={() => setActiveView('list')}
              className={`w-full flex items-center justify-between gap-2 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                activeView === 'list'
                  ? 'bg-[#e6faf5] text-[#0d9488]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="সকল সনদের তালিকা"
            >
              <span className="inline-flex items-center gap-2.5">
                <FolderKanban className="w-4 h-4 shrink-0" />
                {!sidebarCollapsed && <span>সংরক্ষিত তালিকা</span>}
              </span>
              {!sidebarCollapsed && (
                <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold text-slate-700">
                  {toBengaliDigits(history.length)}
                </span>
              )}
            </button>

            <button
              type="button"
              onClick={() => setActiveView('verify')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                activeView === 'verify'
                  ? 'bg-[#e6faf5] text-[#0d9488]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="সনদ যাচাই"
            >
              <ShieldCheck className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>সনদ যাচাই (Verify)</span>}
            </button>

            <button
              type="button"
              onClick={() => setActiveView('profile')}
              className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs font-bold transition cursor-pointer ${
                activeView === 'profile'
                  ? 'bg-[#e6faf5] text-[#0d9488]'
                  : 'text-slate-700 hover:bg-slate-100'
              }`}
              title="কার্যালয় প্রোফাইল ও সেটিংস"
            >
              <Settings className="w-4 h-4 shrink-0" />
              {!sidebarCollapsed && <span>সেটিংস / প্রোফাইল</span>}
            </button>
          </nav>
        </aside>

        {/* Main Workspace Content */}
        <main className="flex-1 min-w-0 p-3 sm:p-5 print-only-container">
          {/* VIEW 1: Prottoyon-style 6-Category Dashboard Hub */}
          {activeView === 'dashboard' && (
            <div className="max-w-[1440px] mx-auto space-y-5">
              {/* Top Summary & Search Card */}
              <div className="bg-white rounded-xl border border-slate-200 shadow-xs p-4 sm:p-5 flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h1 className="text-base sm:text-lg font-bold text-slate-900">
                    {settings.unionName} — অনলাইন সনদ ও আবেদন ড্যাশবোর্ড
                  </h1>
                  <p className="text-xs text-[#1abc9c] font-semibold mt-0.5">
                    মোট {toBengaliDigits(CERTIFICATE_TEMPLATES.length)}টি আবেদন ও সনদ ফর্ম সক্রিয় রয়েছে &bull; সংরক্ষিত সনদঃ{' '}
                    {toBengaliDigits(history.length)}টি
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
                  <div className="relative flex-1 sm:w-72">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="search"
                      value={dashboardSearch}
                      onChange={(e) => setDashboardSearch(e.target.value)}
                      placeholder="যেকোনো সনদ বা আবেদন খুঁজুন..."
                      className="studio-control w-full rounded-lg border border-slate-300 pl-9 pr-3 py-2 text-xs sm:text-sm focus:border-teal-600 focus:outline-none"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => setActiveView('verify')}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-[#00acc1] px-3.5 py-2.5 text-xs font-bold text-white hover:bg-[#008fa1] cursor-pointer"
                  >
                    <ShieldCheck className="w-4 h-4" />
                    সনদ যাচাই
                  </button>
                </div>
              </div>

              {/* 3-Column x 2-Row Card Grid (Matching Prottoyon Dashboard) */}
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                {TEMPLATE_CATEGORIES.map((cat) => {
                  const items = dashboardFilteredTemplates.filter(
                    (t) => t.category === cat.id
                  );
                  if (items.length === 0 && dashboardSearch.trim()) return null;
                  return (
                    <section
                      key={cat.id}
                      className="bg-white rounded-xl border border-slate-200 shadow-xs flex flex-col overflow-hidden"
                    >
                      <div className="px-4 py-3.5 border-b border-slate-100 text-center bg-slate-50/70">
                        <h2 className="text-sm font-bold text-slate-800">
                          {cat.title} ({toBengaliDigits(items.length)})
                        </h2>
                        <p className="text-[11px] text-slate-500 mt-0.5 truncate">
                          {cat.subtitle}
                        </p>
                      </div>
                      <div className="p-4 space-y-2 max-h-[380px] overflow-y-auto">
                        {items.map((tpl) => (
                          <button
                            key={tpl.id}
                            type="button"
                            onClick={() => openTemplateInEditor(tpl.id)}
                            className="w-full rounded-lg bg-[#5b5be6] hover:bg-[#4949cc] text-white font-semibold text-xs sm:text-[13px] py-2.5 px-3 text-center shadow-2xs transition cursor-pointer"
                          >
                            {tpl.shortTitle}
                          </button>
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            </div>
          )}

          {/* VIEW 2: Direct Inline WYSIWYG A4 Template Editor */}
          {activeView === 'editor' && (
            <div className="max-w-[1280px] mx-auto space-y-3.5 pb-20 print-only-container">
              {/* Prottoyon-style Inline Search + List + Back Top Bar */}
              <div className="no-print bg-white rounded-xl border border-slate-200 shadow-xs p-3 flex flex-wrap items-center justify-between gap-2.5">
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveView('dashboard')}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    ড্যাশবোর্ড
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('list')}
                    className="inline-flex items-center gap-1 rounded-lg bg-[#00acc1] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#008fa1] cursor-pointer"
                  >
                    <FolderKanban className="w-3.5 h-3.5" />
                    তালিকা
                  </button>
                  <button
                    type="button"
                    onClick={() => setActiveView('print-sheet')}
                    className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#5b5be6] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#4949cc] cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    বড় প্রিন্ট ভিউ
                  </button>
                </div>

                <form
                  onSubmit={handleInlineSearchByNo}
                  className="flex flex-1 sm:flex-initial items-center gap-2 min-w-[240px]"
                >
                  <input
                    type="text"
                    value={editorSearchNo}
                    onChange={(e) => setEditorSearchNo(e.target.value)}
                    placeholder={`${currentMeta.numberLabel} লিখে খুঁজুন...`}
                    className="flex-1 sm:w-52 rounded-lg border border-slate-300 px-3 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
                  />
                  <button
                    type="submit"
                    className="shrink-0 rounded-lg bg-[#1abc9c] px-3 py-1.5 text-xs font-bold text-white hover:bg-[#16a085] cursor-pointer"
                  >
                    অনুসন্ধান করুন
                  </button>
                </form>
              </div>

              {/* Direct-Editable A4 Canvas */}
              <section
                ref={previewContainerRef}
                className="flex flex-col items-center rounded-xl border border-slate-200/90 preview-desk-bg print-only-container"
              >
                {/* Sticky Editor Toolbar inside Canvas (sticky on tablet/desktop) */}
                <div className="no-print md:sticky md:top-[57px] z-20 w-full flex flex-wrap items-center justify-between gap-2 px-3 sm:px-4 py-2.5 border-b border-slate-200/80 bg-white/95 backdrop-blur-xs rounded-t-xl">
                  <div className="flex flex-wrap items-center gap-2 min-w-0">
                    <span className="text-xs sm:text-sm font-bold text-slate-800 truncate">
                      {currentMeta.title}
                    </span>
                    <span className="hidden md:inline-flex items-center rounded bg-slate-100 border border-slate-200 px-2 py-0.5 text-[10px] font-semibold text-slate-600">
                      A4 (২১০×২৯৭ মিমি)
                    </span>

                    {currentMeta.supportsApplicationMode && (
                      <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                        <button
                          type="button"
                          onClick={() =>
                            handleFieldsChange({ ...currentFields, documentMode: 'certificate' })
                          }
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            currentFields.documentMode === 'certificate'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <FileText className="w-3 h-3" />
                          মূল সনদ
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            handleFieldsChange({ ...currentFields, documentMode: 'application' })
                          }
                          className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                            currentFields.documentMode === 'application'
                              ? 'bg-indigo-600 text-white'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          আবেদনপত্র
                        </button>
                      </div>
                    )}

                    {currentMeta.supportsEnglish &&
                      currentFields.documentMode !== 'application' && (
                        <div className="inline-flex rounded-lg border border-slate-200 bg-slate-50 p-0.5">
                          <button
                            type="button"
                            onClick={() =>
                              handleFieldsChange({ ...currentFields, language: 'bn' })
                            }
                            className={`rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                              currentFields.language === 'bn'
                                ? 'bg-teal-600 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            বাংলা
                          </button>
                          <button
                            type="button"
                            onClick={() =>
                              handleFieldsChange({ ...currentFields, language: 'en' })
                            }
                            className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-bold cursor-pointer ${
                              currentFields.language === 'en'
                                ? 'bg-teal-600 text-white'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Globe className="w-3 h-3" />
                            English
                          </button>
                        </div>
                      )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 ml-auto">
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="inline-flex items-center gap-1 rounded-lg border border-teal-200 bg-teal-50 px-2.5 py-1 text-[11px] font-bold text-teal-800 hover:bg-teal-100 cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      নমুনা
                    </button>
                    <button
                      type="button"
                      onClick={handleResetForm}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                      খালি
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        handleFieldsChange({
                          ...currentFields,
                          issueDate: todayBengaliDate(),
                        });
                        showToast('আজকের তারিখ বসানো হয়েছে');
                      }}
                      className="hidden sm:inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Calendar className="w-3.5 h-3.5 text-teal-700" />
                      আজকের তারিখ
                    </button>
                    <button
                      type="button"
                      onClick={() => setColorMode((m) => (m === 'color' ? 'bw' : 'color'))}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      <Palette className="w-3.5 h-3.5 text-teal-700" />
                      {colorMode === 'color' ? 'রঙিন' : 'সাদা-কালো'}
                    </button>

                    <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => handleZoomStep(-0.08)}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
                        aria-label="প্রিভিউ ছোট করুন"
                      >
                        <ZoomOut className="w-3.5 h-3.5" />
                      </button>
                      <span className="text-[11px] font-semibold text-slate-700 min-w-[36px] text-center">
                        {toBengaliDigits(Math.round(effectiveZoom * 100))}%
                      </span>
                      <button
                        type="button"
                        onClick={() => handleZoomStep(0.08)}
                        className="p-1 rounded hover:bg-slate-100 text-slate-600 cursor-pointer"
                        aria-label="প্রিভিউ বড় করুন"
                      >
                        <ZoomIn className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setZoomMode('auto')}
                        className={`ml-0.5 inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold cursor-pointer ${
                          zoomMode === 'auto'
                            ? 'bg-teal-50 text-teal-700 border border-teal-200'
                            : 'text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        <Maximize2 className="w-3 h-3" />
                        ফিট
                      </button>
                    </div>
                  </div>
                </div>

                {/* Direct Inline Editing Helper Banner */}
                <div className="no-print mx-3 mt-3 inline-flex flex-wrap items-center justify-center gap-2 rounded-full bg-white/95 border border-teal-200 px-3.5 py-1.5 shadow-xs text-[11px] sm:text-xs text-slate-700">
                  <span>
                    সরাসরি টেমপ্লেটের <strong className="text-teal-800">নীল বা দাগযুক্ত অংশে ক্লিক করে</strong> লিখুন — প্রিন্টে কোনো বর্ডার বা বাটন আসবে না
                  </span>
                  {isBlankDraft && (
                    <button
                      type="button"
                      onClick={handleFillSample}
                      className="inline-flex items-center gap-1 font-bold text-teal-700 hover:underline cursor-pointer"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      নমুনা ভরুন
                    </button>
                  )}
                </div>

                {/* Centered Interactive A4 Paper */}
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
                        onChange={handleFieldsChange}
                      />
                    </div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {/* VIEW 3: Dedicated Records List View */}
          {activeView === 'list' && (
            <div className="max-w-[1440px] mx-auto">
              <RecordsListView
                records={history}
                onCreateNew={() => setActiveView('dashboard')}
                onViewPrint={handleViewPrintSheet}
                onEditRecord={handleEditRecord}
                onDuplicateRecord={handleDuplicateRecord}
                onDeleteRecord={handleDeleteRecord}
                onExportBackup={handleExportBackup}
                onImportBackup={handleImportBackup}
              />
            </div>
          )}

          {/* VIEW 4: Certificate Verification Lookup */}
          {activeView === 'verify' && (
            <div className="max-w-[1200px] mx-auto">
              <VerifyView
                records={history}
                onOpenPrintSheet={handleViewPrintSheet}
              />
            </div>
          )}

          {/* VIEW 5: Bilingual Union Profile & Settings */}
          {activeView === 'profile' && (
            <ProfileView
              settings={settings}
              onSave={(next) => {
                setSettings(next);
                showToast('কার্যালয় প্রোফাইল ও সেটিংস সংরক্ষিত হয়েছে');
              }}
            />
          )}
        </main>
      </div>

      {/* Sticky Bottom Save & Print Bar in Direct Editor */}
      {activeView === 'editor' && (
        <div
          className={`no-print fixed bottom-0 right-0 left-0 z-30 bg-white/95 backdrop-blur-xs border-t border-slate-200 px-3 sm:px-6 py-2.5 shadow-lg transition-all duration-200 ${
            sidebarCollapsed ? 'lg:left-[68px]' : 'lg:left-[252px]'
          }`}
        >
          <div className="max-w-[1280px] mx-auto flex items-center justify-between gap-2.5">
            <div className="hidden sm:flex items-center gap-2 min-w-0 text-xs text-slate-600">
              <span className="font-bold text-slate-800 truncate">{currentMeta.shortTitle}</span>
              <span className="text-slate-300">•</span>
              <span className="truncate">
                {currentFields.applicantName.trim()
                  ? `নাম: ${currentFields.applicantName}`
                  : 'সরাসরি টেমপ্লেটে লিখুন'}
              </span>
            </div>
            <div className="flex flex-1 sm:flex-initial items-center gap-2">
              <button
                type="button"
                onClick={() => persistCurrentRecord(false)}
                className="flex-1 sm:flex-initial sm:px-5 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#1abc9c] hover:bg-[#16a085] py-2.5 text-xs sm:text-sm font-bold text-white cursor-pointer"
              >
                <Save className="w-4 h-4" />
                সংরক্ষণ করুন
              </button>
              <button
                type="button"
                onClick={handlePrintPdf}
                className="flex-[1.4] sm:flex-initial sm:px-6 inline-flex items-center justify-center gap-1.5 rounded-lg bg-[#00acc1] hover:bg-[#008fa1] py-2.5 text-xs sm:text-sm font-bold text-white shadow-xs cursor-pointer"
              >
                <Printer className="w-4 h-4" />
                প্রিন্ট / পিডিএফ (A4)
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile / Tablet Slide-out Navigation Drawer */}
      <TemplateDrawer
        drawerId={drawerId}
        isOpen={isDrawerOpen}
        activeView={activeView}
        activeTemplate={activeTemplate}
        settings={settings}
        historyCount={history.length}
        onNavigate={(v) => setActiveView(v)}
        onSelectTemplate={openTemplateInEditor}
        onClose={() => setIsDrawerOpen(false)}
      />

      {/* Accessible Top-Layer Popover Toast */}
      <div role="region" aria-label="বিজ্ঞপ্তি" className="no-print">
        <div
          ref={toastPopoverRef}
          {...({ popover: 'manual' } as Record<string, string>)}
          onMouseEnter={() => setToastPaused(true)}
          onMouseLeave={() => setToastPaused(false)}
          onFocus={() => setToastPaused(true)}
          onBlur={() => setToastPaused(false)}
          className={`toast-popover ${toast && !isDrawerOpen ? 'toast-open-fallback' : ''}`}
        >
          {toast && !isDrawerOpen && (
            <div className="flex items-center justify-between gap-3 rounded-xl bg-[#38414a] text-white px-4 py-3 text-xs font-semibold shadow-xl border border-slate-600">
              <div className="flex items-center gap-2 min-w-0">
                <CheckCircle2 className="w-4 h-4 text-[#1abc9c] shrink-0" aria-hidden="true" />
                <span>{toast}</span>
              </div>
              <button
                type="button"
                onClick={dismissToast}
                className="rounded-lg p-1 text-slate-300 hover:bg-white/10 hover:text-white cursor-pointer shrink-0"
                aria-label="বিজ্ঞপ্তি বন্ধ করুন"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}
        </div>
        <p className="visually-hidden" aria-live="polite">
          {toast && !isDrawerOpen ? toast : ''}
        </p>
      </div>
    </div>
  );
}

export default App;
