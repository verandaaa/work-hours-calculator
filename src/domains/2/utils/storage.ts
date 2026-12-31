import { MonthRecords } from "@/domains/2/types/type";

const PREFIX = "2_";
const STORAGE_KEY = `${PREFIX}result`;
export const PATCH_SEEN_KEY = `${PREFIX}patchSeenDate`;

const storageKey = (y: number, m: number) =>
  `${STORAGE_KEY}-${y}-${String(m + 1).padStart(2, "0")}`;

export function loadRecords(y: number, m: number): MonthRecords {
  try {
    const raw = localStorage.getItem(storageKey(y, m));
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
}

export function saveRecords(y: number, m: number, records: MonthRecords) {
  try {
    localStorage.setItem(storageKey(y, m), JSON.stringify(records));
  } catch {}
}

export function exportAllData() {
  const data: Record<string, unknown> = {};
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_KEY + "-")) {
      try {
        data[key] = JSON.parse(localStorage.getItem(key) ?? "{}");
      } catch {
        data[key] = {};
      }
    }
  }
  const json = JSON.stringify({ version: 1, data }, null, 2);
  const blob = new Blob([json], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  const today = new Date();
  const dateStr = `${today.getFullYear()}-${String(
    today.getMonth() + 1
  ).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  a.download = `work-hours-${dateStr}.json`;
  a.click();
  URL.revokeObjectURL(url);
}

/** 저장된 모든 달의 기록을 지우고 가져온 데이터로 교체 */
export function replaceAllData(data: Record<string, unknown>) {
  const keysToRemove: string[] = [];
  for (let i = 0; i < localStorage.length; i++) {
    const key = localStorage.key(i);
    if (key && key.startsWith(STORAGE_KEY + "-")) keysToRemove.push(key);
  }
  keysToRemove.forEach((k) => localStorage.removeItem(k));
  Object.entries(data).forEach(([k, v]) => {
    localStorage.setItem(k, JSON.stringify(v));
  });
}
