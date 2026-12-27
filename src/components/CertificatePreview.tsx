import React from 'react';
import { ArrowDown, ArrowUp, Plus, Trash2, Upload } from 'lucide-react';
import { QRCodeSVG } from 'qrcode.react';
import govtSealUrl from '../../asset/Government_Seal_of_Bangladesh.svg';
import { getTemplateMeta } from '../data/templates';
import type {
  CertificateFields,
  OfficeSettings,
  PrintColorMode,
  TablePersonRow,
  TemplateId,
} from '../types/certificate';
import { toAsciiDigits, toBengaliDigits } from '../utils/bengali';

interface CertificatePreviewProps {
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  colorMode: PrintColorMode;
  onChange?: (next: CertificateFields) => void;
}

interface ResolvedContext {
  unionName: string;
  postOffice: string;
  upazila: string;
  district: string;
  signatoryName: string;
  signatoryTitle: string;
  signatorySubtitle: string;
  unionNameEn: string;
  postOfficeEn: string;
  upazilaEn: string;
  districtEn: string;
  signatoryNameEn: string;
  signatoryTitleEn: string;
  qrPayload: string;
  verifyDisplayUrl: string;
  isMono: boolean;
  isEn: boolean;
  editable: boolean;
}

function resolveContext(
  templateId: TemplateId,
  fields: CertificateFields,
  settings: OfficeSettings,
  colorMode: PrintColorMode,
  editable: boolean
): ResolvedContext {
  const unionName = fields.unionNameOverride.trim() || settings.unionName;
  const postOffice = fields.postOfficeOverride.trim() || settings.postOffice;
  const upazila = fields.upazilaOverride.trim() || settings.upazila;
  const district = fields.districtOverride.trim() || settings.district;
  const signatoryName = fields.signatoryNameOverride.trim() || settings.signatoryName;
  const signatoryTitle = fields.signatoryTitleOverride.trim() || settings.signatoryTitle;
  const signatorySubtitle = fields.signatorySubtitleOverride.trim() || settings.signatorySubtitle;

  const meta = getTemplateMeta(templateId);
  const isEn = meta.defaultLanguage === 'en' || fields.language === 'en';
  const baseUrl = (settings.verifyBaseUrl || 'https://prottoyon.com/verify').replace(/\/+$/, '');
  const certNo = fields.certificateNo.trim() || '---';
  const verifyDisplayUrl = `${baseUrl}/${templateId}/${encodeURIComponent(certNo)}`;

  const qrPayload = [
    `${isEn ? 'Certificate' : 'সনদ'}: ${isEn && meta.englishTitle ? meta.englishTitle : meta.title}`,
    `${meta.numberLabel}: ${certNo}`,
    `${isEn ? 'Name' : 'নাম'}: ${fields.applicantName || '---'}`,
    `${isEn ? 'Date' : 'তারিখ'}: ${fields.issueDate || '---'}`,
    `${isEn ? 'Union' : 'ইউনিয়ন'}: ${isEn ? settings.unionNameEn : unionName}`,
    `${isEn ? 'Verify' : 'যাচাই'}: ${verifyDisplayUrl}`,
  ].join('\n');

  return {
    unionName,
    postOffice,
    upazila,
    district,
    signatoryName,
    signatoryTitle,
    signatorySubtitle,
    unionNameEn: settings.unionNameEn || '5 No. Bausa Union Parishad',
    postOfficeEn: settings.postOfficeEn || 'Bausa-6280',
    upazilaEn: settings.upazilaEn || 'Bagha',
    districtEn: settings.districtEn || 'Rajshahi',
    signatoryNameEn: settings.signatoryNameEn || '',
    signatoryTitleEn: settings.signatoryTitleEn || 'Panel Chairman',
    qrPayload,
    verifyDisplayUrl,
    isMono: colorMode === 'bw',
    isEn,
    editable,
  };
}

function parseFeeNum(val: string): number {
  const clean = toAsciiDigits(val || '0').replace(/[^0-9.]/g, '');
  const n = Number.parseFloat(clean);
  return Number.isFinite(n) ? n : 0;
}

interface InlineEditProps {
  value: string;
  placeholder?: string;
  fallback?: string;
  ariaLabel?: string;
  className?: string;
  minWidthClass?: string;
  numeric?: boolean;
  isEn?: boolean;
  editable: boolean;
  onCommit?: (next: string) => void;
}

const InlineEdit: React.FC<InlineEditProps> = ({
  value,
  placeholder = '',
  fallback = '..........',
  ariaLabel,
  className = '',
  minWidthClass = 'min-w-[80px]',
  numeric = false,
  isEn = false,
  editable,
  onCommit,
}) => {
  if (!editable || !onCommit) {
    return <span className={className}>{value || fallback}</span>;
  }

  const hasValue = value.length > 0;

  return (
    <>
      <span
        className={`direct-field no-print inline-grid items-baseline align-baseline ${
          hasValue ? 'px-0.5' : `px-1 ${minWidthClass}`
        } ${className}`}
      >
        <span
          className="col-start-1 row-start-1 invisible whitespace-pre"
          aria-hidden="true"
        >
          {value || placeholder || fallback}
        </span>
        <input
          type="text"
          size={1}
          aria-label={ariaLabel || placeholder}
          value={value}
          onChange={(e) =>
            onCommit(numeric && !isEn ? toBengaliDigits(e.target.value) : e.target.value)
          }
          placeholder={placeholder}
          className="col-start-1 row-start-1 w-full min-w-0 bg-transparent outline-none text-inherit font-inherit placeholder:text-slate-400/90"
        />
      </span>
      <span className={`hidden print:inline ${className}`}>{value || fallback}</span>
    </>
  );
};

interface CellEditProps {
  value: string;
  placeholder?: string;
  fallback?: string;
  ariaLabel?: string;
  className?: string;
  inputMode?: React.HTMLAttributes<HTMLInputElement>['inputMode'];
  editable: boolean;
  onChange: (raw: string) => void;
}

