// Backup / restore all app data stored in localStorage under the cmo-* namespace.

const KEYS = [
  "cmo-events",
  "cmo-daily",
  "cmo-roadmap",
  "cmo-kpis",
  "cmo-portfolio",
  "cmo-reminders",
  "cmo-achievements",
];

export interface Backup {
  version: 1;
  exportedAt: string;
  app: "cmo-ascent";
  data: Record<string, unknown>;
}

export function exportBackup(): Backup {
  const data: Record<string, unknown> = {};
  // Include every cmo-* key we find, plus known ones.
  const allKeys = new Set<string>(KEYS);
  for (let i = 0; i < localStorage.length; i++) {
    const k = localStorage.key(i);
    if (k && k.startsWith("cmo-")) allKeys.add(k);
  }
  allKeys.forEach((k) => {
    const raw = localStorage.getItem(k);
    if (raw !== null) {
      try {
        data[k] = JSON.parse(raw);
      } catch {
        data[k] = raw;
      }
    }
  });
  return {
    version: 1,
    exportedAt: new Date().toISOString(),
    app: "cmo-ascent",
    data,
  };
}

export function downloadBackup() {
  const backup = exportBackup();
  const blob = new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `cmo-ascent-backup-${new Date().toISOString().split("T")[0]}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export async function importBackupFromFile(file: File): Promise<number> {
  const text = await file.text();
  const parsed = JSON.parse(text) as Backup;
  if (!parsed || parsed.app !== "cmo-ascent" || !parsed.data) {
    throw new Error("Invalid backup file");
  }
  let count = 0;
  Object.entries(parsed.data).forEach(([k, v]) => {
    if (!k.startsWith("cmo-")) return;
    localStorage.setItem(k, typeof v === "string" ? v : JSON.stringify(v));
    count++;
  });
  return count;
}
