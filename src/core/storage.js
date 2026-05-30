/**
 * Safe localStorage wrapper.
 * - Never throws to the caller
 * - Validates JSON parse
 * - Provides fallback defaults
 */

function isStorageAvailable() {
  try {
    const key = "__dc_test__";
    localStorage.setItem(key, "1");
    localStorage.removeItem(key);
    return true;
  } catch {
    return false;
  }
}

const HAS_STORAGE = isStorageAvailable();

export function storageGet(key, fallback = null) {
  if (!HAS_STORAGE) return fallback;
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw);
  } catch (err) {
    console.warn(`[storage] Failed to read "${key}":`, err.message);
    return fallback;
  }
}

export function storageSet(key, value) {
  if (!HAS_STORAGE) return false;
  try {
    localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch (err) {
    // QuotaExceededError or similar
    console.warn(`[storage] Failed to write "${key}":`, err.message);
    return false;
  }
}

export function storageRemove(key) {
  if (!HAS_STORAGE) return;
  try {
    localStorage.removeItem(key);
  } catch (err) {
    console.warn(`[storage] Failed to remove "${key}":`, err.message);
  }
}

export function storageClear() {
  if (!HAS_STORAGE) return;
  try {
    localStorage.clear();
  } catch (err) {
    console.warn("[storage] Failed to clear:", err.message);
  }
}
