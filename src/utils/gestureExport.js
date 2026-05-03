// src/utils/gestureExport.js
// ─────────────────────────────────────────────────────────────
// Export and import custom gestures as JSON.
// Useful for backup, sharing, and device migration.
//
// Export: AsyncStorage → JSON string → Share sheet
// Import: JSON string → validate → merge into library
// ─────────────────────────────────────────────────────────────
import { Share, Platform } from 'react-native';
import { validateGestureBatch, sanitizeGesture } from './gestureValidator';

const EXPORT_VERSION = '1.0';

// ── Export ───────────────────────────────────────────────────

/**
 * Serialize custom gestures to a JSON string for export.
 * @param {Gesture[]} customGestures - only custom type
 * @returns {string} JSON string
 */
export function serializeGestures(customGestures) {
  const payload = {
    version:    EXPORT_VERSION,
    exported_at: new Date().toISOString(),
    count:      customGestures.length,
    gestures:   customGestures.map(g => ({
      gesture_id:    g.gesture_id,
      label:         g.label,
      hindi_label:   g.hindi_label,
      emoji:         g.emoji,
      type:          'custom',
      landmark_data: g.landmark_data,
      usage_count:   g.usage_count ?? 0,
      created_at:    g.created_at ?? Date.now(),
    })),
  };
  return JSON.stringify(payload, null, 2);
}

/**
 * Share gestures via the native share sheet.
 * @param {Gesture[]} customGestures
 * @returns {Promise<{success:boolean, error?:string}>}
 */
export async function shareGestures(customGestures) {
  if (customGestures.length === 0) {
    return { success: false, error: 'No custom gestures to export.' };
  }

  const json = serializeGestures(customGestures);
  const title = `GestureSpeak — ${customGestures.length} custom gesture${customGestures.length > 1 ? 's' : ''}`;

  try {
    await Share.share(
      { message: json, title },
      { dialogTitle: title }
    );
    return { success: true };
  } catch (e) {
    return { success: false, error: e.message };
  }
}

// ── Import ───────────────────────────────────────────────────

/**
 * Parse and validate an imported JSON string.
 * @param {string} jsonString
 * @returns {{ gestures: Gesture[], errors: string[], version: string }}
 */
export function parseImportedGestures(jsonString) {
  let parsed;
  try {
    parsed = JSON.parse(jsonString);
  } catch (e) {
    return { gestures: [], errors: ['Invalid JSON: ' + e.message], version: null };
  }

  // Support both bare array and wrapped payload formats
  const rawGestures = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.gestures)
    ? parsed.gestures
    : null;

  if (!rawGestures) {
    return {
      gestures: [],
      errors: ['Expected an array of gestures or an export payload object.'],
      version: parsed?.version ?? null,
    };
  }

  // Force all imported gestures to type 'custom' (never allow importing 'default')
  const normalized = rawGestures.map(g => ({ ...g, type: 'custom' }));

  const { valid, invalid } = validateGestureBatch(normalized);

  const sanitized = valid.map(sanitizeGesture);
  const errors    = invalid.map(({ gesture, errors: errs }) =>
    `"${gesture?.label ?? '?'}": ${errs.join('; ')}`
  );

  return {
    gestures: sanitized,
    errors,
    version: parsed?.version ?? 'unknown',
    total:   rawGestures.length,
    validCount: sanitized.length,
    invalidCount: invalid.length,
  };
}

/**
 * Merge imported gestures with existing custom gestures.
 * Skips duplicates by gesture_id, optionally by label.
 *
 * @param {Gesture[]} imported
 * @param {Gesture[]} existing
 * @param {{ skipDuplicateIds?: boolean, skipDuplicateLabels?: boolean }} opts
 * @returns {{ merged: Gesture[], skipped: number }}
 */
export function mergeImportedGestures(imported, existing, opts = {}) {
  const { skipDuplicateIds = true, skipDuplicateLabels = false } = opts;

  const existingIds    = new Set(existing.map(g => g.gesture_id));
  const existingLabels = new Set(
    existing.map(g => g.label.trim().toLowerCase())
  );

  const toAdd  = [];
  let skipped  = 0;

  for (const gesture of imported) {
    if (skipDuplicateIds && existingIds.has(gesture.gesture_id)) {
      skipped++;
      continue;
    }
    if (skipDuplicateLabels &&
        existingLabels.has(gesture.label.trim().toLowerCase())) {
      skipped++;
      continue;
    }
    toAdd.push(gesture);
    existingIds.add(gesture.gesture_id);
    existingLabels.add(gesture.label.trim().toLowerCase());
  }

  return { merged: [...existing, ...toAdd], skipped };
}
