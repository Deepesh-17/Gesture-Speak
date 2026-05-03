// src/data/defaultGestures.js
// ─────────────────────────────────────────────────────────────
// Predefined gesture library — landmark-based (21 keypoints).
// Each landmark = normalized [x, y, z] relative to wrist.
// These are hand-crafted reference poses for the matching engine.
//
// Landmark indices (MediaPipe Hands):
//  0=WRIST, 1-4=THUMB, 5-8=INDEX, 9-12=MIDDLE,
//  13-16=RING, 17-20=PINKY
// ─────────────────────────────────────────────────────────────

// Helper: build a flat 63-element vector from 21 [x,y,z] points
const lm = (pts) => pts.flat();

export const DEFAULT_GESTURES = [

  // ── YES / THUMBS UP ──────────────────────────────────────
  {
    gesture_id:    'default_yes',
    label:         'Yes',
    emoji:         '👍',
    type:          'default',
    hindi_label:   'हाँ',
    description:   'Thumbs up — positive confirmation',
    landmark_data: lm([
      // Wrist
      [0.50, 0.90, 0.00],
      // Thumb extended upward
      [0.52, 0.78, 0.02], [0.54, 0.64, 0.03], [0.56, 0.52, 0.04], [0.57, 0.42, 0.05],
      // Index curled
      [0.55, 0.68, 0.01], [0.56, 0.60, 0.00], [0.55, 0.65, 0.01], [0.54, 0.70, 0.01],
      // Middle curled
      [0.50, 0.66, 0.01], [0.50, 0.58, 0.00], [0.50, 0.63, 0.01], [0.50, 0.68, 0.01],
      // Ring curled
      [0.45, 0.68, 0.01], [0.44, 0.61, 0.00], [0.44, 0.66, 0.01], [0.44, 0.71, 0.01],
      // Pinky curled
      [0.40, 0.72, 0.01], [0.39, 0.66, 0.00], [0.39, 0.70, 0.01], [0.39, 0.74, 0.01],
    ]),
    usage_count: 0,
  },

  // ── NO / THUMBS DOWN ────────────────────────────────────
  {
    gesture_id:    'default_no',
    label:         'No',
    emoji:         '👎',
    type:          'default',
    hindi_label:   'नहीं',
    description:   'Thumbs down — negative',
    landmark_data: lm([
      [0.50, 0.10, 0.00],
      // Thumb extended downward
      [0.52, 0.22, 0.02], [0.54, 0.36, 0.03], [0.56, 0.48, 0.04], [0.57, 0.58, 0.05],
      // Fingers curled
      [0.55, 0.32, 0.01], [0.56, 0.40, 0.00], [0.55, 0.35, 0.01], [0.54, 0.30, 0.01],
      [0.50, 0.34, 0.01], [0.50, 0.42, 0.00], [0.50, 0.37, 0.01], [0.50, 0.32, 0.01],
      [0.45, 0.32, 0.01], [0.44, 0.39, 0.00], [0.44, 0.34, 0.01], [0.44, 0.29, 0.01],
      [0.40, 0.28, 0.01], [0.39, 0.34, 0.00], [0.39, 0.30, 0.01], [0.39, 0.26, 0.01],
    ]),
    usage_count: 0,
  },

  // ── STOP / OPEN PALM ────────────────────────────────────
  {
    gesture_id:    'default_stop',
    label:         'Stop',
    emoji:         '✋',
    type:          'default',
    hindi_label:   'रुको',
    description:   'Open palm facing forward — stop',
    landmark_data: lm([
      [0.50, 0.85, 0.00],
      // All fingers extended, spread apart
      [0.48, 0.72, 0.02], [0.44, 0.60, 0.03], [0.42, 0.50, 0.03], [0.41, 0.40, 0.03],
      [0.52, 0.62, 0.00], [0.53, 0.48, 0.00], [0.54, 0.37, 0.00], [0.54, 0.28, 0.00],
      [0.50, 0.60, 0.00], [0.50, 0.46, 0.00], [0.50, 0.35, 0.00], [0.50, 0.25, 0.00],
      [0.46, 0.62, 0.00], [0.45, 0.48, 0.00], [0.45, 0.37, 0.00], [0.45, 0.28, 0.00],
      [0.41, 0.65, 0.00], [0.40, 0.52, 0.00], [0.40, 0.42, 0.00], [0.40, 0.34, 0.00],
    ]),
    usage_count: 0,
  },

  // ── HELP / FIST ─────────────────────────────────────────
  {
    gesture_id:    'default_help',
    label:         'Help',
    emoji:         '✊',
    type:          'default',
    hindi_label:   'मदद',
    description:   'Closed fist — help / SOS',
    landmark_data: lm([
      [0.50, 0.80, 0.00],
      // Thumb tucked
      [0.52, 0.72, 0.02], [0.54, 0.68, 0.03], [0.55, 0.72, 0.04], [0.55, 0.76, 0.04],
      // All fingers curled tight
      [0.55, 0.68, 0.01], [0.58, 0.72, 0.01], [0.56, 0.77, 0.01], [0.54, 0.80, 0.01],
      [0.50, 0.67, 0.01], [0.52, 0.72, 0.01], [0.51, 0.77, 0.01], [0.50, 0.80, 0.01],
      [0.45, 0.67, 0.01], [0.44, 0.72, 0.01], [0.44, 0.77, 0.01], [0.44, 0.80, 0.01],
      [0.40, 0.70, 0.01], [0.39, 0.74, 0.01], [0.39, 0.78, 0.01], [0.39, 0.81, 0.01],
    ]),
    usage_count: 0,
  },

  // ── THANK YOU / NAMASTE ─────────────────────────────────
  {
    gesture_id:    'default_thankyou',
    label:         'Thank You',
    emoji:         '🙏',
    type:          'default',
    hindi_label:   'धन्यवाद',
    description:   'Hand to chin — thank you / gratitude',
    landmark_data: lm([
      [0.50, 0.75, 0.00],
      // Fingers loosely extended, hand near chin position
      [0.49, 0.64, 0.02], [0.48, 0.54, 0.03], [0.47, 0.46, 0.03], [0.46, 0.40, 0.03],
      [0.52, 0.60, 0.00], [0.52, 0.50, 0.00], [0.52, 0.42, 0.00], [0.52, 0.35, 0.00],
      [0.50, 0.60, 0.00], [0.50, 0.50, 0.00], [0.50, 0.42, 0.00], [0.50, 0.35, 0.00],
      [0.47, 0.62, 0.00], [0.46, 0.52, 0.00], [0.46, 0.44, 0.00], [0.46, 0.37, 0.00],
      [0.44, 0.65, 0.00], [0.43, 0.57, 0.00], [0.43, 0.50, 0.00], [0.43, 0.44, 0.00],
    ]),
    usage_count: 0,
  },

  // ── OK / RING ───────────────────────────────────────────
  {
    gesture_id:    'default_ok',
    label:         'OK',
    emoji:         '👌',
    type:          'default',
    hindi_label:   'ठीक है',
    description:   'Thumb and index form a circle — OK',
    landmark_data: lm([
      [0.50, 0.82, 0.00],
      // Thumb tip meets index tip
      [0.52, 0.70, 0.02], [0.54, 0.60, 0.03], [0.58, 0.54, 0.04], [0.62, 0.52, 0.04],
      [0.58, 0.64, 0.00], [0.62, 0.55, 0.00], [0.61, 0.53, 0.00], [0.60, 0.52, 0.00],
      // Other fingers extended
      [0.50, 0.62, 0.00], [0.50, 0.48, 0.00], [0.50, 0.37, 0.00], [0.50, 0.28, 0.00],
      [0.46, 0.64, 0.00], [0.45, 0.50, 0.00], [0.45, 0.39, 0.00], [0.45, 0.30, 0.00],
      [0.41, 0.68, 0.00], [0.40, 0.55, 0.00], [0.40, 0.46, 0.00], [0.40, 0.38, 0.00],
    ]),
    usage_count: 0,
  },

  // ── HELLO / WAVE ────────────────────────────────────────
  {
    gesture_id:    'default_hello',
    label:         'Hello',
    emoji:         '👋',
    type:          'default',
    hindi_label:   'नमस्ते',
    description:   'Open hand wave — hello / greeting',
    landmark_data: lm([
      [0.50, 0.86, 0.00],
      // Thumb
      [0.46, 0.74, 0.02], [0.42, 0.64, 0.03], [0.39, 0.56, 0.03], [0.37, 0.49, 0.03],
      // All fingers extended upward with slight spread
      [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.28, 0.00],
      [0.50, 0.62, 0.00], [0.50, 0.47, 0.00], [0.50, 0.36, 0.00], [0.50, 0.26, 0.00],
      [0.46, 0.63, 0.00], [0.45, 0.49, 0.00], [0.45, 0.38, 0.00], [0.45, 0.28, 0.00],
      [0.41, 0.66, 0.00], [0.40, 0.53, 0.00], [0.40, 0.43, 0.00], [0.40, 0.35, 0.00],
    ]),
    usage_count: 0,
  },

  // ── I LOVE YOU ──────────────────────────────────────────
  {
    gesture_id:    'default_iloveyou',
    label:         'I Love You',
    emoji:         '🤟',
    type:          'default',
    hindi_label:   'मैं तुमसे प्यार करता हूँ',
    description:   'Thumb, index, pinky extended — ILY',
    landmark_data: lm([
      [0.50, 0.82, 0.00],
      // Thumb extended
      [0.46, 0.72, 0.02], [0.42, 0.63, 0.03], [0.39, 0.56, 0.03], [0.37, 0.50, 0.03],
      // Index extended
      [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.28, 0.00],
      // Middle curled
      [0.50, 0.64, 0.00], [0.52, 0.68, 0.00], [0.51, 0.72, 0.00], [0.50, 0.75, 0.00],
      // Ring curled
      [0.46, 0.66, 0.00], [0.45, 0.70, 0.00], [0.45, 0.74, 0.00], [0.45, 0.77, 0.00],
      // Pinky extended
      [0.41, 0.66, 0.00], [0.40, 0.54, 0.00], [0.40, 0.44, 0.00], [0.40, 0.36, 0.00],
    ]),
    usage_count: 0,
  },
];

// ── Quick lookup by id ───────────────────────────────────────
export const getDefaultGestureById = (id) =>
  DEFAULT_GESTURES.find(g => g.gesture_id === id);

// ─────────────────────────────────────────────────────────────
// Merge extended gestures into the default library
// ─────────────────────────────────────────────────────────────
import { EXTENDED_GESTURES } from './extendedGestures';
import { COMMUNITY_GESTURES } from './communityGestures';

// Re-export the combined set so consumers only need one import
export const ALL_DEFAULT_GESTURES = [...DEFAULT_GESTURES, ...EXTENDED_GESTURES, ...COMMUNITY_GESTURES];
