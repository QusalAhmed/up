import React, { useCallback, useEffect, useId, useMemo, useRef, useState } from 'react';
import {
  Check,
  FileText,
  FolderKanban,
  Home,
  LayoutDashboard,
  Search,
  Settings,
  ShieldCheck,
  X,
} from 'lucide-react';
import govtSealUrl from '../../asset/Government_Seal_of_Bangladesh.svg';
import { CERTIFICATE_TEMPLATES, TEMPLATE_CATEGORIES } from '../data/templates';
import type { OfficeSettings, TemplateId } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';
import { attachLightDismissFallback, closeDialogSmoothly } from '../utils/dialog';

export type AppView = 'dashboard' | 'editor' | 'list' | 'verify' | 'profile' | 'print-sheet';

interface TemplateDrawerProps {
  drawerId: string;
  isOpen: boolean;
  activeView: AppView;
  activeTemplate: TemplateId;
  settings: OfficeSettings;
  historyCount: number;
  onNavigate: (view: AppView) => void;
  onSelectTemplate: (id: TemplateId) => void;
  onClose: () => void;
}

export const TemplateDrawer: React.FC<TemplateDrawerProps> = ({
  drawerId,
  isOpen,
  activeView,
  activeTemplate,
  settings,
  historyCount,
  onNavigate,
  onSelectTemplate,
  onClose,
}) => {
  const [search, setSearch] = useState('');
  const drawerRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();

  const requestClose = useCallback(() => {
    const dialog = drawerRef.current;
    if (dialog?.open) {
      void closeDialogSmoothly(dialog);
    } else {
      onClose();
    }
  }, [onClose]);

  useEffect(() => {
    const dialog = drawerRef.current;
    if (!dialog) return;
    if (isOpen && !dialog.open) {
      dialog.showModal();
    } else if (!isOpen && dialog.open) {
      void closeDialogSmoothly(dialog);
    }
  }, [isOpen]);

  useEffect(() => {
    const dialog = drawerRef.current;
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

  const filteredTemplates = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return CERTIFICATE_TEMPLATES;
    return CERTIFICATE_TEMPLATES.filter(
      (t) =>
        t.title.toLowerCase().includes(q) ||
        t.shortTitle.toLowerCase().includes(q) ||
        t.description.toLowerCase().includes(q)
    );
  }, [search]);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    requestClose();
  };

  const handlePick = (id: TemplateId) => {
    onSelectTemplate(id);
    requestClose();
  };

  return (
    <dialog
      ref={drawerRef}
      id={drawerId}
      {...({ closedby: 'any' } as Record<string, string>)}
      aria-labelledby={titleId}
      className="Drawer no-print"
    >
      <nav
        aria-label="প্রধান মেনু ও সনদ তালিকা"
        className="h-full w-full grid grid-rows-[auto_1fr_auto] bg-white text-slate-900 shadow-2xl border-r border-slate-200 overflow-hidden"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-slate-200 bg-[#38414a] text-white">
          <div className="flex items-center gap-2.5 min-w-0">
            <img
              src={govtSealUrl}
              alt=""
              className="w-8 h-8 rounded-full bg-white p-0.5 object-contain shrink-0"
            />
            <div className="min-w-0">
              <h1 id={titleId} className="text-sm font-bold truncate">
                {settings.unionName}
              </h1>
              <p className="text-[11px] text-slate-300 truncate">
                {settings.upazila}, {settings.district}
              </p>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            onClick={requestClose}
            className="rounded-lg p-1.5 text-slate-200 hover:bg-white/10 transition cursor-pointer"
            aria-label="মেনু বন্ধ করুন"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Nav + Templates */}
        <div className="p-3 space-y-4 overflow-y-auto">
          {/* Primary Nav */}
          <div className="space-y-1">
            {[
              { view: 'dashboard' as AppView, label: 'ড্যাশবোর্ড', icon: LayoutDashboard },
              {
                view: 'list' as AppView,
                label: `সকল সনদের তালিকা (${toBengaliDigits(historyCount)})`,
                icon: FolderKanban,
              },
              { view: 'verify' as AppView, label: 'সনদ যাচাই (Verify)', icon: ShieldCheck },
              { view: 'profile' as AppView, label: 'কার্যালয় প্রোফাইল ও সেটিংস', icon: Settings },
            ].map((item) => {
              const active = activeView === item.view;
              const Icon = item.icon;
              return (
                <button
                  key={item.view}
                  type="button"
                  onClick={() => handleNav(item.view)}
                  className={`w-full flex items-center gap-2.5 rounded-lg px-3 py-2 text-xs font-bold transition cursor-pointer ${
                    active
                      ? 'bg-[#e6faf5] text-[#0d9488]'
                      : 'text-slate-700 hover:bg-slate-100'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </button>
              );
            })}
          </div>

          <div className="border-t border-slate-200 pt-3 space-y-2.5">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="ফর্ম / সনদ খুঁজুন..."
                className="w-full rounded-lg border border-slate-300 pl-8 pr-2.5 py-1.5 text-xs focus:border-teal-600 focus:outline-none"
              />
            </div>

            {TEMPLATE_CATEGORIES.map((cat) => {
              const items = filteredTemplates.filter((t) => t.category === cat.id);
              if (items.length === 0) return null;
              return (
                <div key={cat.id} className="space-y-1">
                  <div className="px-1.5 text-[11px] font-bold text-slate-500">
                    {cat.title} ({toBengaliDigits(items.length)})
                  </div>
                  <div className="space-y-1">
                    {items.map((tpl) => {
                      const active = activeView === 'editor' && tpl.id === activeTemplate;
                      return (
                        <button
                          key={tpl.id}
                          type="button"
                          onClick={() => handlePick(tpl.id)}
                          className={`w-full text-left flex items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-xs font-semibold transition cursor-pointer ${
                            active
                              ? 'bg-[#e6faf5] text-[#0d9488]'
                              : 'text-slate-700 hover:bg-slate-100'
                          }`}
                        >
                          <span className="inline-flex items-center gap-2 min-w-0">
                            <FileText className="w-3.5 h-3.5 shrink-0 opacity-75" />
                            <span className="truncate">{tpl.shortTitle}</span>
                          </span>
                          {active && <Check className="w-3.5 h-3.5 shrink-0" />}
                        </button>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Footer */}
        <div className="px-4 py-2.5 border-t border-slate-200 bg-slate-50 flex items-center justify-between text-[11px] text-slate-500">
          <span className="inline-flex items-center gap-1 font-semibold text-slate-700">
            <Home className="w-3.5 h-3.5" />
            মোট {toBengaliDigits(CERTIFICATE_TEMPLATES.length)}টি ফর্ম
          </span>
          <span>Esc দিয়ে বন্ধ</span>
        </div>
      </nav>
    </dialog>
  );
};
