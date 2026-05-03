// src/engine/__tests__/gestureEngine.test.js
// ─────────────────────────────────────────────────────────────
// Unit tests for gestureEngine.js
// Run: npx jest src/engine/__tests__/gestureEngine.test.js --verbose
// ─────────────────────────────────────────────────────────────

import {
  normalizeLandmarks,
  landmarksToVector,
  computeSimilarity,
  matchGesture,
} from '../gestureEngine';

// ─────────────────────────────────────────────────────────────
// FIXTURES
// ─────────────────────────────────────────────────────────────

/** Helper: build 21 identical landmarks (degenerate hand) */
const uniformLandmarks = (x, y, z) =>
  Array.from({ length: 21 }, () => ({ x, y, z }));

/** WRIST_ORIGIN: all 21 landmarks at {0,0,0} */
const WRIST_ORIGIN = uniformLandmarks(0, 0, 0);

/**
 * FLAT_PALM: realistic open-palm (all fingers extended upward).
 * Wrist at (0.5, 0.85), fingers pointing up (lower y = higher on screen).
 */
const FLAT_PALM = [
  { x: 0.50, y: 0.85, z: 0.00 }, // 0  wrist
  { x: 0.48, y: 0.72, z: 0.02 }, // 1  thumb CMC
  { x: 0.44, y: 0.62, z: 0.03 }, // 2  thumb MCP
  { x: 0.42, y: 0.52, z: 0.03 }, // 3  thumb IP
  { x: 0.40, y: 0.42, z: 0.03 }, // 4  thumb TIP
  { x: 0.52, y: 0.64, z: 0.00 }, // 5  index MCP
  { x: 0.53, y: 0.50, z: 0.00 }, // 6  index PIP
  { x: 0.54, y: 0.38, z: 0.00 }, // 7  index DIP
  { x: 0.54, y: 0.28, z: 0.00 }, // 8  index TIP
  { x: 0.50, y: 0.62, z: 0.00 }, // 9  middle MCP
  { x: 0.50, y: 0.47, z: 0.00 }, // 10 middle PIP
  { x: 0.50, y: 0.35, z: 0.00 }, // 11 middle DIP
  { x: 0.50, y: 0.25, z: 0.00 }, // 12 middle TIP
  { x: 0.46, y: 0.63, z: 0.00 }, // 13 ring MCP
  { x: 0.45, y: 0.49, z: 0.00 }, // 14 ring PIP
  { x: 0.45, y: 0.38, z: 0.00 }, // 15 ring DIP
  { x: 0.45, y: 0.29, z: 0.00 }, // 16 ring TIP
  { x: 0.41, y: 0.66, z: 0.00 }, // 17 pinky MCP
  { x: 0.40, y: 0.53, z: 0.00 }, // 18 pinky PIP
  { x: 0.40, y: 0.43, z: 0.00 }, // 19 pinky DIP
  { x: 0.40, y: 0.35, z: 0.00 }, // 20 pinky TIP
];

/**
 * FIST: all fingers curled (tips near palm center).
 */
const FIST = [
  { x: 0.50, y: 0.80, z: 0.00 }, // 0  wrist
  { x: 0.52, y: 0.72, z: 0.02 }, // 1  thumb CMC
  { x: 0.54, y: 0.68, z: 0.03 }, // 2  thumb MCP
  { x: 0.55, y: 0.72, z: 0.04 }, // 3  thumb IP  (curled)
  { x: 0.55, y: 0.76, z: 0.04 }, // 4  thumb TIP (curled)
  { x: 0.55, y: 0.68, z: 0.01 }, // 5  index MCP
  { x: 0.58, y: 0.72, z: 0.01 }, // 6  index PIP
  { x: 0.56, y: 0.77, z: 0.01 }, // 7  index DIP (curled)
  { x: 0.54, y: 0.80, z: 0.01 }, // 8  index TIP (curled)
  { x: 0.50, y: 0.67, z: 0.01 }, // 9  middle MCP
  { x: 0.52, y: 0.72, z: 0.01 }, // 10 middle PIP
  { x: 0.51, y: 0.77, z: 0.01 }, // 11 middle DIP
  { x: 0.50, y: 0.80, z: 0.01 }, // 12 middle TIP
  { x: 0.45, y: 0.67, z: 0.01 }, // 13 ring MCP
  { x: 0.44, y: 0.72, z: 0.01 }, // 14 ring PIP
  { x: 0.44, y: 0.77, z: 0.01 }, // 15 ring DIP
  { x: 0.44, y: 0.80, z: 0.01 }, // 16 ring TIP
  { x: 0.40, y: 0.70, z: 0.01 }, // 17 pinky MCP
  { x: 0.39, y: 0.74, z: 0.01 }, // 18 pinky PIP
  { x: 0.39, y: 0.78, z: 0.01 }, // 19 pinky DIP
  { x: 0.39, y: 0.81, z: 0.01 }, // 20 pinky TIP
];

