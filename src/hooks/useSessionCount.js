// src/hooks/useSessionCount.js
// ─────────────────────────────────────────────────────────────
// Reads the lifetime session counter from storage.
// Useful for: showing "Pro tips" after N sessions, analytics.
// ─────────────────────────────────────────────────────────────
import { useState, useEffect } from 'react';
import { getItem, STORAGE_KEYS } from '../utils/storage';

export default function useSessionCount() {
  const [sessionCount, setSessionCount] = useState(0);
  const [loading, setLoading]           = useState(true);

  useEffect(() => {
    (async () => {
      const { data } = await getItem(STORAGE_KEYS.SESSION_COUNT);
      setSessionCount(typeof data === 'number' ? data : 0);
      setLoading(false);
    })();
  }, []);

  return { sessionCount, loading };
}
