import React from 'react';
import { QRCodeSVG } from 'qrcode.react';
import govtSealUrl from '../../asset/Government_Seal_of_Bangladesh.svg';
import { getTemplateMeta } from '../data/templates';
import type {
  CertificateFields,
  OfficeSettings,
  PrintColorMode,
  TemplateId,
} from '../types/certificate';
import { toBengaliDigits } from '../utils/bengali';

interface CertificatePreviewProps {
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  colorMode: PrintColorMode;
}

interface ResolvedContext {
  unionName: string;
  postOffice: string;
  upazila: string;
  district: string;
  signatoryName: string;
  signatoryTitle: string;
  signatorySubtitle: string;
  qrPayload: string;
  verifyDisplayUrl: string;
  isMono: boolean;
}

function resolveContext(
  templateId: TemplateId,
  fields: CertificateFields,
  settings: OfficeSettings,
  colorMode: PrintColorMode
): ResolvedContext {
  const unionName = fields.unionNameOverride.trim() || settings.unionName;
  const postOffice = fields.postOfficeOverride.trim() || settings.postOffice;
  const upazila = fields.upazilaOverride.trim() || settings.upazila;
  const district = fields.districtOverride.trim() || settings.district;
  const signatoryName = fields.signatoryNameOverride.trim() || settings.signatoryName;
  const signatoryTitle = fields.signatoryTitleOverride.trim() || settings.signatoryTitle;
  const signatorySubtitle = fields.signatorySubtitleOverride.trim() || settings.signatorySubtitle;

  const meta = getTemplateMeta(templateId);
  const baseUrl = (settings.verifyBaseUrl || 'https://prottoyon.com/verify').replace(/\/+$/, '');
  const certNo = fields.certificateNo.trim() || '---';
  const verifyDisplayUrl = `${baseUrl}/${templateId}/${encodeURIComponent(certNo)}`;

  const qrPayload = [
    `সনদ: ${meta.title}`,
    `${meta.numberLabel}: ${certNo}`,
    `নাম: ${fields.applicantName || '---'}`,
    `তারিখ: ${fields.issueDate || '---'}`,
    `ইউনিয়ন: ${unionName}, ${upazila}, ${district}`,
    `যাচাই: ${verifyDisplayUrl}`,
  ].join('\n');

  return {
    unionName,
    postOffice,
    upazila,
    district,
    signatoryName,
    signatoryTitle,
    signatorySubtitle,
    qrPayload,
    verifyDisplayUrl,
    isMono: colorMode === 'bw',
  };
}

