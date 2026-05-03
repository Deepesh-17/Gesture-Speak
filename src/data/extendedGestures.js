// src/data/extendedGestures.js
// ─────────────────────────────────────────────────────────────
// Additional built-in gestures — loaded alongside defaultGestures.
// Inspired by common ASL signs and universal communicative poses.
//
// Import in defaultGestures.js or directly where needed:
//   import { EXTENDED_GESTURES } from './extendedGestures';
//   const ALL_DEFAULT = [...DEFAULT_GESTURES, ...EXTENDED_GESTURES];
// ─────────────────────────────────────────────────────────────

const lm = (pts) => pts.flat();

export const EXTENDED_GESTURES = [

  // ── PEACE / VICTORY ─────────────────────────────────────
  {
    gesture_id:    'default_peace',
    label:         'Peace',
    emoji:         '✌️',
    type:          'default',
    hindi_label:   'शांति',
    description:   'Index + middle finger extended — peace / victory',
    landmark_data: lm([
      [0.50, 0.84, 0.00],
      // Thumb tucked
      [0.52, 0.74, 0.02], [0.54, 0.70, 0.03], [0.55, 0.74, 0.03], [0.55, 0.78, 0.03],
      // Index extended
      [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.28, 0.00],
      // Middle extended
      [0.50, 0.62, 0.00], [0.50, 0.47, 0.00], [0.50, 0.36, 0.00], [0.50, 0.26, 0.00],
      // Ring curled
      [0.46, 0.64, 0.00], [0.45, 0.70, 0.00], [0.45, 0.74, 0.00], [0.45, 0.77, 0.00],
      // Pinky curled
      [0.41, 0.66, 0.00], [0.40, 0.71, 0.00], [0.40, 0.75, 0.00], [0.40, 0.78, 0.00],
    ]),
    usage_count: 0,
  },

  // ── CALL ME ─────────────────────────────────────────────
  {
    gesture_id:    'default_callme',
    label:         'Call Me',
    emoji:         '🤙',
    type:          'default',
    hindi_label:   'मुझे कॉल करो',
    description:   'Thumb + pinky extended — call me / phone',
    landmark_data: lm([
      [0.50, 0.84, 0.00],
      // Thumb extended
      [0.46, 0.74, 0.02], [0.42, 0.64, 0.03], [0.39, 0.56, 0.03], [0.37, 0.49, 0.03],
      // Index curled
      [0.54, 0.66, 0.00], [0.56, 0.72, 0.00], [0.55, 0.76, 0.00], [0.54, 0.79, 0.00],
      // Middle curled
      [0.50, 0.64, 0.00], [0.51, 0.70, 0.00], [0.51, 0.74, 0.00], [0.50, 0.78, 0.00],
      // Ring curled
      [0.46, 0.65, 0.00], [0.45, 0.71, 0.00], [0.45, 0.75, 0.00], [0.45, 0.78, 0.00],
      // Pinky extended
      [0.40, 0.66, 0.00], [0.39, 0.54, 0.00], [0.39, 0.44, 0.00], [0.39, 0.36, 0.00],
    ]),
    usage_count: 0,
  },

  // ── POINT UP ────────────────────────────────────────────
  {
    gesture_id:    'default_pointup',
    label:         'One / Up',
    emoji:         '☝️',
    type:          'default',
    hindi_label:   'एक / ऊपर',
    description:   'Index finger only extended — pointing up / one',
    landmark_data: lm([
      [0.50, 0.84, 0.00],
      // Thumb tucked
      [0.52, 0.74, 0.02], [0.54, 0.70, 0.03], [0.55, 0.74, 0.03], [0.55, 0.78, 0.03],
      // Index extended upward
      [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.27, 0.00],
      // All others curled
      [0.50, 0.64, 0.00], [0.51, 0.70, 0.00], [0.51, 0.74, 0.00], [0.50, 0.78, 0.00],
      [0.46, 0.65, 0.00], [0.45, 0.71, 0.00], [0.45, 0.75, 0.00], [0.45, 0.78, 0.00],
      [0.41, 0.67, 0.00], [0.40, 0.72, 0.00], [0.40, 0.76, 0.00], [0.40, 0.79, 0.00],
    ]),
    usage_count: 0,
  },

  // ── EAT / FOOD ──────────────────────────────────────────
  {
    gesture_id:    'default_eat',
    label:         'Eat',
    emoji:         '🍽️',
    type:          'default',
    hindi_label:   'खाना',
    description:   'Fingers bunched toward mouth — eat / food / hungry',
    landmark_data: lm([
      [0.50, 0.80, 0.00],
      // All fingertips bunched together near palm
      [0.50, 0.70, 0.02], [0.52, 0.64, 0.04], [0.53, 0.60, 0.05], [0.52, 0.58, 0.06],
      [0.54, 0.66, 0.02], [0.55, 0.62, 0.04], [0.53, 0.60, 0.05], [0.52, 0.59, 0.06],
      [0.50, 0.64, 0.02], [0.50, 0.60, 0.04], [0.50, 0.59, 0.05], [0.50, 0.58, 0.06],
      [0.46, 0.65, 0.02], [0.45, 0.61, 0.04], [0.46, 0.59, 0.05], [0.46, 0.58, 0.06],
      [0.42, 0.67, 0.02], [0.41, 0.63, 0.03], [0.42, 0.61, 0.04], [0.42, 0.60, 0.05],
    ]),
    usage_count: 0,
  },

  // ── WATER / DRINK ────────────────────────────────────────
  {
    gesture_id:    'default_water',
    label:         'Water',
    emoji:         '💧',
    type:          'default',
    hindi_label:   'पानी',
    description:   'W shape — three fingers extended — water',
    landmark_data: lm([
      [0.50, 0.84, 0.00],
      // Thumb tucked
      [0.52, 0.74, 0.02], [0.54, 0.70, 0.03], [0.56, 0.73, 0.03], [0.57, 0.77, 0.03],
      // Index extended
      [0.54, 0.64, 0.00], [0.56, 0.50, 0.00], [0.57, 0.38, 0.00], [0.57, 0.28, 0.00],
      // Middle extended
      [0.50, 0.62, 0.00], [0.50, 0.47, 0.00], [0.50, 0.36, 0.00], [0.50, 0.25, 0.00],
      // Ring extended
      [0.46, 0.63, 0.00], [0.45, 0.49, 0.00], [0.45, 0.38, 0.00], [0.45, 0.28, 0.00],
      // Pinky curled
      [0.41, 0.67, 0.00], [0.40, 0.72, 0.00], [0.40, 0.76, 0.00], [0.40, 0.79, 0.00],
    ]),
    usage_count: 0,
  },

  // ── GOOD ────────────────────────────────────────────────
  {
    gesture_id:    'default_good',
    label:         'Good',
    emoji:         '🌟',
    type:          'default',
    hindi_label:   'अच्छा',
    description:   'Flat hand forward — good / great',
    landmark_data: lm([
      [0.50, 0.86, 0.00],
      // Thumb alongside hand
      [0.46, 0.75, 0.01], [0.42, 0.66, 0.02], [0.40, 0.59, 0.02], [0.39, 0.53, 0.02],
      // All fingers extended forward (flat hand)
      [0.54, 0.66, 0.00], [0.55, 0.52, 0.00], [0.55, 0.41, 0.00], [0.55, 0.32, 0.00],
      [0.50, 0.63, 0.00], [0.50, 0.49, 0.00], [0.50, 0.38, 0.00], [0.50, 0.29, 0.00],
      [0.46, 0.64, 0.00], [0.45, 0.51, 0.00], [0.45, 0.40, 0.00], [0.45, 0.31, 0.00],
      [0.42, 0.67, 0.00], [0.41, 0.55, 0.00], [0.41, 0.45, 0.00], [0.41, 0.37, 0.00],
    ]),
    usage_count: 0,
  },

  // ── BAD ─────────────────────────────────────────────────
  {
    gesture_id:    'default_bad',
    label:         'Bad',
    emoji:         '👊',
    type:          'default',
    hindi_label:   'बुरा',
    description:   'Fist with thumb pointing down — bad',
    landmark_data: lm([
      [0.50, 0.20, 0.00],
      // Thumb pointing down-side
      [0.52, 0.30, 0.02], [0.55, 0.40, 0.03], [0.56, 0.48, 0.03], [0.56, 0.54, 0.03],
      // All fingers curled
      [0.56, 0.28, 0.01], [0.59, 0.32, 0.01], [0.57, 0.36, 0.01], [0.55, 0.39, 0.01],
      [0.50, 0.26, 0.01], [0.52, 0.31, 0.01], [0.51, 0.35, 0.01], [0.50, 0.38, 0.01],
      [0.45, 0.26, 0.01], [0.44, 0.31, 0.01], [0.44, 0.35, 0.01], [0.44, 0.38, 0.01],
      [0.40, 0.28, 0.01], [0.39, 0.33, 0.01], [0.39, 0.36, 0.01], [0.39, 0.39, 0.01],
    ]),
    usage_count: 0,
  },

  // ── COME HERE ───────────────────────────────────────────
  {
    gesture_id:    'default_comehere',
    label:         'Come Here',
    emoji:         '🫵',
    type:          'default',
    hindi_label:   'यहाँ आओ',
    description:   'Single finger curled beckoning — come here',
    landmark_data: lm([
      [0.50, 0.84, 0.00],
      // Thumb tucked
      [0.52, 0.74, 0.02], [0.54, 0.70, 0.03], [0.56, 0.73, 0.03], [0.57, 0.77, 0.03],
      // Index curved / hooked
      [0.54, 0.64, 0.00], [0.57, 0.54, 0.00], [0.58, 0.50, 0.03], [0.55, 0.52, 0.06],
      // Others curled
      [0.50, 0.64, 0.00], [0.51, 0.70, 0.00], [0.51, 0.74, 0.00], [0.50, 0.78, 0.00],
      [0.46, 0.65, 0.00], [0.45, 0.71, 0.00], [0.45, 0.75, 0.00], [0.45, 0.78, 0.00],
      [0.41, 0.67, 0.00], [0.40, 0.72, 0.00], [0.40, 0.76, 0.00], [0.40, 0.79, 0.00],
    ]),
    usage_count: 0,
  },
];
