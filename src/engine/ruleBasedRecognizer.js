// src/engine/ruleBasedRecognizer.js
// ─────────────────────────────────────────────────────────────
// Rule-based gesture recognizer using finger state logic.
//
// Advantages over landmark matching:
//  ✓ Works for EVERY user without recording reference poses
//  ✓ Scale, rotation and hand-size invariant by design
//  ✓ Instant — no vector math, just geometry checks
//  ✓ Easy to add new rules without recording anything
//
// Works as a FIRST PASS before the landmark matcher:
//   ruleBasedMatch() → if confident, return immediately
//   else → fall through to matchGesture() landmark engine
//
// Finger numbering: 0=thumb, 1=index, 2=middle, 3=ring, 4=pinky
// ─────────────────────────────────────────────────────────────

// ── Landmark index constants ─────────────────────────────────
const WRIST    = 0;
const THUMB    = { MCP: 2, PIP: 3, TIP: 4 };
const INDEX    = { MCP: 5, PIP: 6, DIP: 7, TIP: 8 };
const MIDDLE   = { MCP: 9, PIP: 10, DIP: 11, TIP: 12 };
const RING     = { MCP: 13, PIP: 14, DIP: 15, TIP: 16 };
const PINKY    = { MCP: 17, PIP: 18, DIP: 19, TIP: 20 };

// ─────────────────────────────────────────────────────────────
// GEOMETRY HELPERS
// ─────────────────────────────────────────────────────────────

/** Euclidean distance between two landmarks */
function dist(lm, a, b) {
  const dx = lm[a].x - lm[b].x;
  const dy = lm[a].y - lm[b].y;
  return Math.sqrt(dx * dx + dy * dy);
}

/** Is finger extended? — tip is further from wrist than pip */
function isExtended(lm, tipIdx, pipIdx) {
  return dist(lm, WRIST, tipIdx) > dist(lm, WRIST, pipIdx) * 0.85;
}

/** Is finger curled? — opposite of extended */
function isCurled(lm, tipIdx, pipIdx) {
  return !isExtended(lm, tipIdx, pipIdx);
}

/** Is thumb extended to the side? */
function isThumbExtended(lm) {
  return dist(lm, WRIST, THUMB.TIP) > dist(lm, WRIST, THUMB.MCP) * 1.3;
}

/** Are two fingertips close together (touching)? */
function areTouching(lm, tipA, tipB, threshold = 0.08) {
  return dist(lm, tipA, tipB) < threshold;
}

/** Palm direction — is hand facing up or down? */
function isPalmUp(lm) {
  // In normalized space: if wrist.z is less than finger MCPs avg z → palm up
  const avgMcpZ = [INDEX.MCP, MIDDLE.MCP, RING.MCP, PINKY.MCP]
    .reduce((s, i) => s + (lm[i].z ?? 0), 0) / 4;
  return (lm[WRIST].z ?? 0) > avgMcpZ;
}

/** Get finger extension states as boolean array [thumb, index, middle, ring, pinky] */
function getFingerStates(lm) {
  return [
    isThumbExtended(lm),
    isExtended(lm, INDEX.TIP,  INDEX.PIP),
    isExtended(lm, MIDDLE.TIP, MIDDLE.PIP),
    isExtended(lm, RING.TIP,   RING.PIP),
    isExtended(lm, PINKY.TIP,  PINKY.PIP),
  ];
}

/** Count how many fingers are extended */
function extendedCount(states) {
  return states.filter(Boolean).length;
}

// ─────────────────────────────────────────────────────────────
// RULE DEFINITIONS
// Each rule returns { label, hindi_label, emoji, confidence }
// or null if the rule doesn't match.
// ─────────────────────────────────────────────────────────────

