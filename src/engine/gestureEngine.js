// src/engine/gestureEngine.js
// ─────────────────────────────────────────────────────────────
// Landmark-based gesture matching engine  v2
//
// Pipeline:
//   raw landmarks → normalize → compute similarity → rank → output
//
// Phase 4 additions:
//   4.1 buildRobustReferenceVector  — outlier-rejected centroid
//   4.2 updateCalibration           — per-gesture adaptive threshold
//   4.3 frequency-weighted prior    — safe tiebreaker (≤ 2%)
// ─────────────────────────────────────────────────────────────

// ── Constants ────────────────────────────────────────────────
const NUM_LANDMARKS = 21;
const DIMS          = 3;          // x, y, z per landmark
const VECTOR_SIZE   = NUM_LANDMARKS * DIMS; // 63

// Finger tip / pip / mcp indices
const FINGER_TIPS = [4, 8, 12, 16, 20];
const FINGER_PIPS = [3, 6, 10, 14, 18];
const FINGER_MCPS = [2, 5,  9, 13, 17];

// ─────────────────────────────────────────────────────────────
// 1. NORMALIZE
//    Re-root at wrist (index 0), scale by palm length so the
//    same gesture at any distance produces the same vector.
// ─────────────────────────────────────────────────────────────
export function normalizeLandmarks(landmarks) {
  if (!landmarks || landmarks.length !== NUM_LANDMARKS) return null;

  const wrist  = landmarks[0];
  const midMcp = landmarks[9]; // middle finger MCP — defines scale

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

  // Cosine similarity
  let dot = 0, magA = 0, magB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dot  += vecA[i] * vecB[i];
    magA += vecA[i] * vecA[i];
    magB += vecB[i] * vecB[i];
  }
  const cosine = dot / (Math.sqrt(magA) * Math.sqrt(magB) + 1e-8);

  // Weighted Euclidean (finger tips weighted higher)
  let wSum = 0, wTotal = 0;
  for (let i = 0; i < NUM_LANDMARKS; i++) {
    const weight = FINGER_TIPS.includes(i) ? 3.0
                 : FINGER_PIPS.includes(i) ? 2.0
                 : 1.0;
    const dx = vecA[i*3]   - vecB[i*3];
    const dy = vecA[i*3+1] - vecB[i*3+1];
    const dz = vecA[i*3+2] - vecB[i*3+2];
    wSum   += Math.sqrt(dx*dx + dy*dy + dz*dz) * weight;
    wTotal += weight;
  }
  const euclideanSim = Math.exp(-(wSum / wTotal) * 2.5);

  // Blend 60% cosine, 40% euclidean
  return 0.6 * ((cosine + 1) / 2) + 0.4 * euclideanSim;
}

// ─────────────────────────────────────────────────────────────
// 4. MATCH  — main entry point
//    Phase 4.2: uses per-gesture adaptive threshold when available.
//    Phase 4.3: applies frequency-weighted prior as safe tiebreaker.
// ─────────────────────────────────────────────────────────────
export function matchGesture(rawLandmarks, gestureLibrary, options = {}) {
  const {
    threshold     = 0.60,
    maxUsageCount = 100,
  } = options;

  const normalized = normalizeLandmarks(rawLandmarks);
  if (!normalized) return null;

  const liveVec = landmarksToVector(normalized);

  // ── Step 1: score every candidate ────────────────────────
  const candidates = [];

  for (const gesture of gestureLibrary) {
    const storedVec = gesture.landmark_data;
    if (!storedVec || storedVec.length !== VECTOR_SIZE) continue;

    const baseSim = computeSimilarity(liveVec, storedVec);

    // Per-gesture adaptive threshold (Phase 4.2)
    const gestureThreshold = gesture.calibration?.adaptiveThreshold ?? threshold;

    if (baseSim >= gestureThreshold) {
      candidates.push({ gesture, sim: baseSim });
    }
  }

  if (candidates.length === 0) return null;

  // ── Step 2: sort by base similarity ──────────────────────
  candidates.sort((a, b) => b.sim - a.sim);

  // ── Step 3: frequency-weighted prior as tiebreaker (Phase 4.3) ──
  // The prior adds at most 2% and ONLY when top two are within 5%.
  // This can never cause a wrong gesture to win a clear match.
  if (candidates.length >= 2) {
    const gap = candidates[0].sim - candidates[1].sim;
    if (gap < 0.05) {
      // Apply normalized prior to all tied candidates
      candidates.forEach(c => {
        const usageFraction =
          Math.min(c.gesture.usage_count ?? 0, maxUsageCount) / maxUsageCount;
        c.sim += usageFraction * 0.02; // max 2% boost
      });
      // Re-sort after applying the prior
      candidates.sort((a, b) => b.sim - a.sim);
    }
  }

  const best = candidates[0];
  const { gesture } = best;

  return {
    gesture_id:  gesture.gesture_id,
    label:       gesture.label,
    hindi_label: gesture.hindi_label ?? gesture.label,
    emoji:       gesture.emoji ?? '🖐️',
    confidence:  Math.round(Math.min(best.sim, 1.0) * 100),
    type:        gesture.type,
  };
}

