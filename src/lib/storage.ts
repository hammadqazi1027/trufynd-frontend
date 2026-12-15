/**
 * FILE: web/src/lib/storage.ts
 * WHAT: Safe localStorage get/set/remove wrappers that never throw.
 */
/**
 * localStorage can throw (quota, private mode, blocked storage). Every read and
 * write in the app goes through these helpers so a bad write never bubbles into
 * React and takes a page down.
 */

export function readString(key: string): string | null {
  try {
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

export function writeString(key: string, value: string): boolean {
  try {
    window.localStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

export function removeKey(key: string): void {
  try {
    window.localStorage.removeItem(key);
  } catch {
    // ignore
  }
}

export function readJson<T>(key: string, fallback: T): T {
  const raw = readString(key);
  if (!raw) return fallback;
  try {
    const parsed: unknown = JSON.parse(raw);
    return parsed === null ? fallback : (parsed as T);
  } catch {
    return fallback;
  }
}
