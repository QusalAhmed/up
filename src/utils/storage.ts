import { DEFAULT_OFFICE_SETTINGS } from '../data/templates';
import type { OfficeSettings, SavedCertificateRecord } from '../types/certificate';

const SETTINGS_KEY = 'up_office_settings_v1';
const HISTORY_KEY = 'up_certificate_history_v1';

export function loadOfficeSettings(): OfficeSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_OFFICE_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<OfficeSettings>;
    const merged = { ...DEFAULT_OFFICE_SETTINGS, ...parsed };
    // Clear previous built-in signatory defaults so the stamp space stays blank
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
    return Array.isArray(parsed) ? (parsed as SavedCertificateRecord[]) : [];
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
  return {
    version: 1,
    exportedAt: parsed.exportedAt ?? new Date().toISOString(),
    settings: { ...DEFAULT_OFFICE_SETTINGS, ...(parsed.settings ?? {}) },
    history: parsed.history,
  };
}