// ─────────────────────────────────────────────────────────────
// 5. AVERAGE SAMPLES  (kept for backwards compatibility)
//    New code should use buildRobustReferenceVector instead.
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
// 6. ROBUST REFERENCE VECTOR  (Phase 4.1)
//    Normalize each raw sample, vectorize, discard outliers,
//    return the mean of the remaining ≥70% of samples.
//
//    @param rawSamples  Array of raw landmark arrays (each 21 points)
//    @returns Float32Array of 63 floats — robust centroid
// ─────────────────────────────────────────────────────────────
export function buildRobustReferenceVector(rawSamples) {
  if (!rawSamples || rawSamples.length < 3) {
    throw new Error('buildRobustReferenceVector: need at least 3 samples');
  }

  // Normalize + vectorize each sample
  const vectors = rawSamples
    .map(lm => normalizeLandmarks(lm))
    .filter(Boolean)
    .map(norm => landmarksToVector(norm));

  if (vectors.length < 3) {
    throw new Error('buildRobustReferenceVector: too few valid samples after normalization');
  }

  // Compute each sample's mean Euclidean distance to all others
  const scored = vectors.map((vec, i) => {
    const others   = vectors.filter((_, j) => j !== i);
    const avgDist  = others.reduce((sum, other) => sum + euclideanDistance(vec, other), 0)
                     / others.length;
    return { vec, avgDist };
  });

  // Sort ascending by avgDist, keep best 70%
  scored.sort((a, b) => a.avgDist - b.avgDist);
  const kept = scored.slice(0, Math.ceil(scored.length * 0.7)).map(s => s.vec);

  // Average the kept vectors
  const result = new Float32Array(VECTOR_SIZE);
  kept.forEach(vec => vec.forEach((val, i) => { result[i] += val; }));
  result.forEach((_, i) => { result[i] /= kept.length; });

  return Array.from(result); // return plain array for JSON serialization
}

// ─────────────────────────────────────────────────────────────
// 7. CALIBRATION  (Phase 4.2)
//    Update a gesture's adaptive threshold from observed confidence.
//    Call after a confirmed correct detection.
// ─────────────────────────────────────────────────────────────
/**
 * @param {Object} gesture     - The matched gesture object
 * @param {number} confidence  - Observed confidence score (0–1)
 * @returns {Object}           - Updated gesture with new calibration data
 */
export function updateCalibration(gesture, confidence) {
  const stats   = gesture.calibration ?? { samples: [], mean: 0.65, stddev: 0.1 };
  const samples = [...stats.samples, confidence].slice(-20); // keep last 20

  const mean     = samples.reduce((s, v) => s + v, 0) / samples.length;
  const variance = samples.reduce((s, v) => s + (v - mean) ** 2, 0) / samples.length;
  const stddev   = Math.sqrt(variance);

  // Adaptive threshold = mean - 1.5 std deviations, clamped 0.45–0.80
  const adaptiveThreshold = Math.max(0.45, Math.min(0.80, mean - 1.5 * stddev));

  return {
    ...gesture,
    calibration: { samples, mean, stddev, adaptiveThreshold },
  };
}

// ─────────────────────────────────────────────────────────────
// 8. FEATURE EXTRACTION
// ─────────────────────────────────────────────────────────────
export function extractFingerStates(normalizedLandmarks) {
  const states = [];
  for (let f = 0; f < 5; f++) {
    const tip = normalizedLandmarks[FINGER_TIPS[f]];
    const pip = normalizedLandmarks[FINGER_PIPS[f]];
    const tipDist = euclidean3d(tip, normalizedLandmarks[0]);
    const pipDist = euclidean3d(pip, normalizedLandmarks[0]);
    states.push(tipDist > pipDist * 0.85);
  }

  let spreadSum = 0;
  for (let i = 0; i < 4; i++) {
    spreadSum += euclidean3d(
      normalizedLandmarks[FINGER_TIPS[i]],
      normalizedLandmarks[FINGER_TIPS[i + 1]]
    );
  }

  return { extended: states, spread: spreadSum / 4 };
}

// ─────────────────────────────────────────────────────────────
// UTILS
// ─────────────────────────────────────────────────────────────
function euclidean3d(a, b) {
  const dx = a.x - b.x, dy = a.y - b.y, dz = (a.z ?? 0) - (b.z ?? 0);
  return Math.sqrt(dx*dx + dy*dy + dz*dz);
}

function euclideanDistance(a, b) {
  return Math.sqrt(a.reduce((sum, val, i) => sum + (val - b[i]) ** 2, 0));
}

export function getConfidenceColor(confidence) {
  if (confidence >= 80) return '#00E676';
  if (confidence >= 60) return '#FFD600';
  return '#FF1744';
}

export function getConfidenceLabel(confidence) {
  if (confidence >= 85) return 'High';
  if (confidence >= 65) return 'Medium';
  return 'Low';
}