const RULES = [

  // ── NUMBERS ───────────────────────────────────────────────

  function ruleOne(lm) {
    const s = getFingerStates(lm);
    // Only index up, rest curled, thumb tucked
    if (!s[0] && s[1] && !s[2] && !s[3] && !s[4]) {
      return { label: 'One', hindi_label: 'एक', emoji: '1️⃣', confidence: 90 };
    }
    return null;
  },

  function ruleTwo(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && s[1] && s[2] && !s[3] && !s[4]) {
      return { label: 'Two', hindi_label: 'दो', emoji: '2️⃣', confidence: 90 };
    }
    return null;
  },

  function ruleThree(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && s[1] && s[2] && s[3] && !s[4]) {
      return { label: 'Three', hindi_label: 'तीन', emoji: '3️⃣', confidence: 88 };
    }
    return null;
  },

  function ruleFour(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && s[1] && s[2] && s[3] && s[4]) {
      return { label: 'Four', hindi_label: 'चार', emoji: '4️⃣', confidence: 88 };
    }
    return null;
  },

  function ruleFive(lm) {
    const s = getFingerStates(lm);
    if (s[0] && s[1] && s[2] && s[3] && s[4]) {
      return { label: 'Five / Stop', hindi_label: 'पाँच / रुको', emoji: '✋', confidence: 85 };
    }
    return null;
  },

  function ruleTen(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && !s[1] && !s[2] && !s[3] && !s[4]) {
      return { label: 'Ten / Fist', hindi_label: 'दस / मुट्ठी', emoji: '✊', confidence: 85 };
    }
    return null;
  },

  // ── COMMON ────────────────────────────────────────────────

  function ruleThumbsUp(lm) {
    const s = getFingerStates(lm);
    // Thumb up, all others curled, thumb pointing upward (tip.y < wrist.y)
    if (s[0] && !s[1] && !s[2] && !s[3] && !s[4]) {
      const thumbUp = lm[THUMB.TIP].y < lm[WRIST].y - 0.1;
      if (thumbUp) {
        return { label: 'Yes / Thumbs Up', hindi_label: 'हाँ', emoji: '👍', confidence: 92 };
      }
    }
    return null;
  },

  function ruleThumbsDown(lm) {
    const s = getFingerStates(lm);
    if (s[0] && !s[1] && !s[2] && !s[3] && !s[4]) {
      const thumbDown = lm[THUMB.TIP].y > lm[WRIST].y + 0.1;
      if (thumbDown) {
        return { label: 'No / Thumbs Down', hindi_label: 'नहीं', emoji: '👎', confidence: 92 };
      }
    }
    return null;
  },

  function ruleOk(lm) {
    // Thumb and index tips touching, others extended
    const touching = areTouching(lm, THUMB.TIP, INDEX.TIP, 0.1);
    const s = getFingerStates(lm);
    if (touching && s[2] && s[3] && s[4]) {
      return { label: 'OK', hindi_label: 'ठीक है', emoji: '👌', confidence: 88 };
    }
    return null;
  },

  function rulePeace(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && s[1] && s[2] && !s[3] && !s[4]) {
      // Fingers spread apart (peace vs two)
      const spread = dist(lm, INDEX.TIP, MIDDLE.TIP) > 0.12;
      if (spread) {
        return { label: 'Peace', hindi_label: 'शांति', emoji: '✌️', confidence: 87 };
      }
    }
    return null;
  },

  function ruleILoveYou(lm) {
    const s = getFingerStates(lm);
    // Thumb + index + pinky extended, middle + ring curled
    if (s[0] && s[1] && !s[2] && !s[3] && s[4]) {
      return { label: 'I Love You', hindi_label: 'मैं तुमसे प्यार करता हूँ', emoji: '🤟', confidence: 90 };
    }
    return null;
  },

  function ruleCallMe(lm) {
    const s = getFingerStates(lm);
    // Thumb + pinky extended, others curled
    if (s[0] && !s[1] && !s[2] && !s[3] && s[4]) {
      return { label: 'Call Me', hindi_label: 'मुझे कॉल करो', emoji: '🤙', confidence: 90 };
    }
    return null;
  },

  function rulePointRight(lm) {
    const s = getFingerStates(lm);
    if (!s[0] && s[1] && !s[2] && !s[3] && !s[4]) {
      // Index pointing sideways (x-axis dominant)
      const dx = Math.abs(lm[INDEX.TIP].x - lm[INDEX.MCP].x);
      const dy = Math.abs(lm[INDEX.TIP].y - lm[INDEX.MCP].y);
      if (dx > dy * 1.5) {
        const goingRight = lm[INDEX.TIP].x > lm[INDEX.MCP].x;
        return {
          label:       goingRight ? 'Right' : 'Left',
          hindi_label: goingRight ? 'दायाँ' : 'बायाँ',
          emoji:       goingRight ? '👉'    : '👈',
          confidence:  88,
        };
      }
    }
    return null;
  },

  function ruleWave(lm) {
    const s = getFingerStates(lm);
    // All fingers extended and spread
    if (s[0] && s[1] && s[2] && s[3] && s[4]) {
      const spread = dist(lm, INDEX.TIP, PINKY.TIP) > 0.35;
      if (spread) {
        return { label: 'Hello / Wave', hindi_label: 'नमस्ते', emoji: '👋', confidence: 82 };
      }
    }
    return null;
  },
];

// ─────────────────────────────────────────────────────────────
// MAIN ENTRY POINT
// ─────────────────────────────────────────────────────────────

/**
 * Run all rules against normalized landmarks.
 * Returns the first matching rule's result, or null.
 *
 * @param {Array<{x,y,z}>} normalizedLandmarks  — 21 points, wrist-rooted
 * @param {number}         minConfidence        — 0–100
 * @returns {{ label, hindi_label, emoji, confidence, source: 'rule' } | null}
 */
export function ruleBasedMatch(normalizedLandmarks, minConfidence = 60) {
  if (!normalizedLandmarks || normalizedLandmarks.length !== 21) return null;

  // Run each rule and collect matches
  const matches = [];
  for (const rule of RULES) {
    try {
      const result = rule(normalizedLandmarks);
      if (result && result.confidence >= minConfidence) {
        matches.push(result);
      }
    } catch (_) {
      // A rule erroring should never crash the whole detector
    }
  }

  if (matches.length === 0) return null;

  // Return highest confidence match
  const best = matches.reduce((a, b) => a.confidence > b.confidence ? a : b);
  return { ...best, source: 'rule', gesture_id: `rule_${best.label.toLowerCase().replace(/\s+/g, '_')}` };
}

/**
 * Finger state summary — useful for debugging overlays.
 * Returns a string like "01101" (1=extended, 0=curled)
 */
export function fingerStateString(normalizedLandmarks) {
  if (!normalizedLandmarks || normalizedLandmarks.length !== 21) return '?????';
  return getFingerStates(normalizedLandmarks).map(e => e ? '1' : '0').join('');
}

export { getFingerStates, isExtended, isCurled, isThumbExtended, areTouching };