/**
 * THUMBS_UP: thumb extended upward, all fingers curled.
 */
const THUMBS_UP = [
  { x: 0.50, y: 0.90, z: 0.00 }, // 0  wrist
  { x: 0.52, y: 0.78, z: 0.02 }, // 1  thumb CMC
  { x: 0.54, y: 0.64, z: 0.03 }, // 2  thumb MCP
  { x: 0.56, y: 0.52, z: 0.04 }, // 3  thumb IP
  { x: 0.57, y: 0.42, z: 0.05 }, // 4  thumb TIP (high = extended up)
  { x: 0.55, y: 0.68, z: 0.01 }, // 5  index MCP
  { x: 0.56, y: 0.60, z: 0.00 }, // 6  index PIP
  { x: 0.55, y: 0.65, z: 0.01 }, // 7  index DIP (curled)
  { x: 0.54, y: 0.70, z: 0.01 }, // 8  index TIP (curled)
  { x: 0.50, y: 0.66, z: 0.01 }, // 9  middle MCP
  { x: 0.50, y: 0.58, z: 0.00 }, // 10 middle PIP
  { x: 0.50, y: 0.63, z: 0.01 }, // 11 middle DIP
  { x: 0.50, y: 0.68, z: 0.01 }, // 12 middle TIP (curled)
  { x: 0.45, y: 0.68, z: 0.01 }, // 13 ring MCP
  { x: 0.44, y: 0.61, z: 0.00 }, // 14 ring PIP
  { x: 0.44, y: 0.66, z: 0.01 }, // 15 ring DIP
  { x: 0.44, y: 0.71, z: 0.01 }, // 16 ring TIP (curled)
  { x: 0.40, y: 0.72, z: 0.01 }, // 17 pinky MCP
  { x: 0.39, y: 0.66, z: 0.00 }, // 18 pinky PIP
  { x: 0.39, y: 0.70, z: 0.01 }, // 19 pinky DIP
  { x: 0.39, y: 0.74, z: 0.01 }, // 20 pinky TIP (curled)
];

// Pre-compute normalized vectors for fixtures
const normFlat     = normalizeLandmarks(FLAT_PALM);
const normFist     = normalizeLandmarks(FIST);
const normThumbsUp = normalizeLandmarks(THUMBS_UP);

const vecFlat     = normFlat     ? landmarksToVector(normFlat)     : null;
const vecFist     = normFist     ? landmarksToVector(normFist)     : null;
const vecThumbsUp = normThumbsUp ? landmarksToVector(normThumbsUp) : null;

// Minimal gesture library for matchGesture tests
const LIBRARY = [
  {
    gesture_id: 'g_flat',
    label: 'Open Palm',
    emoji: '✋',
    type: 'test',
    landmark_data: vecFlat,
    usage_count: 0,
  },
  {
    gesture_id: 'g_fist',
    label: 'Fist',
    emoji: '✊',
    type: 'test',
    landmark_data: vecFist,
    usage_count: 0,
  },
  {
    gesture_id: 'g_thumbsup',
    label: 'Thumbs Up',
    emoji: '👍',
    type: 'test',
    landmark_data: vecThumbsUp,
    usage_count: 0,
  },
];

// ─────────────────────────────────────────────────────────────
// TEST SUITES
// ─────────────────────────────────────────────────────────────

