import React, { useCallback, useEffect, useId, useRef } from 'react';
import {
  Award,
  Check,
  FileText,
  Home,
  ShieldCheck,
  User,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { CERTIFICATE_TEMPLATES } from '../data/templates';
import type { OfficeSettings, TemplateId } from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';
import { attachLightDismissFallback, closeDialogSmoothly } from '../utils/dialog';

interface TemplateDrawerProps {
  drawerId: string;
  isOpen: boolean;
  activeTemplate: TemplateId;
  settings: OfficeSettings;
  onSelectTemplate: (id: TemplateId) => void;
  onClose: () => void;
}

const TEMPLATE_ICONS: Record<TemplateId, React.ComponentType<{ className?: string }>> = {
  warish: Users,
  'same-person': UserCheck,
  citizenship: ShieldCheck,
  character: Award,
  death: FileText,
  unmarried: User,
  income: Wallet,
  family: Home,
};

export const TemplateDrawer: React.FC<TemplateDrawerProps> = ({
  drawerId,
  isOpen,
  activeTemplate,
  settings,
  onSelectTemplate,
  onClose,
}) => {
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

  const tableTemplates = CERTIFICATE_TEMPLATES.filter((t) => t.style === 'classic-table');
  const dottedTemplates = CERTIFICATE_TEMPLATES.filter((t) => t.style === 'purple-dotted');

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
        aria-label="আবেদন ও সনদ টেমপ্লেট তালিকা"
        className="h-full w-full grid grid-rows-[auto_1fr_auto] bg-white text-slate-900 shadow-2xl border-r border-slate-200 overflow-hidden"
      >
        {/* Drawer Header */}
        <div className="flex items-center justify-between gap-3 px-4 py-3.5 border-b border-slate-200 bg-slate-50">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-8 h-8 shrink-0 rounded-xl bg-emerald-700 text-white flex items-center justify-center shadow-xs">
              <FileText className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <h1 id={titleId} className="text-sm font-bold text-slate-900 truncate">
                আবেদন ও সনদসমূহ
              </h1>
              <p className="text-[11px] text-slate-500 truncate">
                মোট {toBengaliDigits(CERTIFICATE_TEMPLATES.length)}টি টেমপ্লেট
              </p>
            </div>
          </div>
          <button
            type="button"
            autoFocus
            onClick={requestClose}
            className="rounded-xl p-2 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition cursor-pointer"
            aria-label="স্লাইডবার বন্ধ করুন"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Template Groups */}
        <div className="p-3.5 space-y-5 overflow-y-auto">
          <div className="space-y-2">
            <div className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              টেবিল ভিত্তিক সনদ (ক্লাসিক)
            </div>
            <div className="space-y-1.5">
              {tableTemplates.map((tpl) => {
                const active = tpl.id === activeTemplate;
                const Icon = TEMPLATE_ICONS[tpl.id];
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handlePick(tpl.id)}
                    className={`w-full text-left flex items-start gap-3 rounded-2xl border p-3 transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/90 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-8 h-8 shrink-0 rounded-xl flex items-center justify-center ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold leading-snug ${
                            active ? 'text-emerald-900' : 'text-slate-900'
                          }`}
                        >
                          {tpl.title}
                        </span>
                        {active && (
                          <Check
                            className="w-4 h-4 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            <div className="px-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
              প্রত্যয়ন ও সাধারণ সনদ (রঙিন ফ্রেম)
            </div>
            <div className="space-y-1.5">
              {dottedTemplates.map((tpl) => {
                const active = tpl.id === activeTemplate;
                const Icon = TEMPLATE_ICONS[tpl.id];
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    aria-current={active ? 'page' : undefined}
                    onClick={() => handlePick(tpl.id)}
                    className={`w-full text-left flex items-start gap-3 rounded-2xl border p-3 transition cursor-pointer ${
                      active
                        ? 'border-emerald-600 bg-emerald-50/90 shadow-2xs'
                        : 'border-slate-200 bg-white hover:border-emerald-300 hover:bg-slate-50'
                    }`}
                  >
                    <div
                      className={`mt-0.5 w-8 h-8 shrink-0 rounded-xl flex items-center justify-center ${
                        active
                          ? 'bg-emerald-700 text-white'
                          : 'bg-purple-50 text-purple-700'
                      }`}
                    >
                      <Icon className="w-4 h-4" aria-hidden="true" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-xs font-bold leading-snug ${
                            active ? 'text-emerald-900' : 'text-slate-900'
                          }`}
                        >
                          {tpl.title}
                        </span>
                        {active && (
                          <Check
                            className="w-4 h-4 text-emerald-700 shrink-0"
                            aria-hidden="true"
                          />
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 mt-0.5 line-clamp-2 leading-relaxed">
                        {tpl.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Drawer Footer */}
        <div className="px-4 py-3 border-t border-slate-200 bg-slate-50 text-[11px] text-slate-500">
          <div className="font-semibold text-slate-700 truncate">
            {settings.unionName}
          </div>
          <div className="mt-0.5">
            বাইরে ক্লিক করলে বা Esc চাপলে স্লাইডবার বন্ধ হবে
          </div>
        </div>
      </nav>
    </dialog>
  );
};
