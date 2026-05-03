// src/utils/storage.js
// ─────────────────────────────────────────────────────────────
// Typed AsyncStorage wrapper — safe get/set/remove/clear
// All methods return { data, error } — never throw.
// ─────────────────────────────────────────────────────────────
import AsyncStorage from '@react-native-async-storage/async-storage';

// ── Key registry ─────────────────────────────────────────────
export const STORAGE_KEYS = {
  CUSTOM_GESTURES:   '@gs:custom_gestures',
  USER_PREFS:        '@gs:user_prefs',
  USAGE_COUNTS:      '@gs:usage_counts',
  ONBOARDING_DONE:   '@gs:onboarding_done',
  LAST_USED_GESTURE: '@gs:last_used',
  SESSION_COUNT:     '@gs:session_count',
};

// ── Core helpers ─────────────────────────────────────────────

/**
 * Get a JSON-parsed value from storage.
 * Returns { data: T | null, error: string | null }
 */
export async function getItem(key) {
  try {
    const raw = await AsyncStorage.getItem(key);
    if (raw === null) return { data: null, error: null };
    return { data: JSON.parse(raw), error: null };
  } catch (e) {
    console.warn(`[Storage] getItem(${key}) failed:`, e.message);
    return { data: null, error: e.message };
  }
}

/**
 * JSON-stringify and store a value.
 * Returns { success: boolean, error: string | null }
 */
export async function setItem(key, value) {
  try {
    await AsyncStorage.setItem(key, JSON.stringify(value));
    return { success: true, error: null };
  } catch (e) {
    console.warn(`[Storage] setItem(${key}) failed:`, e.message);
    return { success: false, error: e.message };
  }
}

/**
 * Remove a key from storage.
 */
export async function removeItem(key) {
  try {
    await AsyncStorage.removeItem(key);
    return { success: true, error: null };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Load multiple keys at once.
 * Returns { data: Record<key, value>, error }
 */
export async function multiGet(keys) {
  try {
    const pairs = await AsyncStorage.multiGet(keys);
    const data  = {};
    for (const [key, raw] of pairs) {
      data[key] = raw ? JSON.parse(raw) : null;
    }
    return { data, error: null };
  } catch (e) {
    console.warn('[Storage] multiGet failed:', e.message);
    return { data: {}, error: e.message };
  }
}

/**
 * Atomic multi-set.
 */
export async function multiSet(pairs) {
  try {
    const serialized = pairs.map(([key, val]) => [key, JSON.stringify(val)]);
    await AsyncStorage.multiSet(serialized);
    return { success: true, error: null };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Clear ALL app storage (use carefully — wipes everything).
 */
export async function clearAll() {
  try {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
    return { success: true, error: null };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

/**
 * Increment a numeric counter stored at key.
 */
export async function incrementCounter(key, amount = 1) {
  const { data } = await getItem(key);
  const current  = typeof data === 'number' ? data : 0;
  return setItem(key, current + amount);
}
