import {
  CERTIFICATE_TEMPLATES,
  createEmptyFields,
  DEFAULT_OFFICE_SETTINGS,
} from '../data/templates';
import type {
  OfficeSettings,
  SavedCertificateRecord,
  TemplateId,
} from '../types/certificate';

const SETTINGS_KEY = 'up_office_settings_v1';
const HISTORY_KEY = 'up_certificate_history_v1';

const VALID_TEMPLATE_IDS = new Set<string>(CERTIFICATE_TEMPLATES.map((t) => t.id));

function normalizeTemplateId(rawId: string): TemplateId {
  if (rawId === 'income') return 'protaon-year';
  if (VALID_TEMPLATE_IDS.has(rawId)) return rawId as TemplateId;
  return 'warish';
}

function normalizeRecord(
  raw: SavedCertificateRecord,
  settings: OfficeSettings
): SavedCertificateRecord {
  const templateId = normalizeTemplateId(raw.templateId);
  const empty = createEmptyFields(templateId, settings);
  const fields = {
    ...empty,
    ...(raw.fields ?? {}),
    applicantDetails: {
      ...empty.applicantDetails,
      ...(raw.fields?.applicantDetails ?? {}),
    },
    trade: {
      ...empty.trade,
      ...(raw.fields?.trade ?? {}),
      fees: {
        ...empty.trade.fees,
        ...(raw.fields?.trade?.fees ?? {}),
      },
    },
    rows: Array.isArray(raw.fields?.rows) ? raw.fields.rows : empty.rows,
  };
  return { ...raw, templateId, fields };
}

export function loadOfficeSettings(): OfficeSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_OFFICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<OfficeSettings>;
    const merged = { ...DEFAULT_OFFICE_SETTINGS, ...parsed };
    if (merged.signatoryName === 'মোঃ আব্দুর রহমান') {
      merged.signatoryName = '';
    }
    if (merged.signatorySubtitle === 'প্যানেল চেয়ারম্যান-১') {
      merged.signatorySubtitle = '';
    }
    return merged;
  } catch {
    return DEFAULT_OFFICE_SETTINGS;
  }
}

export function saveOfficeSettings(settings: OfficeSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore quota errors cleanly
  }
}

export function loadCertificateHistory(): SavedCertificateRecord[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const settings = loadOfficeSettings();
    return (parsed as SavedCertificateRecord[]).map((r) => normalizeRecord(r, settings));
  } catch {
    return [];
  }
}

export function saveCertificateHistory(records: SavedCertificateRecord[]): void {
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(records));
  } catch {
    // Ignore quota errors cleanly
  }
}

export interface BackupPayload {
  version: 1;
  exportedAt: string;
  settings: OfficeSettings;
  history: SavedCertificateRecord[];
}

export function createBackupJson(
  settings: OfficeSettings,
  history: SavedCertificateRecord[]
): string {
  const payload: BackupPayload = {
    version: 1,
    exportedAt: new Date().toISOString(),
    settings,
    history,
  };
  return JSON.stringify(payload, null, 2);
}

export function parseBackupJson(jsonText: string): BackupPayload {
  const parsed = JSON.parse(jsonText) as Partial<BackupPayload>;
  if (!parsed || typeof parsed !== 'object' || !Array.isArray(parsed.history)) {
    throw new Error('অবৈধ ব্যাকআপ ফাইল');
  }
  const settings = { ...DEFAULT_OFFICE_SETTINGS, ...(parsed.settings ?? {}) };
  return {
    version: 1,
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    settings,
    history: parsed.history.map((r) => normalizeRecord(r, settings)),
  };
}
