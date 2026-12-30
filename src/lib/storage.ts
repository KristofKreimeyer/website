/** Zugriff auf `localStorage`, der bei gesperrtem Speicher (Privatmodus, Richtlinien) still ins Leere läuft. */
export function readStorage(key: string): string | null {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

/** Gibt `false` zurück, wenn der Speicher gesperrt ist; die Wahl gilt dann nur für diesen Besuch. */
export function writeStorage(key: string, value: string): boolean {
  try {
    localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