const DottedRow: React.FC<{
  label: string;
  value?: string;
  secondaryLabel?: string;
  secondaryValue?: string;
}> = ({ label, value, secondaryLabel, secondaryValue }) => (
  <div className="flex items-baseline gap-2 text-[14.5px] leading-[1.9]">
    <div className="w-[155px] shrink-0 font-semibold text-neutral-900">{label}</div>
    <div className="shrink-0 font-semibold">:</div>
    {secondaryLabel ? (
      <div className="flex-1 flex items-baseline gap-4 min-w-0">
        <div className="flex-1 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
          {value || '\u00A0'}
        </div>
        <div className="shrink-0 font-semibold text-neutral-900">{secondaryLabel}</div>
        <div className="shrink-0 font-semibold">:</div>
        <div className="w-[115px] shrink-0 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
          {secondaryValue || '\u00A0'}
        </div>
      </div>
    ) : (
      <div className="flex-1 dotted-underline pb-0.5 font-semibold text-neutral-900 min-h-[24px] px-1">
        {value || '\u00A0'}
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
    <div className="h-[54px] flex items-end justify-center mb-1 relative">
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
      {compact ? (
        <>
          <div className="font-bold">{ctx.signatoryTitle}</div>
          <div className="font-semibold">{ctx.unionName}</div>
          <div>
            {ctx.upazila}, {ctx.district}, {settings.country}
          </div>
          {/* Reserved space for official physical stamp */}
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
          {/* Reserved space for official physical stamp */}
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

const ClassicTableCertificate: React.FC<{
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
}> = ({ templateId, fields, settings, ctx }) => {
  const meta = getTemplateMeta(templateId);
  const denseRows = fields.rows.length > 7;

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
                {ctx.unionName}
              </h1>
              <div className="text-[14px] font-semibold text-neutral-800">
                {ctx.upazila}, {ctx.district}
              </div>
              <div className="text-[16px] font-bold text-neutral-900 mt-1 border-b border-neutral-800 pb-0.5 px-3">
                {meta.title}
              </div>
            </div>

            {/* Meta Row */}
            <div className="flex items-center justify-between text-[13.5px] font-bold text-neutral-900 mb-4">
              <div>
                {meta.numberLabel}ঃ- {fields.certificateNo || '---'}
              </div>
              <div>
                {meta.dateLabel}ঃ- {fields.issueDate || '---'}
              </div>
            </div>

            {/* Intro Paragraph */}
            <p className="text-[13.8px] leading-[1.8] text-justify text-neutral-900 mb-4">
              এই মর্মে সনদ প্রদান করা যাইতেছে যে,{' '}
              <span className="font-bold">{fields.applicantName || '....................'}</span>,{' '}
              {fields.relationPrefix}{' '}
              <span className="font-bold">
                {fields.fatherOrHusbandName || '....................'}
              </span>
              , মাতাঃ <span className="font-bold">{fields.motherName || '----'}</span> অত্র এলাকার
              একজন স্থায়ী বাসিন্দা। তাহার স্থায়ী ঠিকানাঃ- গ্রাম/বাড়ীঃ{' '}
              <span className="font-semibold">{fields.village || '..........'}</span>, ওয়ার্ড
              নম্বরঃ <span className="font-semibold">{fields.wardNo || '..'}</span>, ইউনিয়নঃ{' '}
              <span className="font-semibold">{ctx.postOffice}</span>, থানা/উপজেলাঃ{' '}
              <span className="font-semibold">{ctx.upazila}</span>, জেলাঃ{' '}
              <span className="font-semibold">{ctx.district}</span>।{' '}
              {templateId === 'warish'
                ? 'প্রদানকৃত নথি ও সাক্ষীর সাক্ষ্য অনুযায়ী, তাহার নিম্ন বর্ণিত উত্তরাধিকারগণ উল্লেখ রহিয়াছে।'
                : 'আমার জানামতে, তাহার পরিবারের নিম্ন বর্ণিত সদস্যগণ উল্লেখ রহিয়াছে।'}
            </p>

            {/* Heir / Family Member Table */}
            <table className="w-full border-collapse border border-neutral-900 mb-4 text-neutral-900">
              <thead>
                <tr className="bg-neutral-50 text-[13px] font-bold">
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[70px]">
                    ক্রমিক নং
                  </th>
                  <th className="border border-neutral-900 px-3 py-1.5 text-center">নাম</th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[105px]">
                    জন্ম তারিখ
                  </th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[70px]">
                    বয়স
                  </th>
                  <th className="border border-neutral-900 px-2 py-1.5 text-center w-[115px]">
                    সম্পর্ক
                  </th>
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
                      {toBengaliDigits(index + 1)}
                    </td>
                    <td
                      className={`border border-neutral-900 px-3 text-center font-semibold ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      {row.name || '\u00A0'}
                    </td>
                    <td
                      className={`border border-neutral-900 px-2 text-center ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      {row.dob || '\u00A0'}
                    </td>
                    <td
                      className={`border border-neutral-900 px-2 text-center ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      {row.age || '\u00A0'}
                    </td>
                    <td
                      className={`border border-neutral-900 px-2 text-center font-medium ${
                        denseRows ? 'py-1' : 'py-1.5'
                      }`}
                    >
                      {row.relation || '\u00A0'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {/* Legal / Attestation Notes */}
            {templateId === 'warish' ? (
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

            {fields.customNote.trim() && (
              <p className="text-[13px] leading-[1.7] text-neutral-800 mt-2">
                <span className="font-semibold">বিশেষ দ্রষ্টব্যঃ</span> {fields.customNote}
              </p>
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

function buildPurpleBodyParagraph(
  templateId: TemplateId,
  fields: CertificateFields,
  ctx: ResolvedContext
): { mainText: string; closingWish: string } {
  switch (templateId) {
    case 'same-person':
      return {
        mainText: `আমি তাকে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে তিনি অত্র এলাকায় একই ব্যক্তি উল্লেখিত একাধিক নামে পরিচিত। ইহা সত্য।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
    case 'citizenship':
      return {
        mainText: `আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের একজন প্রকৃত নাগরিক। আমার জানামতে সে রাষ্ট্র বা সমাজ বিরোধী কোনো কাজের সহিত জড়িত নহে। ইহা সত্য।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
    case 'character':
      return {
        mainText: `আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে তাহার স্বভাব-চরিত্র ভালো এবং সে রাষ্ট্র বা সমাজ বিরোধী কোনো কাজের সহিত জড়িত নহে।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
    case 'death':
      return {
        mainText: `আমি তাকে চিনি ও জানি। তিনি ${ctx.unionName} এর স্থায়ী বাসিন্দা ছিলেন। আমার জানামতে তিনি বিগত ${
          fields.deathDate.trim() || '..........'
        } ইং তারিখে${
          fields.deathCause.trim() ? ` (${fields.deathCause.trim()})` : ''
        } মৃত্যুবরণ করিয়াছেন। ইহা সত্য।`,
        closingWish: 'আমি তাহার বিদেহী আত্মার মাগফিরাত কামনা করি।',
      };
    case 'unmarried':
      return {
        mainText: `আমি তাকে ব্যক্তিগতভাবে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে অদ্যাবধি সে অবিবাহিত এবং তাহার স্বভাব-চরিত্র ভালো। ইহা সত্য।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
    case 'income':
      return {
        mainText: `আমি তাকে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক। আমার জানামতে তিনি পেশায় একজন ${
          fields.occupation.trim() || '..........'
        } এবং তাহার মাসিক আনুমানিক আয় ${
          fields.monthlyIncome.trim() || '..........'
        } টাকা ও বার্ষিক আনুমানিক আয় ${
          fields.annualIncome.trim() || '..........'
        } টাকা মাত্র। ইহা সত্য।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
    default:
      return {
        mainText: `আমি তাকে চিনি ও জানি। সে ${ctx.unionName} এর স্থায়ী বাসিন্দা ও জন্ম সূত্রে বাংলাদেশের নাগরিক।`,
        closingWish: 'আমি তার সর্বাঙ্গিন মঙ্গল ও উন্নতি কামনা করি।',
      };
  }
}

const PurpleDottedCertificate: React.FC<{
  templateId: TemplateId;
  fields: CertificateFields;
  settings: OfficeSettings;
  ctx: ResolvedContext;
}> = ({ templateId, fields, settings, ctx }) => {
  const meta = getTemplateMeta(templateId);
  const borderColor = ctx.isMono ? '#111111' : '#581c87';
  const accentTextColor = ctx.isMono ? '#111111' : '#581c87';
  const { mainText, closingWish } = buildPurpleBodyParagraph(templateId, fields, ctx);

  return (
    <div className="certificate-paper p-[12mm] flex flex-col">
      {/* Purple Double Border Frame */}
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
            {/* Header with Top-Right Govt Emblem */}
            <div className="relative flex items-center justify-center mb-5 min-h-[76px]">
              <div className="text-center px-16">
                <div className="text-[14.5px] font-medium text-neutral-800">
                  {settings.govtHeader}
                </div>
                <h1
                  className="text-[24px] font-bold leading-snug mt-0.5"
                  style={{ color: accentTextColor }}
                >
                  {ctx.unionName}
                </h1>
                <div className="text-[14.5px] font-medium text-neutral-800 mt-0.5">
                  উপজেলা : {ctx.upazila}, জেলা : {ctx.district}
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

            {/* Search Code & Date */}
            <div className="flex items-center justify-between text-[13.5px] font-medium text-neutral-900 mb-5">
              <div>
                {meta.numberLabel} -{' '}
                <span className="font-bold">{fields.certificateNo || '---'}</span>
              </div>
              <div>
                {meta.dateLabel}ঃ{' '}
                <span className="font-bold">{fields.issueDate || '---'}</span>
              </div>
            </div>

            {/* Boxed Title */}
            <div className="flex justify-center mb-7">
              <div className="border border-neutral-800 rounded-[8px] px-12 py-1.5 text-[18px] font-bold text-neutral-900 bg-white/80">
                {meta.id === 'same-person' ? 'প্রত্যয়ন পত্র' : meta.title}
              </div>
            </div>

            {/* Opening Declaration */}
            <div className="text-[15px] font-bold text-neutral-900 mb-5">
              আমি এই মর্মে প্রত্যয়ন করছি যে ,
            </div>

            {/* Dotted Rows */}
            <div className="space-y-3 mb-7">
              <DottedRow label="নাম" value={fields.applicantName} />
              <DottedRow
                label={
                  fields.relationPrefix === 'পিতাঃ'
                    ? 'পিতার নাম'
                    : fields.relationPrefix === 'স্বামীঃ'
                    ? 'স্বামীর নাম'
                    : 'পিতা/স্বামীর নাম'
                }
                value={fields.fatherOrHusbandName}
              />
              <DottedRow label="মাতার নাম" value={fields.motherName} />

              {(templateId === 'citizenship' || templateId === 'unmarried') &&
                fields.dob.trim() && <DottedRow label="জন্ম তারিখ" value={fields.dob} />}

              {templateId === 'death' && (
                <>
                  <DottedRow label="মৃত্যুর তারিখ" value={fields.deathDate} />
                  {fields.deathCause.trim() && (
                    <DottedRow label="মৃত্যুর কারণ" value={fields.deathCause} />
                  )}
                </>
              )}

              {templateId === 'income' && (
                <>
                  <DottedRow label="পেশা" value={fields.occupation} />
                  <DottedRow
                    label="মাসিক আয়"
                    value={fields.monthlyIncome ? `${fields.monthlyIncome} টাকা` : ''}
                    secondaryLabel="বার্ষিক আয়"
                    secondaryValue={fields.annualIncome ? `${fields.annualIncome} টাকা` : ''}
                  />
                </>
              )}

              {fields.nidOrBirthNo.trim() && (
                <DottedRow label="এনআইডি / জন্ম সনদ নং" value={fields.nidOrBirthNo} />
              )}

              <DottedRow
                label="গ্রাম"
                value={fields.village}
                secondaryLabel="ওয়ার্ড নং"
                secondaryValue={fields.wardNo}
              />
              <DottedRow label="ডাকঘর" value={ctx.postOffice} />
              <DottedRow label="উপজেলা" value={ctx.upazila} />
              <DottedRow label="জেলা" value={ctx.district} />
            </div>

            {/* Body Attestation Statement */}
            <div className="text-[14.5px] font-bold leading-[1.9] text-center text-neutral-900 space-y-4 px-2">
              <p>{mainText}</p>
              {fields.customNote.trim() && (
                <p className="font-semibold text-[13.5px] text-neutral-800">{fields.customNote}</p>
              )}
              <p>{closingWish}</p>
            </div>

            {/* Bottom QR + Signatory */}
            <div className="mt-auto pt-10 avoid-break">
              <div className="flex items-end justify-between gap-4 px-4">
                <div className="p-1 bg-white">
                  <QRCodeSVG
                    value={ctx.qrPayload}
                    size={90}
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

              <div className="mt-5 pt-1 text-[11px] text-neutral-600 text-center">
                {ctx.unionName} &bull; যাচাই লিংক: {ctx.verifyDisplayUrl}
              </div>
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
}) => {
  const meta = getTemplateMeta(templateId);
  const ctx = resolveContext(templateId, fields, settings, colorMode);

  if (meta.style === 'classic-table') {
    return (
      <ClassicTableCertificate
        templateId={templateId}
        fields={fields}
        settings={settings}
        ctx={ctx}
      />
    );
  }

  return (
    <PurpleDottedCertificate
      templateId={templateId}
      fields={fields}
      settings={settings}
      ctx={ctx}
    />
  );
};
