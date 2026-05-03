// src/hooks/useOnboarding.js
// ─────────────────────────────────────────────────────────────
// Tracks whether the user has completed onboarding.
// Persists to AsyncStorage so it only shows once.
// ─────────────────────────────────────────────────────────────
import { useState, useEffect, useCallback } from 'react';
import { getItem, setItem, STORAGE_KEYS } from '../utils/storage';

export default function useOnboarding() {
  const [onboardingDone, setOnboardingDone] = useState(null); // null = loading
  const [loading, setLoading]               = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await getItem(STORAGE_KEYS.ONBOARDING_DONE);
      setOnboardingDone(!!data);
      setLoading(false);
    })();
  }, []);

  const completeOnboarding = useCallback(async () => {
    await setItem(STORAGE_KEYS.ONBOARDING_DONE, true);
    setOnboardingDone(true);
  }, []);

  const resetOnboarding = useCallback(async () => {
    await setItem(STORAGE_KEYS.ONBOARDING_DONE, false);
    setOnboardingDone(false);
  }, []);

  return {
    loading,
    onboardingDone,
    completeOnboarding,
    resetOnboarding,
    shouldShowOnboarding: !loading && !onboardingDone,
  };
}
