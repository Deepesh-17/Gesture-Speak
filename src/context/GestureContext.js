// src/context/GestureContext.js
// ─────────────────────────────────────────────────────────────
// Central store for gestures, user prefs, and usage tracking.
// v2: adds schema versioning + gesture migration + calibration.
// ─────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_DEFAULT_GESTURES } from '../data/defaultGestures';

const GestureContext = createContext(null);

// ── Schema version ────────────────────────────────────────────
const SCHEMA_VERSION = 1;

/**
 * Migrate a single gesture from any older schema version to current.
 * Add new `if (version < N)` blocks here for future migrations.
 */
const migrateGesture = (gesture) => {
  const version = gesture.schema_version ?? 0;
  let g = { ...gesture };

  if (version < 1) {
    // v0 → v1: landmark_data must be a flat array of 63 numbers.
    // Some v0 builds stored nested arrays — flatten them.
    if (Array.isArray(g.landmark_data?.[0])) {
      g.landmark_data = g.landmark_data.flat();
    }
    g.schema_version = 1;
  }

  // Future: if (version < 2) { ... g.schema_version = 2; }

  return g;
};

const STORAGE_KEYS = {
  CUSTOM_GESTURES: '@gestures:custom',
  USER_PREFS:      '@gestures:prefs',
  USAGE_COUNTS:    '@gestures:usage',
};

const DEFAULT_PREFS = {
  language: 'en',
  ttsEnabled: true,
  hapticFeedback: true,
  confidenceThreshold: 60,
  cameraFacing: 'front',
  autoSpeak: true,
};

export function GestureProvider({ children }) {
  const [customGestures, setCustomGestures] = useState([]);
  const [prefs,          setPrefs]          = useState(DEFAULT_PREFS);
  const [usageCounts,    setUsageCounts]    = useState({});
  const [ready,          setReady]          = useState(false);

  // ── Load from storage on mount ──────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const [cg, pf, uc] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_GESTURES),
          AsyncStorage.getItem(STORAGE_KEYS.USER_PREFS),
          AsyncStorage.getItem(STORAGE_KEYS.USAGE_COUNTS),
        ]);
        if (cg) {
          const raw      = JSON.parse(cg);
          const migrated = raw.map(migrateGesture);
          setCustomGestures(migrated);
        }
        if (pf) setPrefs(p => ({ ...p, ...JSON.parse(pf) }));
        if (uc) setUsageCounts(JSON.parse(uc));
      } catch (e) {
        console.warn('GestureContext load error:', e);
      } finally {
        setReady(true);
      }
    })();
  }, []);

  // ── Persist custom gestures ─────────────────────────────
  const saveCustomGestures = useCallback(async (list) => {
    setCustomGestures(list);
    await AsyncStorage.setItem(STORAGE_KEYS.CUSTOM_GESTURES, JSON.stringify(list));
  }, []);

  // ── All gestures (default + custom) ────────────────────
  const allGestures = [
    ...ALL_DEFAULT_GESTURES.map(g => ({ ...g, usage_count: usageCounts[g.gesture_id] ?? 0 })),
    ...customGestures.map(g     => ({ ...g, usage_count: usageCounts[g.gesture_id] ?? 0 })),
  ];

  // ── Add custom gesture ──────────────────────────────────
  const addGesture = useCallback(async (gesture) => {
    const gestureToSave = { ...gesture, schema_version: SCHEMA_VERSION };
    const updated = [...customGestures, gestureToSave];
    await saveCustomGestures(updated);
  }, [customGestures, saveCustomGestures]);

  // ── Edit custom gesture ─────────────────────────────────
  const editGesture = useCallback(async (gesture_id, updates) => {
    const updated = customGestures.map(g =>
      g.gesture_id === gesture_id ? { ...g, ...updates } : g
    );
    await saveCustomGestures(updated);
  }, [customGestures, saveCustomGestures]);

  // ── Delete custom gesture ───────────────────────────────
  const deleteGesture = useCallback(async (gesture_id) => {
    const updated = customGestures.filter(g => g.gesture_id !== gesture_id);
    await saveCustomGestures(updated);
    const newCounts = { ...usageCounts };
    delete newCounts[gesture_id];
    setUsageCounts(newCounts);
    await AsyncStorage.setItem(STORAGE_KEYS.USAGE_COUNTS, JSON.stringify(newCounts));
  }, [customGestures, saveCustomGestures, usageCounts]);

  // ── Increment usage count ───────────────────────────────
  const incrementUsage = useCallback(async (gesture_id) => {
    const newCounts = { ...usageCounts, [gesture_id]: (usageCounts[gesture_id] ?? 0) + 1 };
    setUsageCounts(newCounts);
    await AsyncStorage.setItem(STORAGE_KEYS.USAGE_COUNTS, JSON.stringify(newCounts));
  }, [usageCounts]);

  // ── Update gesture calibration (Phase 4.2) ─────────────
  const updateGestureCalibration = useCallback(async (gesture_id, calibration) => {
    const updated = customGestures.map(g =>
      g.gesture_id === gesture_id ? { ...g, calibration } : g
    );
    await saveCustomGestures(updated);
  }, [customGestures, saveCustomGestures]);

  // ── Import gestures (merge, skip duplicates) ────────────
  const importGestures = useCallback(async (incoming) => {
    const existingIds = new Set(customGestures.map(g => g.gesture_id));
    const toAdd = incoming
      .filter(g => !existingIds.has(g.gesture_id))
      .map(g => ({ ...migrateGesture(g), schema_version: SCHEMA_VERSION }));
    if (toAdd.length === 0) return 0;
    const updated = [...customGestures, ...toAdd];
    await saveCustomGestures(updated);
    return toAdd.length;
  }, [customGestures, saveCustomGestures]);

  // ── Update preferences ──────────────────────────────────
  const updatePrefs = useCallback(async (updates) => {
    const newPrefs = { ...prefs, ...updates };
    setPrefs(newPrefs);
    await AsyncStorage.setItem(STORAGE_KEYS.USER_PREFS, JSON.stringify(newPrefs));
  }, [prefs]);

  return (
    <GestureContext.Provider value={{
      ready,
      allGestures,
      customGestures,
      defaultGestures: ALL_DEFAULT_GESTURES,
      prefs,
      usageCounts,
      addGesture,
      editGesture,
      deleteGesture,
      incrementUsage,
      updatePrefs,
      updateGestureCalibration,
      importGestures,
    }}>
      {children}
    </GestureContext.Provider>
  );
}

export const useGestures = () => {
  const ctx = useContext(GestureContext);
  if (!ctx) throw new Error('useGestures must be used within GestureProvider');
  return ctx;
};
