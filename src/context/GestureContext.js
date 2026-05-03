// src/context/GestureContext.js
// ─────────────────────────────────────────────────────────────
// Central store for gestures, user prefs, and usage tracking
// ─────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { ALL_DEFAULT_GESTURES } from '../data/defaultGestures';

const GestureContext = createContext(null);

const STORAGE_KEYS = {
  CUSTOM_GESTURES:  '@gestures:custom',
  USER_PREFS:       '@gestures:prefs',
  USAGE_COUNTS:     '@gestures:usage',
};

const DEFAULT_PREFS = {
  language: 'en',          // 'en' | 'hi'
  ttsEnabled: true,
  hapticFeedback: true,
  confidenceThreshold: 60, // 0–100, suppress detections below this
  cameraFacing: 'front',
  autoSpeak: true,
};

export function GestureProvider({ children }) {
  const [customGestures, setCustomGestures] = useState([]);
  const [prefs, setPrefs]                   = useState(DEFAULT_PREFS);
  const [usageCounts, setUsageCounts]       = useState({});
  const [ready, setReady]                   = useState(false);

  // ── Load from storage on mount ──────────────────────────
  useEffect(() => {
    (async () => {
      try {
        const [cg, pf, uc] = await Promise.all([
          AsyncStorage.getItem(STORAGE_KEYS.CUSTOM_GESTURES),
          AsyncStorage.getItem(STORAGE_KEYS.USER_PREFS),
          AsyncStorage.getItem(STORAGE_KEYS.USAGE_COUNTS),
        ]);
        if (cg) setCustomGestures(JSON.parse(cg));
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
    ...customGestures.map(g => ({ ...g, usage_count: usageCounts[g.gesture_id] ?? 0 })),
  ];

  // ── Add custom gesture ──────────────────────────────────
  const addGesture = useCallback(async (gesture) => {
    const updated = [...customGestures, gesture];
    await saveCustomGestures(updated);
  }, [customGestures, saveCustomGestures]);

  // ── Edit custom gesture label ───────────────────────────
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
    // clean up usage count
    const newCounts = { ...usageCounts };
    delete newCounts[gesture_id];
    setUsageCounts(newCounts);
    await AsyncStorage.setItem(STORAGE_KEYS.USAGE_COUNTS, JSON.stringify(newCounts));
  }, [customGestures, saveCustomGestures, usageCounts]);

  // ── Increment usage count (auto-learning) ──────────────
  const incrementUsage = useCallback(async (gesture_id) => {
    const newCounts = { ...usageCounts, [gesture_id]: (usageCounts[gesture_id] ?? 0) + 1 };
    setUsageCounts(newCounts);
    await AsyncStorage.setItem(STORAGE_KEYS.USAGE_COUNTS, JSON.stringify(newCounts));
  }, [usageCounts]);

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
