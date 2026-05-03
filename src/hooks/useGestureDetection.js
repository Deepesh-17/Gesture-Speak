// src/hooks/useGestureDetection.js
// ─────────────────────────────────────────────────────────────
// Encapsulates the full detection pipeline:
//   raw landmarks → match → debounce → callbacks
//
// Usage:
//   const { detection, handVisible, onLandmarks } =
//     useGestureDetection({ gestures, prefs, onDetected });
// ─────────────────────────────────────────────────────────────
import { useRef, useState, useCallback, useEffect } from 'react';
import { matchGesture, normalizeLandmarks } from '../engine/gestureEngine';
import { ruleBasedMatch } from '../engine/ruleBasedRecognizer';

const DEBOUNCE_MS       = 750;   // min interval between unique detections
const SAME_GESTURE_MS   = 2500;  // min re-trigger time for the same gesture
const NO_HAND_TIMEOUT   = 1200;  // ms before "hand visible" flips to false

export default function useGestureDetection({
  gestures   = [],
  prefs      = {},
  onDetected = null,   // (result) => void — called on every new detection
  active     = true,
}) {
  const [detection,   setDetection]   = useState(null);
  const [handVisible, setHandVisible] = useState(false);

  const lastMatchRef    = useRef({ id: null, time: 0 });
  const noHandTimerRef  = useRef(null);

  // Reset state when deactivated
  useEffect(() => {
    if (!active) {
      setDetection(null);
      setHandVisible(false);
    }
  }, [active]);

  /**
   * Called every frame by LandmarkDetector.
   * Accepts raw MediaPipe landmark array (21 points with .x .y .z).
   */
  const onLandmarks = useCallback((landmarks) => {
    // ── No hand ──────────────────────────────────────────
    if (!landmarks || !active) {
      // Debounce hand disappearance so small occlusions don't flicker
      if (!noHandTimerRef.current) {
        noHandTimerRef.current = setTimeout(() => {
          setHandVisible(false);
          noHandTimerRef.current = null;
        }, NO_HAND_TIMEOUT);
      }
      return;
    }

    // Hand is present — cancel the disappearance timer
    if (noHandTimerRef.current) {
      clearTimeout(noHandTimerRef.current);
      noHandTimerRef.current = null;
    }
    setHandVisible(true);

    // ── Match: rule-based first, then landmark ───────────
    const threshold  = (prefs.confidenceThreshold ?? 60) / 100;
    const normalized = normalizeLandmarks(landmarks);

    // 1. Try rule-based recognizer (instant, works for everyone)
    const ruleResult = normalized
      ? ruleBasedMatch(normalized, prefs.confidenceThreshold ?? 60)
      : null;

    // 2. Fall back to landmark similarity matching
    const result = ruleResult ?? matchGesture(landmarks, gestures, { threshold });

    if (!result) return;

    const now          = Date.now();
    const { id, time } = lastMatchRef.current;
    const isSame       = result.gesture_id === id;
    const cooldown     = isSame ? SAME_GESTURE_MS : DEBOUNCE_MS;

    if (now - time < cooldown) return;

    // ── New detection ─────────────────────────────────────
    lastMatchRef.current = { id: result.gesture_id, time: now };
    setDetection(result);
    onDetected?.(result);
  }, [active, gestures, prefs.confidenceThreshold, onDetected]);

  const clearDetection = useCallback(() => setDetection(null), []);

  return { detection, handVisible, onLandmarks, clearDetection };
}