describe('normalizeLandmarks()', () => {
  it('subtracts wrist so landmark[0] is {x:0, y:0, z:0}', () => {
    const norm = normalizeLandmarks(FLAT_PALM);
    expect(norm).not.toBeNull();
    expect(norm[0].x).toBeCloseTo(0, 5);
    expect(norm[0].y).toBeCloseTo(0, 5);
    expect(norm[0].z).toBeCloseTo(0, 5);
  });

  it('scales so palm length (wrist→middle MCP) equals 1.0', () => {
    const norm = normalizeLandmarks(FLAT_PALM);
    expect(norm).not.toBeNull();
    const midMcp = norm[9];
    const palmLen = Math.sqrt(
      midMcp.x ** 2 + midMcp.y ** 2 + midMcp.z ** 2
    );
    expect(palmLen).toBeCloseTo(1.0, 1);
  });

  it('returns null for null input', () => {
    expect(normalizeLandmarks(null)).toBeNull();
  });

  it('returns null for undefined input', () => {
    expect(normalizeLandmarks(undefined)).toBeNull();
  });

  it('returns null for an array with fewer than 21 landmarks', () => {
    const short = FLAT_PALM.slice(0, 10);
    expect(normalizeLandmarks(short)).toBeNull();
  });
});

describe('landmarksToVector()', () => {
  it('returns an array of exactly 63 floats', () => {
    const vec = landmarksToVector(normFlat);
    expect(Array.isArray(vec)).toBe(true);
    expect(vec).toHaveLength(63);
  });

  it('first 3 elements are x0, y0, z0 of first landmark', () => {
    const vec = landmarksToVector(normFlat);
    expect(vec[0]).toBeCloseTo(normFlat[0].x, 6);
    expect(vec[1]).toBeCloseTo(normFlat[0].y, 6);
    expect(vec[2]).toBeCloseTo(normFlat[0].z, 6);
  });

  it('last 3 elements are x20, y20, z20 of the last landmark', () => {
    const vec = landmarksToVector(normFlat);
    expect(vec[60]).toBeCloseTo(normFlat[20].x, 6);
    expect(vec[61]).toBeCloseTo(normFlat[20].y, 6);
    expect(vec[62]).toBeCloseTo(normFlat[20].z, 6);
  });
});

describe('computeSimilarity()', () => {
  it('returns 1.0 (or very close) when both vectors are identical', () => {
    const sim = computeSimilarity(vecFlat, vecFlat);
    expect(sim).toBeCloseTo(1.0, 2);
  });

  it('returns a value between 0 and 1 for two different realistic vectors', () => {
    const sim = computeSimilarity(vecFlat, vecFist);
    expect(sim).toBeGreaterThanOrEqual(0);
    expect(sim).toBeLessThanOrEqual(1);
  });

  it('same-class similarity > cross-class similarity', () => {
    // Flat vs Flat (same) should score higher than Flat vs Fist (different)
    const simSame  = computeSimilarity(vecFlat, vecFlat);
    const simCross = computeSimilarity(vecFlat, vecFist);
    expect(simSame).toBeGreaterThan(simCross);
  });

  it('is commutative: computeSimilarity(a,b) === computeSimilarity(b,a)', () => {
    const ab = computeSimilarity(vecFlat, vecFist);
    const ba = computeSimilarity(vecFist, vecFlat);
    expect(ab).toBeCloseTo(ba, 6);
  });
});

describe('matchGesture()', () => {
  it('returns null when the gesture library is empty', () => {
    const result = matchGesture(FLAT_PALM, []);
    expect(result).toBeNull();
  });

  it('returns null when confidence is below the threshold', () => {
    // Use threshold = 1.0 (impossible to reach) to force null
    const result = matchGesture(FLAT_PALM, LIBRARY, { threshold: 1.0 });
    expect(result).toBeNull();
  });

  it('returns the correct gesture when a matching vector is in the library', () => {
    const result = matchGesture(FLAT_PALM, LIBRARY, { threshold: 0.5 });
    expect(result).not.toBeNull();
    expect(result.gesture_id).toBe('g_flat');
    expect(result.label).toBe('Open Palm');
  });

  it('returns the highest-confidence gesture when multiple are above threshold', () => {
    const result = matchGesture(FLAT_PALM, LIBRARY, { threshold: 0.3 });
    expect(result).not.toBeNull();
    // Flat palm should score highest against the flat palm vector
    expect(result.gesture_id).toBe('g_flat');
  });

  it('usage boost does not cause a wrong gesture to win over a clearly better match', () => {
    // Give fist a very high usage count (max boost = 5%)
    const biasedLibrary = LIBRARY.map(g =>
      g.gesture_id === 'g_fist'
        ? { ...g, usage_count: 9999 }
        : { ...g, usage_count: 0 }
    );
    // Submit flat palm — should still match flat, not fist
    const result = matchGesture(FLAT_PALM, biasedLibrary, { threshold: 0.3 });
    expect(result).not.toBeNull();
    expect(result.gesture_id).toBe('g_flat');
  });
});