const CellEdit: React.FC<CellEditProps> = ({
  value,
  placeholder,
  fallback = '\u00A0',
  ariaLabel,
  className = '',
  inputMode,
  editable,
  onChange,
}) => {
  if (!editable) {
    return <>{value || fallback}</>;
  }
  return (
    <>
      <input
        type="text"
        size={1}
        inputMode={inputMode}
        aria-label={ariaLabel || placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className={`no-print direct-cell-input ${className}`}
      />
      <span className="hidden print:inline">{value || fallback}</span>
    </>
  );
};

interface DottedRowProps {
  label: React.ReactNode;
  value: string;
  placeholder?: string;
  numeric?: boolean;
  isEn?: boolean;
  editable: boolean;
  onCommit?: (val: string) => void;
  secondaryLabel?: string;
  secondaryValue?: string;
  secondaryPlaceholder?: string;
  secondaryNumeric?: boolean;
  onSecondaryCommit?: (val: string) => void;
}

const DottedRow: React.FC<DottedRowProps> = ({
  label,
  value,
  placeholder,
  numeric = false,
  isEn = false,
  editable,
  onCommit,
  secondaryLabel,
  secondaryValue,
  secondaryPlaceholder,
  secondaryNumeric = false,
  onSecondaryCommit,
}) => (
  <div className="flex items-baseline gap-2 text-[14px] leading-[1.85]">
    <div className="w-[155px] shrink-0 font-semibold text-neutral-900">{label}</div>
    <div className="shrink-0 font-semibold">:</div>
    {secondaryLabel ? (
      <div className="flex-1 flex items-baseline gap-4 min-w-0">
        <div className="flex-1 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
          <CellEdit
            ariaLabel={typeof label === 'string' ? label : 'মান'}
            value={value}
            placeholder={placeholder}
            className="font-semibold placeholder:text-slate-400/80 placeholder:font-normal"
            editable={Boolean(editable && onCommit)}
            onChange={(raw) =>
              onCommit?.(numeric && !isEn ? toBengaliDigits(raw) : raw)
            }
          />
        </div>
        <div className="shrink-0 font-semibold text-neutral-900">{secondaryLabel}</div>
        <div className="shrink-0 font-semibold">:</div>
        <div className="w-[115px] shrink-0 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
          <CellEdit
            ariaLabel={secondaryLabel}
            value={secondaryValue ?? ''}
            placeholder={secondaryPlaceholder}
            className="font-semibold placeholder:text-slate-400/80 placeholder:font-normal"
            editable={Boolean(editable && onSecondaryCommit)}
            onChange={(raw) =>
              onSecondaryCommit?.(
                secondaryNumeric && !isEn ? toBengaliDigits(raw) : raw
              )
            }
          />
        </div>
      </div>
    ) : (
      <div className="flex-1 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
        <CellEdit
          ariaLabel={typeof label === 'string' ? label : 'মান'}
          value={value}
          placeholder={placeholder}
          className="font-semibold placeholder:text-slate-400/80 placeholder:font-normal"
          editable={Boolean(editable && onCommit)}
          onChange={(raw) =>
            onCommit?.(numeric && !isEn ? toBengaliDigits(raw) : raw)
          }
        />
      </div>
    )}
  </div>
);

const SignatoryBlock: React.FC<{
  settings: OfficeSettings;
  ctx: ResolvedContext;
  compact?: boolean;
}> = ({ settings, ctx, compact = false }) => (
  <div className="text-center min-w-[210px]">
    <div className="h-[52px] flex items-end justify-center mb-1 relative">
      {settings.showDigitalSeal && settings.sealDataUrl && (
        <img
          src={settings.sealDataUrl}
          alt="অফিসিয়াল সিল"
          className="h-14 w-14 object-contain opacity-85 mr-2"
        />
      )}
      {settings.showDigitalSignature && settings.signatureDataUrl && (
        <img
          src={settings.signatureDataUrl}
          alt="স্বাক্ষর"
          className="max-h-12 max-w-[140px] object-contain"
        />
      )}
    </div>
    <div className={`leading-[1.45] text-neutral-900 ${compact ? 'text-[13px]' : 'text-[13.5px]'}`}>
      {ctx.isEn ? (
        <>
          {ctx.signatoryNameEn && (
            <div className="font-bold text-[14px]">{ctx.signatoryNameEn}</div>
          )}
          <div className="font-bold">{ctx.signatoryTitleEn}</div>
          <div className="font-semibold">{ctx.unionNameEn}</div>
          <div>
            {ctx.upazilaEn}, {ctx.districtEn}, Bangladesh
          </div>
          <div className="min-h-[56px] mt-1" />
        </>
      ) : compact ? (
        <>
          <div className="font-bold">{ctx.signatoryTitle}</div>
          <div className="font-semibold">{ctx.unionName}</div>
          <div>
            {ctx.upazila}, {ctx.district}, {settings.country}
          </div>
          <div className="min-h-[68px] mt-1 flex flex-col justify-start">
            {ctx.signatoryName && (
              <div className="font-bold text-[14px]">{ctx.signatoryName}</div>
            )}
            {ctx.signatorySubtitle && (
              <div className="text-[12.5px]">{ctx.signatorySubtitle}</div>
            )}
          </div>
        </>
      ) : (
        <>
          {ctx.signatoryName && (
            <div className="font-bold text-[14px]">{ctx.signatoryName}</div>
          )}
          <div className="font-semibold">{ctx.signatoryTitle}</div>
          <div>{ctx.unionName}</div>
          <div>
            {ctx.upazila}, {ctx.district}
          </div>
          <div className="min-h-[56px] mt-1 flex flex-col justify-start">
            {ctx.signatorySubtitle && (
              <div className="text-[12.5px]">{ctx.signatorySubtitle}</div>
            )}
          </div>
        </>
      )}
    </div>
  </div>
);

function useFieldUpdater(
  fields: CertificateFields,
  isEn: boolean,
  onChange?: (next: CertificateFields) => void
) {
  const update = <K extends keyof CertificateFields>(
    key: K,
    val: CertificateFields[K]
  ) => {
    if (!onChange) return;
    onChange({ ...fields, [key]: val });
  };

  const addRow = () => {
    if (!onChange) return;
    const nextRow: TablePersonRow = {
      id: crypto.randomUUID(),
      name: '',
      dob: '',
      age: '',
      relation: '',
    };
    onChange({ ...fields, rows: [...fields.rows, nextRow] });
  };

  const updateRow = (
    id: string,
    key: keyof Omit<TablePersonRow, 'id'>,
    raw: string,
    numeric = false
  ) => {
    if (!onChange) return;
    const val = numeric && !isEn ? toBengaliDigits(raw) : raw;
    onChange({
      ...fields,
      rows: fields.rows.map((r) => (r.id === id ? { ...r, [key]: val } : r)),
    });
  };

  const moveRow = (idx: number, dir: -1 | 1) => {
    if (!onChange) return;
    const target = idx + dir;
    if (target < 0 || target >= fields.rows.length) return;
    const copy = [...fields.rows];
    const [item] = copy.splice(idx, 1);
    copy.splice(target, 0, item);
    onChange({ ...fields, rows: copy });
  };

  const removeRow = (id: string) => {
    if (!onChange || fields.rows.length <= 1) return;
    onChange({ ...fields, rows: fields.rows.filter((r) => r.id !== id) });
  };

  return { update, addRow, updateRow, moveRow, removeRow };
}

const ClassicTableCertificate: React.FC<{
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
  onChange?: (next: CertificateFields) => void;
}> = ({ templateId, fields, settings, ctx, onChange }) => {
  const meta = getTemplateMeta(templateId);
  const denseRows = fields.rows.length > 7;
  const { update, addRow, updateRow, moveRow, removeRow } = useFieldUpdater(
    fields,
    ctx.isEn,
    onChange
  );

  // Warish Application Form Mode
  if (templateId === 'warish' && fields.documentMode === 'application') {
    const app = fields.applicantDetails;
    const updateApp = (key: keyof CertificateFields['applicantDetails'], val: string) => {
      if (!onChange) return;
      onChange({ ...fields, applicantDetails: { ...app, [key]: val } });
    };

    return (
      <div className="certificate-paper p-[12mm] flex flex-col">
        <div className="flex-1 border border-neutral-800 px-8 py-6 flex flex-col relative">
          <div className="flex items-start justify-between mb-4">
            <div className="text-[13.5px] space-y-0.5">
              <div>
                তারিখঃ{' '}
                <InlineEdit
                  value={fields.issueDate}
                  placeholder="২৬-১২-২০২৬"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('issueDate', v)}
                />
              </div>
              <div className="pt-2 font-bold">বরাবর,</div>
              <div>{ctx.signatoryTitle}</div>
              <div>{ctx.unionName}</div>
              <div>
                {ctx.upazila}, {ctx.district}।
              </div>
            </div>
            <img
              src={govtSealUrl}
              alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিল"
              className={`w-[66px] h-[66px] object-contain ${ctx.isMono ? 'grayscale contrast-125' : ''}`}
            />
          </div>

          <div className="text-center font-bold text-[15px] border-y border-neutral-400 py-1.5 mb-4">
            বিষয়ঃ ওয়ারিশ/উত্তরাধিকার সনদ প্রাপ্তির জন্য আবেদনপত্র।
          </div>

          <p className="text-[13.5px] leading-[1.7] mb-3">
            মহোদয়, যথাবিহিত সম্মানপূর্বক নিবেদন এই যে, আমি নিম্ন স্বাক্ষরকারী অত্র ইউনিয়নের একজন
            স্থায়ী বাসিন্দা। নিম্ন বর্ণিত মৃত ব্যক্তির ওয়ারিশ সনদপত্রের জন্য আবেদন করিতেছি।
          </p>

          <div className="grid grid-cols-2 gap-4 mb-4 text-[13px]">
            <div className="border border-neutral-400 rounded p-3 space-y-1.5">
              <div className="font-bold underline mb-1">আবেদনকারীর তথ্যঃ-</div>
              <div>
                নামঃ{' '}
                <InlineEdit
                  value={app.name}
                  placeholder="আবেদনকারীর নাম"
                  editable={ctx.editable}
                  onCommit={(v) => updateApp('name', v)}
                />
              </div>
              <div>
                পিতা/স্বামীঃ{' '}
                <InlineEdit
                  value={app.guardian}
                  placeholder="পিতা/স্বামীর নাম"
                  editable={ctx.editable}
                  onCommit={(v) => updateApp('guardian', v)}
                />
              </div>
              <div>
                মাতাঃ{' '}
                <InlineEdit
                  value={app.mother}
                  placeholder="মাতার নাম"
                  editable={ctx.editable}
                  onCommit={(v) => updateApp('mother', v)}
                />
              </div>
              <div>
                গ্রামঃ{' '}
                <InlineEdit
                  value={app.village}
                  placeholder="গ্রামের নাম"
                  editable={ctx.editable}
                  onCommit={(v) => updateApp('village', v)}
                />
              </div>
              <div>
                ইউনিয়নঃ {app.union || ctx.unionName}, উপজেলাঃ {app.upazila || ctx.upazila}, জেলাঃ{' '}
                {app.district || ctx.district}
              </div>
            </div>

            <div className="border border-neutral-400 rounded p-3 space-y-1.5">
              <div className="font-bold underline mb-1">মৃত ব্যক্তির তথ্যঃ-</div>
              <div>
                নামঃ{' '}
                <InlineEdit
                  value={fields.applicantName}
                  placeholder="মৃত ব্যক্তির নাম"
                  editable={ctx.editable}
                  onCommit={(v) => update('applicantName', v)}
                />
              </div>
              <div>
                {fields.relationPrefix}{' '}
                <InlineEdit
                  value={fields.fatherOrHusbandName}
                  placeholder="পিতা/স্বামীর নাম"
                  editable={ctx.editable}
                  onCommit={(v) => update('fatherOrHusbandName', v)}
                />
              </div>
              <div>
                মাতাঃ{' '}
                <InlineEdit
                  value={fields.motherName}
                  placeholder="----"
                  editable={ctx.editable}
                  onCommit={(v) => update('motherName', v)}
                />
              </div>
              <div>
                গ্রামঃ{' '}
                <InlineEdit
                  value={fields.village}
                  placeholder="গ্রাম"
                  editable={ctx.editable}
                  onCommit={(v) => update('village', v)}
                />
                , ওয়ার্ড নংঃ{' '}
                <InlineEdit
                  value={fields.wardNo}
                  placeholder="০৬"
                  minWidthClass="min-w-[40px]"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('wardNo', v)}
                />
              </div>
              <div>
                ইউনিয়নঃ {ctx.postOffice}, উপজেলাঃ {ctx.upazila}, জেলাঃ {ctx.district}
              </div>
            </div>
          </div>

          <div className="flex items-center justify-between mb-1.5">
            <span className="font-bold text-[13.5px]">তার ওয়ারিশগণের নামঃ</span>
            {ctx.editable && (
              <button
                type="button"
                onClick={addRow}
                className="no-print inline-flex items-center gap-1 rounded bg-[#1abc9c] px-2.5 py-1 text-[11px] font-bold text-white hover:bg-[#16a085] cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                আরোও যোগ করুন
              </button>
            )}
          </div>

          <table className="w-full border-collapse border border-neutral-800 mb-4 text-[13px]">
            <thead>
              <tr className="bg-neutral-100">
                <th className="border border-neutral-800 px-2 py-1 text-center w-[65px]">ক্রমিক</th>
                <th className="border border-neutral-800 px-3 py-1 text-center">নাম</th>
                <th className="border border-neutral-800 px-2 py-1 text-center w-[110px]">
                  জন্ম তারিখ
                </th>
                <th className="border border-neutral-800 px-2 py-1 text-center w-[115px]">
                  সম্পর্ক
                </th>
                {ctx.editable && (
                  <th className="no-print border border-neutral-800 px-1.5 py-1 text-center w-[70px]">
                    অ্যাকশন
                  </th>
                )}
              </tr>
            </thead>
            <tbody>
              {fields.rows.map((row, idx) => (
                <tr key={row.id}>
                  <td className="border border-neutral-800 px-2 py-1 text-center">
                    {toBengaliDigits(idx + 1)}
                  </td>
                  <td className="border border-neutral-800 px-2 py-1 text-center font-medium">
                    <CellEdit
                      ariaLabel={`নাম ${idx + 1}`}
                      value={row.name}
                      placeholder="নাম লিখুন"
                      className="text-center font-medium placeholder:text-slate-400"
                      editable={ctx.editable}
                      onChange={(raw) => updateRow(row.id, 'name', raw)}
                    />
                  </td>
                  <td className="border border-neutral-800 px-2 py-1 text-center">
                    <CellEdit
                      ariaLabel={`জন্ম তারিখ ${idx + 1}`}
                      value={row.dob}
                      placeholder="দিন-মাস-বছর"
                      className="text-center placeholder:text-slate-400"
                      editable={ctx.editable}
                      onChange={(raw) => updateRow(row.id, 'dob', raw, true)}
                    />
                  </td>
                  <td className="border border-neutral-800 px-2 py-1 text-center">
                    <CellEdit
                      ariaLabel={`সম্পর্ক ${idx + 1}`}
                      value={row.relation}
                      placeholder="সম্পর্ক"
                      className="text-center placeholder:text-slate-400"
                      editable={ctx.editable}
                      onChange={(raw) => updateRow(row.id, 'relation', raw)}
                    />
                  </td>
                  {ctx.editable && (
                    <td className="no-print border border-neutral-800 px-1 py-1 text-center">
                      <div className="inline-flex items-center gap-0.5">
                        <button
                          type="button"
                          disabled={idx === 0}
                          onClick={() => moveRow(idx, -1)}
                          className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          title="উপরে নিন"
                        >
                          <ArrowUp className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          disabled={idx === fields.rows.length - 1}
                          onClick={() => moveRow(idx, 1)}
                          className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                          title="নিচে নিন"
                        >
                          <ArrowDown className="w-3 h-3" />
                        </button>
                        {fields.rows.length > 1 && (
                          <button
                            type="button"
                            onClick={() => removeRow(row.id)}
                            className="p-0.5 text-rose-600 hover:text-rose-800 cursor-pointer"
                            title="বাদ দিন"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>

          <p className="text-[12.5px] leading-[1.65] mb-6">
            অতএব, মহোদয় উক্ত তথ্য যাচাইপূর্বক মৃত ব্যক্তির ওয়ারিশ সনদ প্রদান করিলে চিরকৃতজ্ঞ
            থাকিব। বর্ণিত কোনো তথ্য মিথ্যা প্রমাণিত হইলে আমি আইনগতভাবে দায়ী থাকিব।
          </p>

          <div className="mt-auto pt-4 flex items-end justify-between text-[13px] avoid-break">
            <div className="text-center min-w-[160px]">
              <div className="border-t border-neutral-700 pt-1 font-semibold">
                আবেদনকারীর স্বাক্ষর
              </div>
              <div className="text-[12px] text-neutral-600">{app.name || ''}</div>
            </div>
            <div className="text-center min-w-[160px]">
              <div className="border-t border-neutral-700 pt-1 font-semibold">
                ইউপি সদস্য (সিল ও স্বাক্ষর)
              </div>
              <div className="text-[12px] text-neutral-600">ওয়ার্ড নংঃ {fields.wardNo || '..'}</div>
            </div>
            <div className="text-center min-w-[180px]">
              <div className="border-t border-neutral-700 pt-1 font-semibold">
                {ctx.signatoryTitle}
              </div>
              <div className="text-[12px] text-neutral-600">{ctx.unionName}</div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="certificate-paper p-[11mm] flex flex-col">
      {/* Classic Double Border */}
      <div className="flex-1 border-[2.5px] border-neutral-900 p-[3px] flex flex-col">
        <div className="flex-1 border-[1px] border-neutral-900 px-7 py-6 flex flex-col relative overflow-hidden">
          {/* Center Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
            <img
              src={govtSealUrl}
              alt=""
              aria-hidden="true"
              className={`w-[320px] h-[320px] object-contain ${
                ctx.isMono ? 'grayscale contrast-125' : ''
              }`}
              style={{ opacity: ctx.isMono ? 0.08 : 0.11 }}
            />
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            {/* Top Header */}
            <div className="flex flex-col items-center text-center mb-4">
              <img
                src={govtSealUrl}
                alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিল"
                className={`w-[74px] h-[74px] object-contain mb-2 ${
                  ctx.isMono ? 'grayscale contrast-125' : ''
                }`}
              />
              <h1 className="text-[18px] font-bold tracking-tight text-neutral-900">
                {ctx.isEn ? ctx.unionNameEn : ctx.unionName}
              </h1>
              <div className="text-[14px] font-semibold text-neutral-800">
                {ctx.isEn ? `${ctx.upazilaEn}, ${ctx.districtEn}` : `${ctx.upazila}, ${ctx.district}`}
              </div>
              <div className="text-[16px] font-bold text-neutral-900 mt-1 border-b border-neutral-800 pb-0.5 px-3">
                {ctx.isEn && meta.englishTitle ? meta.englishTitle : meta.title}
              </div>
            </div>

            {/* Meta Row (Editable Inline) */}
            <div className="flex items-center justify-between text-[13.5px] font-bold text-neutral-900 mb-4">
              <div>
                {ctx.isEn ? 'Certificate No:' : `${meta.numberLabel}ঃ-`}{' '}
                <InlineEdit
                  value={fields.certificateNo}
                  placeholder={ctx.isEn ? '3353' : '৩৩৫৩'}
                  fallback="---"
                  minWidthClass="min-w-[64px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('certificateNo', v)}
                />
              </div>
              <div>
                {ctx.isEn ? 'Issue Date:' : `${meta.dateLabel}ঃ-`}{' '}
                <InlineEdit
                  value={fields.issueDate}
                  placeholder={ctx.isEn ? '26-12-2026' : '২৬-১২-২০২৬'}
                  fallback="---"
                  minWidthClass="min-w-[95px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('issueDate', v)}
                />
              </div>
            </div>

            {/* Intro Paragraph (Editable Inline) */}
            {ctx.isEn ? (
              <p className="text-[13.5px] leading-[1.9] text-justify text-neutral-900 mb-4">
                This is to certify that{' '}
                <InlineEdit
                  value={fields.applicantName}
                  placeholder="Full Name"
                  className="font-bold"
                  minWidthClass="min-w-[140px]"
                  isEn
                  editable={ctx.editable}
                  onCommit={(v) => update('applicantName', v)}
                />
                , Father/Husband:{' '}
                <InlineEdit
                  value={fields.fatherOrHusbandName}
                  placeholder="Father/Husband Name"
                  className="font-bold"
                  minWidthClass="min-w-[140px]"
                  isEn
                  editable={ctx.editable}
                  onCommit={(v) => update('fatherOrHusbandName', v)}
                />
                , Mother:{' '}
                <InlineEdit
                  value={fields.motherName}
                  placeholder="Mother Name"
                  className="font-bold"
                  minWidthClass="min-w-[100px]"
                  isEn
                  editable={ctx.editable}
                  onCommit={(v) => update('motherName', v)}
                />{' '}
                is a permanent resident of Village:{' '}
                <InlineEdit
                  value={fields.village}
                  placeholder="Village"
                  className="font-semibold"
                  minWidthClass="min-w-[100px]"
                  isEn
                  editable={ctx.editable}
                  onCommit={(v) => update('village', v)}
                />
                , Ward No:{' '}
                <InlineEdit
                  value={fields.wardNo}
                  placeholder="06"
                  className="font-semibold"
                  minWidthClass="min-w-[36px]"
                  isEn
                  editable={ctx.editable}
                  onCommit={(v) => update('wardNo', v)}
                />
                , Union: <span className="font-semibold">{ctx.postOfficeEn}</span>, Upazila:{' '}
                <span className="font-semibold">{ctx.upazilaEn}</span>, District:{' '}
                <span className="font-semibold">{ctx.districtEn}</span>. According to documents and
                witnesses, the following legal heirs/members are listed below:
              </p>
            ) : (
              <p className="text-[13.8px] leading-[1.95] text-justify text-neutral-900 mb-4">
                এই মর্মে সনদ প্রদান করা যাইতেছে যে,{' '}
                <InlineEdit
                  value={fields.applicantName}
                  placeholder="ব্যক্তির পূর্ণ নাম"
                  className="font-bold"
                  minWidthClass="min-w-[130px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('applicantName', v)}
                />
                ,{' '}
                {ctx.editable ? (
                  <>
                    <select
                      aria-label="সম্পর্কের ধরন"
                      value={fields.relationPrefix}
                      onChange={(e) =>
                        update(
                          'relationPrefix',
                          e.target.value as CertificateFields['relationPrefix']
                        )
                      }
                      className="no-print direct-field px-0.5 bg-transparent font-medium text-neutral-900 outline-none cursor-pointer"
                    >
                      <option value="পিতা/স্বামীঃ">পিতা/স্বামীঃ</option>
                      <option value="পিতাঃ">পিতাঃ</option>
                      <option value="স্বামীঃ">স্বামীঃ</option>
                    </select>
                    <span className="hidden print:inline">{fields.relationPrefix}</span>
                  </>
                ) : (
                  fields.relationPrefix
                )}{' '}
                <InlineEdit
                  value={fields.fatherOrHusbandName}
                  placeholder="পিতা/স্বামীর নাম"
                  className="font-bold"
                  minWidthClass="min-w-[130px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('fatherOrHusbandName', v)}
                />
                , মাতাঃ{' '}
                <InlineEdit
                  value={fields.motherName}
                  placeholder="----"
                  fallback="----"
                  className="font-bold"
                  minWidthClass="min-w-[75px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('motherName', v)}
                />{' '}
                অত্র এলাকার একজন স্থায়ী বাসিন্দা। তাহার স্থায়ী ঠিকানাঃ- গ্রাম/বাড়ীঃ{' '}
                <InlineEdit
                  value={fields.village}
                  placeholder="গ্রামের নাম"
                  className="font-semibold"
                  minWidthClass="min-w-[95px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('village', v)}
                />
                , ওয়ার্ড নম্বরঃ{' '}
                <InlineEdit
                  value={fields.wardNo}
                  placeholder="০৬"
                  fallback=".."
                  className="font-semibold"
                  minWidthClass="min-w-[36px]"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('wardNo', v)}
                />
                , ইউনিয়নঃ <span className="font-semibold">{ctx.postOffice}</span>, থানা/উপজেলাঃ{' '}
                <span className="font-semibold">{ctx.upazila}</span>, জেলাঃ{' '}
                <span className="font-semibold">{ctx.district}</span>।{' '}
                {templateId === 'warish'
                  ? 'প্রদানকৃত নথি ও সাক্ষীর সাক্ষ্য অনুযায়ী, তাহার নিম্ন বর্ণিত উত্তরাধিকারগণ উল্লেখ রহিয়াছে।'
                  : 'আমার জানামতে, তাহার পরিবারের নিম্ন বর্ণিত সদস্যগণ উল্লেখ রহিয়াছে।'}
              </p>
            )}

            {/* Heir / Family Member Table (Directly Editable Rows) */}
            <table className="w-full border-collapse border border-neutral-900 mb-2 text-neutral-900">
              <thead>
                <tr className="bg-neutral-50 text-[13px] font-bold">
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[66px]">
                    {ctx.isEn ? 'SL' : 'ক্রমিক নং'}
                  </th>
                  <th className="border border-neutral-900 px-3 py-1.5 text-center">
                    {ctx.isEn ? 'Name' : 'নাম'}
                  </th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[105px]">
                    {ctx.isEn ? 'Date of Birth' : 'জন্ম তারিখ'}
                  </th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[65px]">
                    {ctx.isEn ? 'Age' : 'বয়স'}
                  </th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[115px]">
                    {ctx.isEn ? 'Relation' : 'সম্পর্ক'}
                  </th>
                  {ctx.editable && (
                    <th className="no-print border border-neutral-900 px-1 py-1.5 text-center w-[68px]">
                      অ্যাকশন
                    </th>
                  )}
                </tr>
              </thead>
              <tbody>
                {fields.rows.map((row, index) => (
                  <tr
                    key={row.id}
                    className={`avoid-break ${denseRows ? 'text-[12.5px]' : 'text-[13.5px]'}`}
                  >
                    <td
                      className={`border border-neutral-900 px-2 text-center font-medium ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      {ctx.isEn ? index + 1 : toBengaliDigits(index + 1)}
                    </td>
                    <td
                      className={`border border-neutral-900 px-2 text-center font-semibold ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      <CellEdit
                        ariaLabel={`নাম ${index + 1}`}
                        value={row.name}
                        placeholder={ctx.isEn ? 'Heir name' : 'ওয়ারিশের নাম'}
                        className="text-center font-semibold placeholder:text-slate-400/80 placeholder:font-normal"
                        editable={ctx.editable}
                        onChange={(raw) => updateRow(row.id, 'name', raw)}
                      />
                    </td>
                    <td
                      className={`border border-neutral-900 px-1.5 text-center ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      <CellEdit
                        ariaLabel={`জন্ম তারিখ ${index + 1}`}
                        value={row.dob}
                        placeholder={ctx.isEn ? 'DD-MM-YYYY' : 'জন্ম তারিখ'}
                        className="text-center placeholder:text-slate-400/70"
                        editable={ctx.editable}
                        onChange={(raw) => updateRow(row.id, 'dob', raw, true)}
                      />
                    </td>
                    <td
                      className={`border border-neutral-900 px-1.5 text-center ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      <CellEdit
                        ariaLabel={`বয়স ${index + 1}`}
                        value={row.age}
                        placeholder={ctx.isEn ? 'Age' : 'বয়স'}
                        className="text-center placeholder:text-slate-400/70"
                        editable={ctx.editable}
                        onChange={(raw) => updateRow(row.id, 'age', raw, true)}
                      />
                    </td>
                    <td
                      className={`border border-neutral-900 px-1.5 text-center font-medium ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      <CellEdit
                        ariaLabel={`সম্পর্ক ${index + 1}`}
                        value={row.relation}
                        placeholder={ctx.isEn ? 'Relation' : 'সম্পর্ক'}
                        className="text-center font-medium placeholder:text-slate-400/80 placeholder:font-normal"
                        editable={ctx.editable}
                        onChange={(raw) => updateRow(row.id, 'relation', raw)}
                      />
                    </td>
                    {ctx.editable && (
                      <td className="no-print border border-neutral-900 px-1 py-1 text-center">
                        <div className="inline-flex items-center gap-0.5">
                          <button
                            type="button"
                            disabled={index === 0}
                            onClick={() => moveRow(index, -1)}
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                            title="উপরে নিন"
                          >
                            <ArrowUp className="w-3 h-3" />
                          </button>
                          <button
                            type="button"
                            disabled={index === fields.rows.length - 1}
                            onClick={() => moveRow(index, 1)}
                            className="p-0.5 text-slate-600 hover:text-slate-900 disabled:opacity-30 cursor-pointer"
                            title="নিচে নিন"
                          >
                            <ArrowDown className="w-3 h-3" />
                          </button>
                          {fields.rows.length > 1 && (
                            <button
                              type="button"
                              onClick={() => removeRow(row.id)}
                              className="p-0.5 text-rose-600 hover:text-rose-800 cursor-pointer"
                              title="বাদ দিন"
                            >
                              <Trash2 className="w-3 h-3" />
                            </button>
                          )}
                        </div>
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {ctx.editable && (
              <div className="no-print flex justify-end mb-3">
                <button
                  type="button"
                  onClick={addRow}
                  className="inline-flex items-center gap-1 rounded-md bg-[#1abc9c] px-3 py-1 text-xs font-bold text-white hover:bg-[#16a085] cursor-pointer shadow-2xs"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {ctx.isEn
                    ? 'Add Row'
                    : templateId === 'warish'
                    ? 'আরোও ওয়ারিশ যোগ করুন'
                    : 'আরোও সদস্য যোগ করুন'}
                </button>
              </div>
            )}

            {/* Legal / Attestation Notes */}
            {ctx.isEn ? (
              <div className="text-[13px] leading-[1.75] text-justify text-neutral-900 space-y-1.5">
                <p>
                  Except the above mentioned persons, the certified person has no other legal heir.
                  Only the listed persons shall be considered lawful heirs for all financial and
                  property settlements.
                </p>
                <p>
                  <span className="font-bold">Note:</span> If the applicant intentionally omits any
                  heir or provides false information, the applicant shall remain solely liable and
                  this certificate shall stand cancelled.
                </p>
              </div>
            ) : templateId === 'warish' ? (
              <div className="text-[13px] leading-[1.75] text-justify text-neutral-900 space-y-1.5">
                <p>
                  উল্লিখিত ব্যক্তি/ব্যক্তিগণ ছাড়া সত্যায়িত ব্যক্তির আর কোনো উত্তরাধিকার নাই। সকল
                  প্রকার দেনাপাওনা/সম্পত্তি/বিষয় নিষ্পত্তি করার ব্যাপারে কেবলমাত্র উল্লিখিত
                  ব্যক্তি/ব্যক্তিগণই উত্তরাধিকারী বিবেচিত হইবে।
                </p>
                <p>আমি উত্তরাধিকারীগণের মঙ্গল কামনা করিতেছি।</p>
                <p>
                  <span className="font-bold">বিঃদ্রঃ</span> আবেদনকারী যদি ইচ্ছাকৃতভাবে কোনো
                  উত্তরাধিকার বাদ দিয়ে থাকেন বা কোনো ভুল তথ্য প্রদান করিয়া থাকেন তাহলে তিনি দায়ী
                  থাকিবেন। তাহার জন্য ইউনিয়ন পরিষদ কোন ভাবেই দায়ী থাকিবে না এবং উক্ত সনদ বাতিল
                  বলিয়া গণ্য হইবে।
                </p>
              </div>
            ) : (
              <div className="text-[13.5px] leading-[1.8] text-justify text-neutral-900 space-y-1.5">
                <p>
                  উল্লিখিত সদস্যগণ ছাড়া উক্ত পরিবারের আর কোনো সদস্য নাই। আমি তাহাদের সর্বাঙ্গীণ
                  মঙ্গল ও উন্নতি কামনা করিতেছি।
                </p>
              </div>
            )}

            {/* Footer with QR, optional Seal, and Signatory */}
            <div className="mt-auto pt-8 avoid-break">
              <div className="flex items-end justify-between gap-4">
                <div className="flex flex-col items-start">
                  <div className="p-1 bg-white border border-neutral-200">
                    <QRCodeSVG
                      value={ctx.qrPayload}
                      size={88}
                      level="M"
                      bgColor="#ffffff"
                      fgColor="#111111"
                    />
                  </div>
                </div>

                {settings.showDigitalSeal && settings.sealDataUrl && (
                  <div className="pb-4">
                    <img
                      src={settings.sealDataUrl}
                      alt="ইউনিয়ন পরিষদ সিল"
                      className="w-24 h-24 object-contain opacity-85"
                    />
                  </div>
                )}

                <SignatoryBlock settings={settings} ctx={ctx} compact />
              </div>

              <div className="mt-3 pt-1 border-t border-neutral-300 text-[10.5px] text-neutral-600 text-center truncate">
                {ctx.verifyDisplayUrl}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const PurpleDottedCertificate: React.FC<{
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
  onChange?: (next: CertificateFields) => void;
}> = ({ templateId, fields, settings, ctx, onChange }) => {
  const meta = getTemplateMeta(templateId);
  const borderColor = ctx.isMono ? '#111111' : '#581c87';
  const accentTextColor = ctx.isMono ? '#111111' : '#581c87';
  const { update } = useFieldUpdater(fields, ctx.isEn, onChange);

  const renderEditableBody = () => {
    if (ctx.isEn) {
      if (templateId === 'death' || templateId === 'death-en') {
        return (
          <>
            <p>
              This is to certify that{' '}
              <span className="font-bold">{fields.applicantName || '..........'}</span> was a
              permanent resident of {ctx.unionNameEn} and citizen of Bangladesh. To the best of my
              knowledge, he/she passed away on{' '}
              <InlineEdit
                value={fields.deathDate}
                placeholder="DD-MM-YYYY"
                minWidthClass="min-w-[90px]"
                isEn
                editable={ctx.editable}
                onCommit={(v) => update('deathDate', v)}
              />
              {fields.deathCause.trim() ? ` (${fields.deathCause.trim()})` : ''}.
            </p>
            <p>May the departed soul rest in peace.</p>
          </>
        );
      }
      return (
        <>
          <p>
            This is to certify that{' '}
            <span className="font-bold">{fields.applicantName || '..........'}</span> is personally
            known to me. He/She is a permanent resident of {ctx.unionNameEn} and a citizen of
            Bangladesh by birth. To the best of my knowledge, his/her moral character is good and
            he/she is not involved in any anti-state or anti-social activities.
          </p>
          <p>I wish him/her every success and prosperity in life.</p>
        </>
      );
    }

    switch (templateId) {
      case 'same-person':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের
              নাগরিক। আমার জানামতে তিনি অত্র এলাকায় একই ব্যক্তি উল্লেখিত একাধিক নামে পরিচিত। ইহা
              সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'citizenship':
        return (
          <>
            <p>
              আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম
              সূত্রে বাংলাদেশের একজন প্রকৃত নাগরিক। আমার জানামতে সে রাষ্ট্র বা সমাজ বিরোধী কোনো
              কাজের সহিত জড়িত নহে। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'character':
        return (
          <>
            <p>
              আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম
              সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে তাহার স্বভাব-চরিত্র ভালো এবং সে রাষ্ট্র বা সমাজ
              বিরোধী কোনো কাজের সহিত জড়িত নহে।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'death':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। তিনি {ctx.unionName} এর স্থায়ী বাসিন্দা ছিলেন। আমার জানামতে
              তিনি বিগত{' '}
              <InlineEdit
                value={fields.deathDate}
                placeholder="মৃত্যুর তারিখ"
                minWidthClass="min-w-[95px]"
                numeric
                editable={ctx.editable}
                onCommit={(v) => update('deathDate', v)}
              />{' '}
              ইং তারিখে মৃত্যুবরণ করিয়াছেন। ইহা সত্য।
            </p>
            <p>আমি তাহার বিদেহী আত্মার মাগফিরাত কামনা করি।</p>
          </>
        );
      case 'unmarried':
        return (
          <>
            <p>
              আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম
              সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে অদ্যাবধি সে অবিবাহিত এবং তাহার স্বভাব-চরিত্র
              ভালো। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-year':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তিনি পেশায়
              একজন{' '}
              <InlineEdit
                value={fields.occupation}
                placeholder="পেশা"
                minWidthClass="min-w-[95px]"
                editable={ctx.editable}
                onCommit={(v) => update('occupation', v)}
              />{' '}
              এবং তাহার বাৎসরিক আনুমানিক আয়{' '}
              <InlineEdit
                value={fields.annualIncome}
                placeholder="১,৮০,০০০"
                minWidthClass="min-w-[85px]"
                numeric
                editable={ctx.editable}
                onCommit={(v) => update('annualIncome', v)}
              />{' '}
              টাকা মাত্র। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-month':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তিনি পেশায়
              একজন{' '}
              <InlineEdit
                value={fields.occupation}
                placeholder="পেশা"
                minWidthClass="min-w-[95px]"
                editable={ctx.editable}
                onCommit={(v) => update('occupation', v)}
              />{' '}
              এবং তাহার মাসিক আনুমানিক আয়{' '}
              <InlineEdit
                value={fields.monthlyIncome}
                placeholder="১৫,০০০"
                minWidthClass="min-w-[80px]"
                numeric
                editable={ctx.editable}
                onCommit={(v) => update('monthlyIncome', v)}
              />{' '}
              টাকা মাত্র। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-second-bibaho':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তিনি
              অদ্যাবধি দ্বিতীয় বিবাহ করেন নাই (উদ্দেশ্যঃ{' '}
              <InlineEdit
                value={fields.purpose}
                placeholder="ভাতা/পেনশন/অন্যান্য"
                minWidthClass="min-w-[120px]"
                editable={ctx.editable}
                onCommit={(v) => update('purpose', v)}
              />
              )। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-bhumihin':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তাহার নিজ
              নামে কোনো কৃষি জমি বা উল্লেখযোগ্য স্থাবর সম্পত্তি নাই, সে একজন ভূমিহীন ও অসচ্ছল
              ব্যক্তি। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-basinda':
        return (
          <>
            <p>
              আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম
              সূত্রে বাংলাদেশের নাগরিক। আমি তাহার স্থায়ী ঠিকানা সম্পর্কে নিশ্চিত হইয়া এই প্রত্যয়ন
              প্রদান করিলাম।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-muktijodha':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। তিনি {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তিনি একজন
              বীর মুক্তিযোদ্ধা / মুক্তিযোদ্ধা পরিবারের সদস্য (গেজেট/মুক্তিবার্তা নংঃ{' '}
              <InlineEdit
                value={fields.freedomFighterNo}
                placeholder="গেজেট নং"
                minWidthClass="min-w-[90px]"
                numeric
                editable={ctx.editable}
                onCommit={(v) => update('freedomFighterNo', v)}
              />
              )। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-bhata':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। তিনি {ctx.unionName} এর স্থায়ী বাসিন্দা এবং{' '}
              <InlineEdit
                value={fields.allowanceType}
                placeholder="বয়স্ক / বিধবা ভাতা"
                minWidthClass="min-w-[120px]"
                editable={ctx.editable}
                onCommit={(v) => update('allowanceType', v)}
              />{' '}
              পাওয়ার যোগ্য / সুবিধাভোগী। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-pension':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। তিনি {ctx.unionName} এর স্থায়ী বাসিন্দা (দপ্তরঃ{' '}
              <InlineEdit
                value={fields.pensionDepartment}
                placeholder="প্রতিষ্ঠান / দপ্তর"
                minWidthClass="min-w-[120px]"
                editable={ctx.editable}
                onCommit={(v) => update('pensionDepartment', v)}
              />
              )। আমার জানামতে তিনি অদ্যাবধি জীবিত আছেন এবং পেনশন উত্তোলনের উপযুক্ত। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-voter-name':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। তাহার জাতীয় পরিচয়পত্রে "
              <InlineEdit
                value={fields.wrongInfo}
                placeholder="ভুল নাম"
                minWidthClass="min-w-[110px]"
                editable={ctx.editable}
                onCommit={(v) => update('wrongInfo', v)}
              />
              " এর পরিবর্তে প্রকৃত ও সঠিক নাম "
              <InlineEdit
                value={fields.correctInfo}
                placeholder="সঠিক নাম"
                minWidthClass="min-w-[110px]"
                editable={ctx.editable}
                onCommit={(v) => update('correctInfo', v)}
              />
              " হইবে। উভয় নামের ব্যক্তি একই ও অভিন্ন। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-voter-change':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে বর্তমানে {ctx.unionName} এর স্থায়ী বাসিন্দা (এলাকাঃ{' '}
              <InlineEdit
                value={fields.purpose}
                placeholder="পূর্বের / নতুন এলাকা"
                minWidthClass="min-w-[130px]"
                editable={ctx.editable}
                onCommit={(v) => update('purpose', v)}
              />
              )। ভোটার এলাকা পরিবর্তনের জন্য অত্র ইউনিয়ন পরিষদের কোনো আপত্তি নাই।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-birth':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা। আমার জানামতে তাহার প্রকৃত
              জন্ম তারিখ{' '}
              <InlineEdit
                value={fields.dob}
                placeholder="১৫-০৫-১৯৯৮"
                minWidthClass="min-w-[95px]"
                numeric
                editable={ctx.editable}
                onCommit={(v) => update('dob', v)}
              />{' '}
              ইং। ইহা সত্য।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'protaon-other':
        return (
          <>
            {ctx.editable ? (
              <textarea
                rows={3}
                aria-label="প্রত্যয়নের মূল বক্তব্য"
                value={fields.bodyText}
                onChange={(e) => update('bodyText', e.target.value)}
                placeholder="এখানে প্রত্যয়নের মূল বক্তব্য লিখুন..."
                className="no-print direct-field w-full text-center font-bold p-2 text-[14px] leading-[1.85] outline-none placeholder:text-slate-400"
              />
            ) : null}
            <p className={ctx.editable ? 'hidden print:block' : ''}>
              {fields.bodyText.trim() ||
                `আমি তাকে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক। বর্ণিত তথ্যসমূহ সঠিক।`}
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      case 'passport-reissue':
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের
              নাগরিক। তাহার পূর্বের পাসপোর্ট নং{' '}
              <InlineEdit
                value={fields.passportNo}
                placeholder="পাসপোর্ট নং"
                minWidthClass="min-w-[100px]"
                editable={ctx.editable}
                onCommit={(v) => update('passportNo', v)}
              />{' '}
              রিইস্যু/নবায়নের ক্ষেত্রে অত্র ইউনিয়ন পরিষদের কোনো আপত্তি নাই।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
      default:
        return (
          <>
            <p>
              আমি তাকে চিনি ও জানি। সে {ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের
              নাগরিক।
            </p>
            <p>আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।</p>
          </>
        );
    }
  };

  return (
    <div className="certificate-paper p-[12mm] flex flex-col">
      <div
        className="flex-1 p-[3px] flex flex-col"
        style={{ border: `4px solid ${borderColor}` }}
      >
        <div
          className="flex-1 px-9 py-7 flex flex-col relative overflow-hidden"
          style={{ border: `1.5px solid ${borderColor}` }}
        >
          {/* Central Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
            <img
              src={govtSealUrl}
              alt=""
              aria-hidden="true"
              className={`w-[330px] h-[330px] object-contain ${
                ctx.isMono ? 'grayscale contrast-125' : ''
              }`}
              style={{ opacity: ctx.isMono ? 0.08 : 0.13 }}
            />
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            {/* Header */}
            <div className="relative flex items-center justify-center mb-5 min-h-[76px]">
              <div className="text-center px-16">
                <div className="text-[14.5px] font-medium text-neutral-800">
                  {ctx.isEn ? "Government of the People's Republic of Bangladesh" : settings.govtHeader}
                </div>
                <h1
                  className="text-[24px] font-bold leading-snug mt-0.5"
                  style={{ color: accentTextColor }}
                >
                  {ctx.isEn ? ctx.unionNameEn : ctx.unionName}
                </h1>
                <div className="text-[14.5px] font-medium text-neutral-800 mt-0.5">
                  {ctx.isEn
                    ? `Upazila : ${ctx.upazilaEn}, District : ${ctx.districtEn}`
                    : `উপজেলা : ${ctx.upazila}, জেলা : ${ctx.district}`}
                </div>
              </div>
              <div className="absolute right-0 top-0">
                <img
                  src={govtSealUrl}
                  alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিল"
                  className={`w-[74px] h-[74px] object-contain ${
                    ctx.isMono ? 'grayscale contrast-125' : ''
                  }`}
                />
              </div>
            </div>

            {/* Search Code & Date (Editable Inline) */}
            <div className="flex items-center justify-between text-[13.5px] font-medium text-neutral-900 mb-5">
              <div>
                {ctx.isEn ? 'Tracking No - ' : `${meta.numberLabel} - `}
                <InlineEdit
                  value={fields.certificateNo}
                  placeholder="২৩৩৮৫"
                  fallback="---"
                  className="font-bold"
                  minWidthClass="min-w-[65px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('certificateNo', v)}
                />
              </div>
              <div>
                {ctx.isEn ? 'Date: ' : `${meta.dateLabel}ঃ `}
                <InlineEdit
                  value={fields.issueDate}
                  placeholder="২৬-১২-২০২৬"
                  fallback="---"
                  className="font-bold"
                  minWidthClass="min-w-[90px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('issueDate', v)}
                />
              </div>
            </div>

            {/* Boxed Title */}
            <div className="flex justify-center mb-6">
              <div className="border border-neutral-800 rounded-[8px] px-10 py-1.5 text-[18px] font-bold text-neutral-900 bg-white/80">
                {ctx.isEn && meta.englishTitle
                  ? meta.englishTitle
                  : meta.id.startsWith('protaon-') || meta.id === 'same-person'
                  ? 'প্রত্যয়ন পত্র'
                  : meta.title}
              </div>
            </div>

            {/* Opening Declaration */}
            <div className="text-[15px] font-bold text-neutral-900 mb-4">
              {ctx.isEn ? 'TO WHOM IT MAY CONCERN' : 'আমি এই মর্মে প্রত্যয়ন করছি যে ,'}
            </div>

            {/* Directly Editable Dotted Rows */}
            <div className="space-y-2.5 mb-6">
              <DottedRow
                label={ctx.isEn ? 'Name' : 'নাম'}
                value={fields.applicantName}
                placeholder={ctx.isEn ? 'Enter full name' : 'পূর্ণ নাম লিখুন'}
                isEn={ctx.isEn}
                editable={ctx.editable}
                onCommit={(v) => update('applicantName', v)}
              />
              <DottedRow
                label={
                  ctx.isEn ? (
                    'Father/Husband Name'
                  ) : ctx.editable ? (
                    <>
                      <select
                        aria-label="সম্পর্কের পরিচয়"
                        value={fields.relationPrefix}
                        onChange={(e) =>
                          update(
                            'relationPrefix',
                            e.target.value as CertificateFields['relationPrefix']
                          )
                        }
                        className="no-print bg-transparent font-semibold text-neutral-900 outline-none cursor-pointer"
                      >
                        <option value="পিতা/স্বামীঃ">পিতা/স্বামীর নাম</option>
                        <option value="পিতাঃ">পিতার নাম</option>
                        <option value="স্বামীঃ">স্বামীর নাম</option>
                      </select>
                      <span className="hidden print:inline">
                        {fields.relationPrefix === 'পিতাঃ'
                          ? 'পিতার নাম'
                          : fields.relationPrefix === 'স্বামীঃ'
                            ? 'স্বামীর নাম'
                            : 'পিতা/স্বামীর নাম'}
                      </span>
                    </>
                  ) : fields.relationPrefix === 'পিতাঃ' ? (
                    'পিতার নাম'
                  ) : fields.relationPrefix === 'স্বামীঃ' ? (
                    'স্বামীর নাম'
                  ) : (
                    'পিতা/স্বামীর নাম'
                  )
                }
                value={fields.fatherOrHusbandName}
                placeholder={ctx.isEn ? 'Father/Husband name' : 'পিতা/স্বামীর নাম লিখুন'}
                isEn={ctx.isEn}
                editable={ctx.editable}
                onCommit={(v) => update('fatherOrHusbandName', v)}
              />
              <DottedRow
                label={ctx.isEn ? 'Mother Name' : 'মাতার নাম'}
                value={fields.motherName}
                placeholder={ctx.isEn ? 'Mother name' : 'মাতার নাম (না থাকলে ----)'}
                isEn={ctx.isEn}
                editable={ctx.editable}
                onCommit={(v) => update('motherName', v)}
              />

              {(templateId === 'citizenship' ||
                templateId === 'citizenship-en' ||
                templateId === 'unmarried' ||
                templateId === 'protaon-basinda' ||
                templateId === 'protaon-birth' ||
                fields.dob.trim()) && (
                <DottedRow
                  label={ctx.isEn ? 'Date of Birth' : 'জন্ম তারিখ'}
                  value={fields.dob}
                  placeholder={ctx.isEn ? 'DD-MM-YYYY (optional)' : 'দিন-মাস-বছর (ঐচ্ছিক)'}
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('dob', v)}
                />
              )}

              {(templateId === 'death' || templateId === 'death-en') && (
                <>
                  <DottedRow
                    label={ctx.isEn ? 'Date of Death' : 'মৃত্যুর তারিখ'}
                    value={fields.deathDate}
                    placeholder={ctx.isEn ? 'DD-MM-YYYY' : 'মৃত্যুর তারিখ'}
                    numeric
                    isEn={ctx.isEn}
                    editable={ctx.editable}
                    onCommit={(v) => update('deathDate', v)}
                  />
                  <DottedRow
                    label={ctx.isEn ? 'Cause of Death' : 'মৃত্যুর কারণ'}
                    value={fields.deathCause}
                    placeholder={ctx.isEn ? 'Optional' : 'মৃত্যুর কারণ (ঐচ্ছিক)'}
                    isEn={ctx.isEn}
                    editable={ctx.editable}
                    onCommit={(v) => update('deathCause', v)}
                  />
                </>
              )}

              {(ctx.editable || fields.nidOrBirthNo.trim()) && (
                <DottedRow
                  label={ctx.isEn ? 'NID / Birth Reg No' : 'এনআইডি / জন্ম সনদ নং'}
                  value={fields.nidOrBirthNo}
                  placeholder={ctx.isEn ? 'Optional' : 'ঐচ্ছিক'}
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('nidOrBirthNo', v)}
                />
              )}

              <DottedRow
                label={ctx.isEn ? 'Village' : 'গ্রাম'}
                value={fields.village}
                placeholder={ctx.isEn ? 'Village name' : 'গ্রামের নাম'}
                isEn={ctx.isEn}
                editable={ctx.editable}
                onCommit={(v) => update('village', v)}
                secondaryLabel={ctx.isEn ? 'Ward No' : 'ওয়ার্ড নং'}
                secondaryValue={fields.wardNo}
                secondaryPlaceholder={ctx.isEn ? '05' : '০৫'}
                secondaryNumeric
                onSecondaryCommit={(v) => update('wardNo', v)}
              />
              <DottedRow
                label={ctx.isEn ? 'Post Office' : 'ডাকঘর'}
                value={ctx.isEn ? ctx.postOfficeEn : ctx.postOffice}
                editable={false}
              />
              <DottedRow
                label={ctx.isEn ? 'Upazila' : 'উপজেলা'}
                value={ctx.isEn ? ctx.upazilaEn : ctx.upazila}
                editable={false}
              />
              <DottedRow
                label={ctx.isEn ? 'District' : 'জেলা'}
                value={ctx.isEn ? ctx.districtEn : ctx.district}
                editable={false}
              />
            </div>

            {/* Body Attestation Statement */}
            <div className="text-[14px] font-bold leading-[1.9] text-center text-neutral-900 space-y-3 px-2">
              {renderEditableBody()}
            </div>

            {/* Bottom QR + Signatory */}
            <div className="mt-auto pt-8 avoid-break">
              <div className="flex items-end justify-between gap-4 px-4">
                <div className="p-1 bg-white">
                  <QRCodeSVG
                    value={ctx.qrPayload}
                    size={88}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#111111"
                  />
                </div>

                {settings.showDigitalSeal && settings.sealDataUrl && (
                  <div className="pb-3">
                    <img
                      src={settings.sealDataUrl}
                      alt="ইউনিয়ন পরিষদ সিল"
                      className="w-24 h-24 object-contain opacity-85"
                    />
                  </div>
                )}

                <SignatoryBlock settings={settings} ctx={ctx} />
              </div>

              <div className="mt-4 pt-1 text-[11px] text-neutral-600 text-center">
                {ctx.isEn ? ctx.unionNameEn : ctx.unionName} &bull;{' '}
                {ctx.isEn ? 'Verify:' : 'যাচাই লিংক:'} {ctx.verifyDisplayUrl}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const TradeLicenceCertificate: React.FC<{
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
  onChange?: (next: CertificateFields) => void;
}> = ({ fields, settings, ctx, onChange }) => {
  const tr = fields.trade;
  const f = tr.fees;
  const totalFee =
    parseFeeNum(f.newFee) +
    parseFeeNum(f.renewal) +
    parseFeeNum(f.arrears) +
    parseFeeNum(f.surcharge) +
    parseFeeNum(f.correctionFee) +
    parseFeeNum(f.signboard) +
    parseFeeNum(f.professionTax) +
    parseFeeNum(f.vat);

  const fmt = (n: number) => (ctx.isEn ? String(n) : toBengaliDigits(n));
  const borderColor = ctx.isMono ? '#111111' : '#0f766e';
  const { update } = useFieldUpdater(fields, ctx.isEn, onChange);

  const updateTrade = <K extends keyof CertificateFields['trade']>(
    key: K,
    val: CertificateFields['trade'][K],
    numeric = false
  ) => {
    if (!onChange) return;
    const finalVal =
      numeric && !ctx.isEn && typeof val === 'string'
        ? (toBengaliDigits(val) as CertificateFields['trade'][K])
        : val;
    onChange({ ...fields, trade: { ...tr, [key]: finalVal } });
  };

  const updateFee = (key: keyof CertificateFields['trade']['fees'], raw: string) => {
    if (!onChange) return;
    onChange({
      ...fields,
      trade: {
        ...tr,
        fees: { ...f, [key]: ctx.isEn ? raw : toBengaliDigits(raw) },
      },
    });
  };

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        updateTrade('photoDataUrl', reader.result);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="certificate-paper p-[10mm] flex flex-col">
      <div className="flex-1 p-[3px] flex flex-col" style={{ border: `3px solid ${borderColor}` }}>
        <div
          className="flex-1 px-7 py-5 flex flex-col relative overflow-hidden"
          style={{ border: `1px solid ${borderColor}` }}
        >
          {/* Center Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
            <img
              src={govtSealUrl}
              alt=""
              aria-hidden="true"
              className={`w-[320px] h-[320px] object-contain ${ctx.isMono ? 'grayscale contrast-125' : ''}`}
              style={{ opacity: ctx.isMono ? 0.07 : 0.1 }}
            />
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between gap-4 mb-3">
              <img
                src={govtSealUrl}
                alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিল"
                className={`w-[68px] h-[68px] object-contain shrink-0 ${ctx.isMono ? 'grayscale contrast-125' : ''}`}
              />
              <div className="text-center flex-1">
                <div className="text-[12.5px] font-medium text-neutral-700">
                  {ctx.isEn ? "Government of the People's Republic of Bangladesh" : settings.govtHeader}
                </div>
                <h1 className="text-[20px] font-bold" style={{ color: borderColor }}>
                  {ctx.isEn ? ctx.unionNameEn : ctx.unionName}
                </h1>
                <div className="text-[13px] text-neutral-700">
                  {ctx.isEn
                    ? `Upazila: ${ctx.upazilaEn}, District: ${ctx.districtEn}`
                    : `উপজেলাঃ ${ctx.upazila}, জেলাঃ ${ctx.district}`}
                </div>
                <div
                  className="inline-block mt-1.5 px-6 py-1 rounded-md text-[15px] font-bold text-white"
                  style={{ backgroundColor: borderColor }}
                >
                  {ctx.isEn ? 'TRADE LICENCE' : 'ট্রেড লাইসেন্স'}
                </div>
              </div>

              {/* Clickable Photo Upload Box */}
              <label
                className={`w-[74px] h-[88px] border border-neutral-400 bg-neutral-50 flex flex-col items-center justify-center text-[10px] text-neutral-500 shrink-0 overflow-hidden ${
                  ctx.editable ? 'cursor-pointer hover:bg-teal-50' : ''
                }`}
              >
                {tr.photoDataUrl ? (
                  <img src={tr.photoDataUrl} alt="ছবি" className="w-full h-full object-cover" />
                ) : (
                  <span className="no-print text-center px-1 flex flex-col items-center gap-1">
                    {ctx.editable && <Upload className="w-3.5 h-3.5 text-teal-700" />}
                    {ctx.isEn ? 'Photo' : 'ছবি দিন'}
                  </span>
                )}
                {ctx.editable && (
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                )}
              </label>
            </div>

            {/* Meta Bar (Editable) */}
            <div className="grid grid-cols-3 gap-2 border-y border-neutral-300 py-1.5 text-[12.5px] font-semibold mb-3">
              <div>
                {ctx.isEn ? 'Licence No:' : 'লাইসেন্স নংঃ'}{' '}
                <InlineEdit
                  value={fields.certificateNo}
                  placeholder="টিএল-২০২৬-১০৪"
                  fallback="---"
                  minWidthClass="min-w-[85px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('certificateNo', v)}
                />
              </div>
              <div className="text-center">
                {ctx.isEn ? 'Financial Year:' : 'অর্থ বছরঃ'}{' '}
                <InlineEdit
                  value={tr.financialYear}
                  placeholder="২০২৬-২০২৭"
                  fallback="---"
                  minWidthClass="min-w-[75px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => updateTrade('financialYear', v)}
                />
              </div>
              <div className="text-right">
                {ctx.isEn ? 'Issue Date:' : 'ইস্যুর তারিখঃ'}{' '}
                <InlineEdit
                  value={fields.issueDate}
                  placeholder="২৬-১২-২০২৬"
                  fallback="---"
                  minWidthClass="min-w-[80px]"
                  numeric
                  isEn={ctx.isEn}
                  editable={ctx.editable}
                  onCommit={(v) => update('issueDate', v)}
                />
              </div>
            </div>

            {/* Main Info Table (Editable Cells) */}
            <table className="w-full border-collapse border border-neutral-400 text-[12.5px] mb-3.5">
              <tbody>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold w-[34%] bg-neutral-50">
                    {ctx.isEn ? 'Organization / Business Name' : 'প্রতিষ্ঠানের নাম'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-bold">
                    <CellEdit
                      ariaLabel="প্রতিষ্ঠানের নাম"
                      value={tr.organizationName}
                      fallback="---"
                      placeholder={ctx.isEn ? 'Business Name' : 'প্রতিষ্ঠানের নাম লিখুন'}
                      className="font-bold placeholder:text-slate-400 placeholder:font-normal"
                      editable={ctx.editable}
                      onChange={(raw) => updateTrade('organizationName', raw)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'Owner / Proprietor Name' : 'লাইসেন্সধারী / স্বত্বাধিকারীর নাম'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-bold">
                    <CellEdit
                      ariaLabel="মালিকের নাম"
                      value={fields.applicantName}
                      fallback="---"
                      placeholder={ctx.isEn ? 'Owner Name' : 'মালিকের পূর্ণ নাম লিখুন'}
                      className="font-bold placeholder:text-slate-400 placeholder:font-normal"
                      editable={ctx.editable}
                      onChange={(raw) => update('applicantName', raw)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'Father / Husband Name' : 'পিতা / স্বামীর নাম'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5">
                    <CellEdit
                      ariaLabel="পিতা/স্বামীর নাম"
                      value={fields.fatherOrHusbandName}
                      fallback="---"
                      placeholder={ctx.isEn ? 'Father/Husband Name' : 'পিতা/স্বামীর নাম'}
                      className="placeholder:text-slate-400"
                      editable={ctx.editable}
                      onChange={(raw) => update('fatherOrHusbandName', raw)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'Mother Name' : 'মাতার নাম'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5">
                    <CellEdit
                      ariaLabel="মাতার নাম"
                      value={fields.motherName}
                      fallback="----"
                      placeholder="----"
                      className="placeholder:text-slate-400"
                      editable={ctx.editable}
                      onChange={(raw) => update('motherName', raw)}
                    />
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'Business Nature & Type' : 'ব্যবসার প্রকৃতি ও ধরন'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5">
                    {ctx.editable ? (
                      <>
                        <div className="no-print flex items-center gap-1.5">
                          <input
                            type="text"
                            value={tr.businessNature}
                            onChange={(e) => updateTrade('businessNature', e.target.value)}
                            placeholder={ctx.isEn ? 'Proprietorship' : 'একক মালিকানা'}
                            className="direct-cell-input w-[40%] placeholder:text-slate-400"
                          />
                          <span>—</span>
                          <input
                            type="text"
                            value={tr.businessType}
                            onChange={(e) => updateTrade('businessType', e.target.value)}
                            placeholder={ctx.isEn ? 'Grocery / Store' : 'ব্যবসার ধরন'}
                            className="direct-cell-input flex-1 placeholder:text-slate-400"
                          />
                        </div>
                        <span className="hidden print:inline">
                          {`${tr.businessNature || '---'} — ${tr.businessType || '---'}`}
                        </span>
                      </>
                    ) : (
                      `${tr.businessNature || '---'} — ${tr.businessType || '---'}`
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'Business Address' : 'ব্যবসা প্রতিষ্ঠানের ঠিকানা'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5">
                    {ctx.editable ? (
                      <div className="flex flex-wrap items-center gap-1">
                        <span>{ctx.isEn ? 'Holding:' : 'হোল্ডিংঃ'}</span>
                        <InlineEdit
                          value={tr.holdingNo}
                          placeholder="১০৫"
                          minWidthClass="min-w-[36px]"
                          numeric
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => updateTrade('holdingNo', v)}
                        />
                        <span>,</span>
                        <InlineEdit
                          value={tr.roadNo}
                          placeholder={ctx.isEn ? 'Road / Bazar' : 'রোড / বাজার'}
                          minWidthClass="min-w-[90px]"
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => updateTrade('roadNo', v)}
                        />
                        <span>, {ctx.isEn ? 'Village:' : 'গ্রামঃ'}</span>
                        <InlineEdit
                          value={fields.village}
                          placeholder={ctx.isEn ? 'Village' : 'গ্রাম'}
                          minWidthClass="min-w-[75px]"
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => update('village', v)}
                        />
                        <span>, {ctx.isEn ? 'Ward:' : 'ওয়ার্ডঃ'}</span>
                        <InlineEdit
                          value={fields.wardNo}
                          placeholder="০৩"
                          minWidthClass="min-w-[32px]"
                          numeric
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => update('wardNo', v)}
                        />
                        <span>
                          , {ctx.isEn ? `${ctx.upazilaEn}, ${ctx.districtEn}` : `${ctx.upazila}, ${ctx.district}`}
                        </span>
                      </div>
                    ) : (
                      [
                        tr.holdingNo && (ctx.isEn ? `Holding: ${tr.holdingNo}` : `হোল্ডিংঃ ${tr.holdingNo}`),
                        tr.roadNo,
                        tr.area || fields.village,
                        fields.wardNo && (ctx.isEn ? `Ward: ${fields.wardNo}` : `ওয়ার্ডঃ ${fields.wardNo}`),
                        ctx.isEn ? ctx.postOfficeEn : ctx.postOffice,
                        ctx.isEn ? ctx.upazilaEn : ctx.upazila,
                        ctx.isEn ? ctx.districtEn : ctx.district,
                      ]
                        .filter(Boolean)
                        .join(', ')
                    )}
                  </td>
                </tr>
                <tr>
                  <td className="border border-neutral-400 px-2.5 py-1.5 font-semibold bg-neutral-50">
                    {ctx.isEn ? 'NID / TIN / Mobile' : 'এনআইডি / টিআইএন / মোবাইল'}
                  </td>
                  <td className="border border-neutral-400 px-2.5 py-1.5">
                    {ctx.editable ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <span>NID:</span>
                        <InlineEdit
                          value={fields.nidOrBirthNo}
                          placeholder="এনআইডি"
                          minWidthClass="min-w-[95px]"
                          numeric
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => update('nidOrBirthNo', v)}
                        />
                        <span>| TIN:</span>
                        <InlineEdit
                          value={tr.tin}
                          placeholder="TIN"
                          minWidthClass="min-w-[75px]"
                          numeric
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => updateTrade('tin', v)}
                        />
                        <span>| {ctx.isEn ? 'Mob:' : 'মোবাইল:'}</span>
                        <InlineEdit
                          value={tr.mobile}
                          placeholder="০১৭০০০০০০০০"
                          minWidthClass="min-w-[95px]"
                          numeric
                          isEn={ctx.isEn}
                          editable
                          onCommit={(v) => updateTrade('mobile', v)}
                        />
                      </div>
                    ) : (
                      [
                        fields.nidOrBirthNo && `NID: ${fields.nidOrBirthNo}`,
                        tr.tin && `TIN: ${tr.tin}`,
                        tr.mobile && `${ctx.isEn ? 'Mob' : 'মোবাইল'}: ${tr.mobile}`,
                      ]
                        .filter(Boolean)
                        .join('  |  ') || '---'
                    )}
                  </td>
                </tr>
              </tbody>
            </table>

            {/* Fee Table (Editable Cells + Live Auto-Total) */}
            <div className="text-[12.5px] font-bold mb-1">
              {ctx.isEn ? 'Fee & Tax Schedule:' : 'আদায়কৃত ফি ও করের বিবরণঃ'}
            </div>
            <table className="w-full border-collapse border border-neutral-400 text-[11.5px] mb-3">
              <thead>
                <tr className="bg-neutral-100">
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'New' : 'নতুন'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'Renewal' : 'নবায়ন'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'Arrears' : 'বকেয়া'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'Surcharge' : 'সারচার্জ'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'Signboard' : 'সাইনবোর্ড'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'Prof. Tax' : 'পেশা কর'}
                  </th>
                  <th className="border border-neutral-400 px-1.5 py-1 text-center">
                    {ctx.isEn ? 'VAT' : 'ভ্যাট'}
                  </th>
                  <th className="border border-neutral-400 px-2 py-1 text-center font-bold">
                    {ctx.isEn ? 'Total' : 'সর্বমোট'}
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="text-center font-semibold">
                  {(
                    [
                      'newFee',
                      'renewal',
                      'arrears',
                      'surcharge',
                      'signboard',
                      'professionTax',
                      'vat',
                    ] as const
                  ).map((feeKey) => (
                    <td key={feeKey} className="border border-neutral-400 px-1 py-1.5">
                      <CellEdit
                        ariaLabel={feeKey}
                        inputMode="numeric"
                        value={f[feeKey]}
                        fallback="০"
                        className="text-center font-semibold"
                        editable={ctx.editable}
                        onChange={(raw) => updateFee(feeKey, raw)}
                      />
                    </td>
                  ))}
                  <td className="border border-neutral-400 px-2 py-1.5 font-bold bg-teal-50/40">
                    {fmt(totalFee)} {ctx.isEn ? 'BDT' : 'টাকা'}
                  </td>
                </tr>
              </tbody>
            </table>

            <p className="text-[12px] leading-[1.6] text-neutral-700 mb-4">
              {ctx.isEn
                ? `This Trade Licence is valid until 30th June of the financial year ${tr.financialYear || '---'} subject to local government rules.`
                : `উক্ত লাইসেন্সটি ${tr.financialYear || '---'} অর্থ বছরের ৩০শে জুন পর্যন্ত স্থানীয় সরকার (ইউনিয়ন পরিষদ) বিধি অনুযায়ী বলবৎ থাকিবে।`}
            </p>

            {/* Footer */}
            <div className="mt-auto pt-4 flex items-end justify-between avoid-break">
              <div className="p-1 bg-white border border-neutral-200">
                <QRCodeSVG value={ctx.qrPayload} size={82} level="M" bgColor="#ffffff" fgColor="#111111" />
              </div>
              <SignatoryBlock settings={settings} ctx={ctx} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

const OfficialApplicationDocument: React.FC<{
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
  onChange?: (next: CertificateFields) => void;
}> = ({ templateId, fields, settings, ctx, onChange }) => {
  const meta = getTemplateMeta(templateId);
  const borderColor = ctx.isMono ? '#111111' : '#1e3a8a';
  const { update } = useFieldUpdater(fields, ctx.isEn, onChange);

  const hasExtra = (k: string) => meta.extraFields.some((f) => f.key === k);

  return (
    <div className="certificate-paper p-[12mm] flex flex-col">
      <div className="flex-1 p-[2px] flex flex-col" style={{ border: `2.5px solid ${borderColor}` }}>
        <div
          className="flex-1 px-8 py-6 flex flex-col relative overflow-hidden"
          style={{ border: `1px solid ${borderColor}` }}
        >
          {/* Watermark */}
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none select-none z-0">
            <img
              src={govtSealUrl}
              alt=""
              aria-hidden="true"
              className={`w-[300px] h-[300px] object-contain ${ctx.isMono ? 'grayscale contrast-125' : ''}`}
              style={{ opacity: ctx.isMono ? 0.07 : 0.1 }}
            />
          </div>

          <div className="relative z-10 flex-1 flex flex-col">
            {/* Header */}
            <div className="flex items-center justify-between gap-4 border-b border-neutral-400 pb-3 mb-4">
              <img
                src={govtSealUrl}
                alt="গণপ্রজাতন্ত্রী বাংলাদেশ সরকার সিল"
                className={`w-[64px] h-[64px] object-contain ${ctx.isMono ? 'grayscale contrast-125' : ''}`}
              />
              <div className="text-center flex-1">
                <div className="text-[13px] text-neutral-700">{settings.govtHeader}</div>
                <h1 className="text-[20px] font-bold" style={{ color: borderColor }}>
                  {ctx.unionName}
                </h1>
                <div className="text-[13px] text-neutral-700">
                  উপজেলাঃ {ctx.upazila}, জেলাঃ {ctx.district}
                </div>
              </div>
              <div className="w-[64px]" />
            </div>

            <div className="flex items-center justify-between text-[13px] font-semibold mb-4">
              <div>
                {meta.numberLabel}ঃ{' '}
                <InlineEdit
                  value={fields.certificateNo}
                  placeholder="নম্বর"
                  fallback="---"
                  minWidthClass="min-w-[65px]"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('certificateNo', v)}
                />
              </div>
              <div>
                {meta.dateLabel}ঃ{' '}
                <InlineEdit
                  value={fields.issueDate}
                  placeholder="২৬-১২-২০২৬"
                  fallback="---"
                  minWidthClass="min-w-[90px]"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('issueDate', v)}
                />
              </div>
            </div>

            {/* Title Banner */}
            <div className="text-center mb-5">
              <span
                className="inline-block px-6 py-1 rounded border text-[16px] font-bold"
                style={{ borderColor, color: borderColor }}
              >
                {meta.title}
              </span>
            </div>

            {/* Recipient & Subject */}
            {(ctx.editable || fields.recipient.trim() || meta.defaultRecipient) && (
              <div className="text-[13.5px] mb-3 leading-[1.6]">
                <div className="font-bold">বরাবর,</div>
                <InlineEdit
                  value={fields.recipient || meta.defaultRecipient || ''}
                  placeholder="প্রাপকের পদবি/দপ্তর (ঐচ্ছিক)"
                  minWidthClass="min-w-[260px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('recipient', v)}
                />
              </div>
            )}

            <div className="text-[13.5px] font-bold mb-4">
              বিষয়ঃ{' '}
              <InlineEdit
                value={fields.subject || meta.defaultSubject || ''}
                placeholder="আবেদনের বিষয় লিখুন"
                minWidthClass="min-w-[300px]"
                editable={ctx.editable}
                onCommit={(v) => update('subject', v)}
              />
            </div>

            {/* Applicant & Specific Details Box (Inline Editable) */}
            <div className="border border-neutral-300 rounded-md p-3.5 bg-white/75 mb-4 text-[13.5px] space-y-2">
              <div>
                <span className="font-semibold">নামঃ</span>{' '}
                <InlineEdit
                  value={fields.applicantName}
                  placeholder="পূর্ণ নাম লিখুন"
                  minWidthClass="min-w-[180px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('applicantName', v)}
                />
              </div>
              <div>
                <span className="font-semibold">{fields.relationPrefix}</span>{' '}
                <InlineEdit
                  value={fields.fatherOrHusbandName}
                  placeholder="পিতা/স্বামীর নাম"
                  minWidthClass="min-w-[150px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('fatherOrHusbandName', v)}
                />{' '}
                &nbsp;|&nbsp; <span className="font-semibold">মাতাঃ</span>{' '}
                <InlineEdit
                  value={fields.motherName}
                  placeholder="----"
                  fallback="----"
                  minWidthClass="min-w-[100px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('motherName', v)}
                />
              </div>
              <div>
                <span className="font-semibold">ঠিকানাঃ</span> গ্রামঃ{' '}
                <InlineEdit
                  value={fields.village}
                  placeholder="গ্রাম"
                  minWidthClass="min-w-[90px]"
                  editable={ctx.editable}
                  onCommit={(v) => update('village', v)}
                />
                , ওয়ার্ড নংঃ{' '}
                <InlineEdit
                  value={fields.wardNo}
                  placeholder="০৬"
                  fallback=".."
                  minWidthClass="min-w-[34px]"
                  numeric
                  editable={ctx.editable}
                  onCommit={(v) => update('wardNo', v)}
                />
                , ডাকঘরঃ {ctx.postOffice}, উপজেলাঃ {ctx.upazila}, জেলাঃ {ctx.district}
              </div>

              {(hasExtra('nidOrBirthNo') || fields.nidOrBirthNo.trim()) && (
                <div>
                  <span className="font-semibold">এনআইডি / জন্ম সনদ নংঃ</span>{' '}
                  <InlineEdit
                    value={fields.nidOrBirthNo}
                    placeholder="নম্বর লিখুন"
                    minWidthClass="min-w-[140px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('nidOrBirthNo', v)}
                  />
                </div>
              )}

              {(hasExtra('dob') || fields.dob.trim()) && (
                <div>
                  <span className="font-semibold">জন্ম তারিখঃ</span>{' '}
                  <InlineEdit
                    value={fields.dob}
                    placeholder="দিন-মাস-বছর"
                    minWidthClass="min-w-[110px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('dob', v)}
                  />
                </div>
              )}

              {(hasExtra('wrongInfo') || fields.wrongInfo.trim()) && (
                <div>
                  <span className="font-semibold">পূর্বের / ভুল তথ্যঃ</span>{' '}
                  <InlineEdit
                    value={fields.wrongInfo}
                    placeholder="পূর্বের তথ্য"
                    minWidthClass="min-w-[180px]"
                    editable={ctx.editable}
                    onCommit={(v) => update('wrongInfo', v)}
                  />
                </div>
              )}

              {(hasExtra('correctInfo') || fields.correctInfo.trim()) && (
                <div>
                  <span className="font-semibold">সংশোধিত সঠিক তথ্যঃ</span>{' '}
                  <InlineEdit
                    value={fields.correctInfo}
                    placeholder="সঠিক তথ্য"
                    minWidthClass="min-w-[180px]"
                    editable={ctx.editable}
                    onCommit={(v) => update('correctInfo', v)}
                  />
                </div>
              )}

              {(hasExtra('secondPartyName') || fields.secondPartyName.trim()) && (
                <div>
                  <span className="font-semibold">দ্বিতীয় পক্ষ / প্রতিপক্ষঃ</span>{' '}
                  <InlineEdit
                    value={fields.secondPartyName}
                    placeholder="নাম"
                    minWidthClass="min-w-[140px]"
                    editable={ctx.editable}
                    onCommit={(v) => update('secondPartyName', v)}
                  />
                  {hasExtra('secondPartyAddress') && (
                    <>
                      {' '}
                      | ঠিকানাঃ{' '}
                      <InlineEdit
                        value={fields.secondPartyAddress}
                        placeholder="ঠিকানা"
                        minWidthClass="min-w-[140px]"
                        editable={ctx.editable}
                        onCommit={(v) => update('secondPartyAddress', v)}
                      />
                    </>
                  )}
                </div>
              )}

              {(hasExtra('contractAmount') || fields.contractAmount.trim()) && (
                <div>
                  <span className="font-semibold">আর্থিক / ভাড়া বিবরণঃ</span>{' '}
                  <InlineEdit
                    value={fields.contractAmount}
                    placeholder="টাকার পরিমাণ"
                    minWidthClass="min-w-[120px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('contractAmount', v)}
                  />
                  {hasExtra('contractDuration') && (
                    <>
                      {' '}
                      | মেয়াদঃ{' '}
                      <InlineEdit
                        value={fields.contractDuration}
                        placeholder="সময়কাল"
                        minWidthClass="min-w-[90px]"
                        editable={ctx.editable}
                        onCommit={(v) => update('contractDuration', v)}
                      />
                    </>
                  )}
                </div>
              )}

              {(hasExtra('caseNo') || fields.caseNo.trim()) && (
                <div>
                  <span className="font-semibold">মামলা নংঃ</span>{' '}
                  <InlineEdit
                    value={fields.caseNo}
                    placeholder="মামলা নং"
                    minWidthClass="min-w-[80px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('caseNo', v)}
                  />
                  {hasExtra('hearingDate') && (
                    <>
                      {' '}
                      | শুনানির তারিখঃ{' '}
                      <InlineEdit
                        value={fields.hearingDate}
                        placeholder="তারিখ ও সময়"
                        minWidthClass="min-w-[130px]"
                        numeric
                        editable={ctx.editable}
                        onCommit={(v) => update('hearingDate', v)}
                      />
                    </>
                  )}
                </div>
              )}

              {(hasExtra('bankName') || fields.bankName.trim()) && (
                <div>
                  <span className="font-semibold">ব্যাংকঃ</span>{' '}
                  <InlineEdit
                    value={fields.bankName}
                    placeholder="ব্যাংক ও শাখা"
                    minWidthClass="min-w-[140px]"
                    editable={ctx.editable}
                    onCommit={(v) => update('bankName', v)}
                  />{' '}
                  | চালান নংঃ{' '}
                  <InlineEdit
                    value={fields.chalanNo}
                    placeholder="নং"
                    minWidthClass="min-w-[70px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('chalanNo', v)}
                  />{' '}
                  | পরিমাণঃ{' '}
                  <InlineEdit
                    value={fields.depositAmount}
                    placeholder="টাকা"
                    minWidthClass="min-w-[70px]"
                    numeric
                    editable={ctx.editable}
                    onCommit={(v) => update('depositAmount', v)}
                  />
                </div>
              )}

              {(hasExtra('purpose') || fields.purpose.trim()) && (
                <div>
                  <span className="font-semibold">উদ্দেশ্য / বিবরণঃ</span>{' '}
                  <InlineEdit
                    value={fields.purpose}
                    placeholder="উদ্দেশ্য লিখুন"
                    minWidthClass="min-w-[180px]"
                    editable={ctx.editable}
                    onCommit={(v) => update('purpose', v)}
                  />
                </div>
              )}
            </div>

            {/* Body (Editable Textarea + Print Mirror) */}
            <div className="text-[13.8px] leading-[1.8] text-justify text-neutral-900 space-y-2.5 mb-6">
              {ctx.editable && (
                <textarea
                  rows={4}
                  aria-label="আবেদনের মূল বক্তব্য"
                  value={fields.bodyText}
                  onChange={(e) => update('bodyText', e.target.value)}
                  placeholder={`মহোদয়, যথাবিহিত সম্মানপূর্বক নিবেদন এই যে, আমি অত্র ${ctx.unionName}-এর একজন স্থায়ী বাসিন্দা। উপরোক্ত বিষয় ও তথ্যাদি বিবেচনা করিয়া প্রয়োজনীয় ব্যবস্থা গ্রহণের জন্য বিনীত অনুরোধ জানাইতেছি।`}
                  className="no-print direct-field w-full p-2 text-[13.8px] leading-[1.8] outline-none placeholder:text-slate-400"
                />
              )}
              <p className={ctx.editable ? 'hidden print:block whitespace-pre-wrap' : 'whitespace-pre-wrap'}>
                {fields.bodyText.trim() ||
                  `মহোদয়, যথাবিহিত সম্মানপূর্বক নিবেদন এই যে, আমি অত্র ${ctx.unionName}-এর একজন স্থায়ী বাসিন্দা। উপরোক্ত বিষয় ও তথ্যাদি বিবেচনা করিয়া প্রয়োজনীয় ব্যবস্থা গ্রহণের জন্য বিনীত অনুরোধ জানাইতেছি।`}
              </p>
            </div>

            {/* Footer */}
            <div className="mt-auto pt-6 flex items-end justify-between gap-4 avoid-break">
              <div className="p-1 bg-white border border-neutral-200">
                <QRCodeSVG value={ctx.qrPayload} size={82} level="M" bgColor="#ffffff" fgColor="#111111" />
              </div>

              <div className="text-center min-w-[150px] text-[12.5px]">
                <div className="border-t border-neutral-700 pt-1 font-semibold">
                  আবেদনকারী / পক্ষের স্বাক্ষর
                </div>
              </div>

              <SignatoryBlock settings={settings} ctx={ctx} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export const CertificatePreview: React.FC<CertificatePreviewProps> = ({
  templateId,
  fields,
  settings,
  colorMode,
  onChange,
}) => {
  const meta = getTemplateMeta(templateId);
  const ctx = resolveContext(templateId, fields, settings, colorMode, Boolean(onChange));

  if (meta.style === 'classic-table') {
    return (
      <ClassicTableCertificate
        templateId={templateId}
        fields={fields}
        settings={settings}
        ctx={ctx}
        onChange={onChange}
      />
    );
  }

  if (meta.style === 'trade-licence') {
    return (
      <TradeLicenceCertificate
        fields={fields}
        settings={settings}
        ctx={ctx}
        onChange={onChange}
      />
    );
  }

  if (meta.style === 'official-application') {
    return (
      <OfficialApplicationDocument
        templateId={templateId}
        fields={fields}
        settings={settings}
        ctx={ctx}
        onChange={onChange}
      />
    );
  }

  return (
    <PurpleDottedCertificate
      templateId={templateId}
      fields={fields}
      settings={settings}
      ctx={ctx}
      onChange={onChange}
    />
  );
};
