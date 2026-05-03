// src/engine/gestureEngine.js
// ─────────────────────────────────────────────────────────────
// Landmark-based gesture matching engine
//
// Pipeline:
//   raw landmarks → normalize → compute similarity → rank → output
//
// No CNN, no server. Pure math — runs at 60fps on-device.
// ─────────────────────────────────────────────────────────────

// ── Constants ───────────────────────────────────────────────
const NUM_LANDMARKS  = 21;
const DIMS           = 3;   // x, y, z per landmark
const VECTOR_SIZE    = NUM_LANDMARKS * DIMS; // 63

// Finger tip/pip indices for quick shape analysis
const FINGER_TIPS  = [4, 8, 12, 16, 20];
const FINGER_PIPS  = [3, 6, 10, 14, 18]; // knuckle below tip
const FINGER_MCPS  = [2, 5,  9, 13, 17]; // base knuckles

// ─────────────────────────────────────────────────────────────
// 1. NORMALIZE
//    Re-root at wrist (index 0), scale by palm length so the
//    same gesture at any distance produces the same vector.
// ─────────────────────────────────────────────────────────────
export function normalizeLandmarks(landmarks) {
  if (!landmarks || landmarks.length !== NUM_LANDMARKS) return null;

  const wrist    = landmarks[0];
  const midMcp   = landmarks[9]; // middle finger MCP — defines scale

  // Palm scale = distance wrist → middle MCP
  const palmScale = euclidean3d(wrist, midMcp) || 1;

  return landmarks.map(pt => ({
    x: (pt.x - wrist.x) / palmScale,
    y: (pt.y - wrist.y) / palmScale,
    z: (pt.z - wrist.z) / palmScale,
  }));
}

// ─────────────────────────────────────────────────────────────
// 2. TO VECTOR  (array of 63 floats)
// ─────────────────────────────────────────────────────────────
export function landmarksToVector(normalizedLandmarks) {
  const v = [];
  for (const pt of normalizedLandmarks) {
    v.push(pt.x, pt.y, pt.z);
  }
  return v;
}

// ─────────────────────────────────────────────────────────────
// 3. SIMILARITY  (cosine + weighted Euclidean hybrid)
//    Returns 0–1 (1 = perfect match)
// ─────────────────────────────────────────────────────────────
export function computeSimilarity(vecA, vecB) {
  if (!vecA || !vecB || vecA.length !== vecB.length) return 0;

  // --- Cosine similarity ---
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot  += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  const cosine = dot / (Math.sqrt(magA) * Math.sqrt(magB) + 1e-8);

  // --- Weighted Euclidean (finger tips weighted higher) ---
  let wSum = 0, wTotal = 0;
  for (let i = 0; i < NUM_LANDMARKS; i++) {
    const weight = FINGER_TIPS.includes(i) ? 3.0
                 : FINGER_PIPS.includes(i) ? 2.0
                 : 1.0;
    const dx = vecA[i*3]   - vecB[i*3];
    const dy = vecA[i*3+1] - vecB[i*3+1];
    const dz = vecA[i*3+2] - vecB[i*3+2];
    const dist = Math.sqrt(dx*dx + dy*dy + dz*dz);
    wSum   += dist * weight;
    wTotal += weight;
  }
  const avgDist    = wSum / wTotal;
  const euclideanSim = Math.exp(-avgDist * 2.5); // exponential decay

  // --- Blend (60% cosine, 40% euclidean) ---
  return 0.6 * ((cosine + 1) / 2) + 0.4 * euclideanSim;
}

// ─────────────────────────────────────────────────────────────
// 4. MATCH  — main entry point
//    Returns { label, gesture_id, confidence, emoji, hindi_label }
//    or null if no gesture exceeds the threshold.
// ─────────────────────────────────────────────────────────────
export function matchGesture(rawLandmarks, gestureLibrary, options = {}) {
  const {
    threshold      = 0.60,  // minimum similarity to accept
    usageBoostMax  = 0.05,  // max boost from usage_count (5%)
    maxUsageCount  = 100,   // usage counts above this are capped
  } = options;

  const normalized = normalizeLandmarks(rawLandmarks);
  if (!normalized) return null;

  const liveVec = landmarksToVector(normalized);

  let bestScore    = -1;
  let bestGesture  = null;

  for (const gesture of gestureLibrary) {
    const storedVec = gesture.landmark_data;
    if (!storedVec || storedVec.length !== VECTOR_SIZE) continue;

    let sim = computeSimilarity(liveVec, storedVec);

    // Auto-learning boost: frequently used gestures get a small priority bump
    const usageFraction = Math.min(gesture.usage_count ?? 0, maxUsageCount) / maxUsageCount;
    sim += usageFraction * usageBoostMax;

    if (sim > bestScore) {
      bestScore   = sim;
      bestGesture = gesture;
    }
  }

  if (!bestGesture || bestScore < threshold) return null;

  return {
    gesture_id:  bestGesture.gesture_id,
    label:       bestGesture.label,
    hindi_label: bestGesture.hindi_label ?? bestGesture.label,
    emoji:       bestGesture.emoji ?? '🖐️',
    confidence:  Math.round(Math.min(bestScore, 1.0) * 100),
    type:        bestGesture.type,
  };
}

// ─────────────────────────────────────────────────────────────
// 5. RECORD  — average multiple samples for robust reference
// ─────────────────────────────────────────────────────────────
export function averageSamples(sampleVectors) {
  if (!sampleVectors || sampleVectors.length === 0) return null;

  const avg = new Array(VECTOR_SIZE).fill(0);
  for (const vec of sampleVectors) {
    for (let i = 0; i < VECTOR_SIZE; i++) {
      avg[i] += vec[i] / sampleVectors.length;
    }
  }
  return avg;
}

// ─────────────────────────────────────────────────────────────
// 6. FEATURE EXTRACTION  — quick finger state analysis
//    Returns { extended: [bool x5], spread: number }
//    Useful for rule-based override layer
// ─────────────────────────────────────────────────────────────
export function extractFingerStates(normalizedLandmarks) {
  const states = [];

  for (let f = 0; f < 5; f++) {
    const tipIdx = FINGER_TIPS[f];
    const pipIdx = FINGER_PIPS[f];
    const mcpIdx = FINGER_MCPS[f];

    const tip = normalizedLandmarks[tipIdx];
    const pip = normalizedLandmarks[pipIdx];
    const mcp = normalizedLandmarks[mcpIdx];

    // A finger is "extended" if tip is further from wrist than pip
    const tipDist = euclidean3d(tip, normalizedLandmarks[0]);
    const pipDist = euclidean3d(pip, normalizedLandmarks[0]);

    states.push(tipDist > pipDist * 0.85);
  }

  // Spread: average inter-tip distance (normalized)
  let spreadSum = 0;
  for (let i = 0; i < 4; i++) {
    spreadSum += euclidean3d(
      normalizedLandmarks[FINGER_TIPS[i]],
      normalizedLandmarks[FINGER_TIPS[i + 1]]
    );
  }

  return {
    extended: states, // [thumb, index, middle, ring, pinky]
    spread:   spreadSum / 4,
  };
}

// ─────────────────────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────────────────────
function euclidean3d(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y, dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx*dx + dy*dy + dz*dz);
}

export function getConfidenceColor(confidence) {
  if (confidence >= 80) return '#00E676'; // green
  if (confidence >= 60) return '#FFD600'; // yellow
  return '#FF1744';                        // red
}

export function getConfidenceLabel(confidence) {
  if (confidence >= 85) return 'High';
  if (confidence >= 65) return 'Medium';
  return 'Low';
}
