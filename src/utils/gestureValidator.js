// src/utils/gestureValidator.js
// ─────────────────────────────────────────────────────────────
// Validates gesture objects before they enter the library.
// Used by AddGestureScreen and the import flow.
// ─────────────────────────────────────────────────────────────

const NUM_LANDMARKS = 21;
const VECTOR_SIZE   = NUM_LANDMARKS * 3; // 63 floats

/**
 * Validate a complete gesture object.
 * Returns { valid: boolean, errors: string[] }
 */
export function validateGesture(gesture) {
  const errors = [];

  if (!gesture || typeof gesture !== 'object') {
    return { valid: false, errors: ['Gesture must be an object'] };
  }

  // ── Required fields ────────────────────────────────────────
  if (!gesture.gesture_id || typeof gesture.gesture_id !== 'string') {
    errors.push('gesture_id must be a non-empty string');
  }

  if (!gesture.label || typeof gesture.label !== 'string' || !gesture.label.trim()) {
    errors.push('label must be a non-empty string');
  } else if (gesture.label.trim().length > 60) {
    errors.push('label must be 60 characters or fewer');
  }

  if (!['default', 'custom'].includes(gesture.type)) {
    errors.push("type must be 'default' or 'custom'");
  }

  // ── Landmark data ──────────────────────────────────────────
  const lm = gesture.landmark_data;
  if (!Array.isArray(lm)) {
    errors.push('landmark_data must be an array');
  } else if (lm.length !== VECTOR_SIZE) {
    errors.push(`landmark_data must have exactly ${VECTOR_SIZE} elements (got ${lm.length})`);
  } else {
    const nonNumeric = lm.filter(v => typeof v !== 'number' || isNaN(v));
    if (nonNumeric.length > 0) {
      errors.push(`landmark_data contains ${nonNumeric.length} non-numeric values`);
    }

    // Check for all-zero vector (unrecorded/empty pose)
    const nonZero = lm.filter(v => v !== 0);
    if (nonZero.length < 10) {
      errors.push('landmark_data appears to be empty (too many zeros)');
    }

    // Check values are in a reasonable normalized range
    const outOfRange = lm.filter(v => Math.abs(v) > 10);
    if (outOfRange.length > 0) {
      errors.push(`landmark_data contains ${outOfRange.length} values out of expected range (±10)`);
    }
  }

  // ── Optional field types ───────────────────────────────────
  if (gesture.hindi_label !== undefined &&
      gesture.hindi_label !== null &&
      typeof gesture.hindi_label !== 'string') {
    errors.push('hindi_label must be a string or null');
  }

  if (gesture.emoji !== undefined &&
      typeof gesture.emoji !== 'string') {
    errors.push('emoji must be a string');
  }

  if (gesture.usage_count !== undefined &&
      (typeof gesture.usage_count !== 'number' || gesture.usage_count < 0)) {
    errors.push('usage_count must be a non-negative number');
  }

  return { valid: errors.length === 0, errors };
}

/**
 * Validate a batch of gestures (e.g. imported JSON).
 * Returns { valid: Gesture[], invalid: { gesture, errors }[] }
 */
export function validateGestureBatch(gestures) {
  if (!Array.isArray(gestures)) {
    return { valid: [], invalid: [{ gesture: gestures, errors: ['Input must be an array'] }] };
  }

  const valid   = [];
  const invalid = [];

  for (const gesture of gestures) {
    const result = validateGesture(gesture);
    if (result.valid) {
      valid.push(gesture);
    } else {
      invalid.push({ gesture, errors: result.errors });
    }
  }

  return { valid, invalid };
}

/**
 * Sanitize a gesture object — fill in defaults, trim strings.
 * Call before saving to storage.
 */
export function sanitizeGesture(gesture) {
  return {
    ...gesture,
    label:       gesture.label?.trim() ?? '',
    hindi_label: gesture.hindi_label?.trim() || undefined,
    emoji:       gesture.emoji ?? '🖐️',
    usage_count: typeof gesture.usage_count === 'number' ? gesture.usage_count : 0,
    created_at:  gesture.created_at ?? Date.now(),
  };
}

/**
 * Check whether a label is already used in the library.
 * Case-insensitive.
 */
export function isLabelDuplicate(label, existingGestures) {
  const normalized = label.trim().toLowerCase();
  return existingGestures.some(
    g => g.label.trim().toLowerCase() === normalized
  );
}
