// src/hooks/useGestureLibrary.js
// ─────────────────────────────────────────────────────────────
// Convenience hook that combines GestureContext with search,
// sort, and filter logic so screens stay lean.
//
// Usage:
//   const {
//     gestures, query, setQuery, filter, setFilter,
//     sort, setSort, stats
//   } = useGestureLibrary();
// ─────────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import { useGestures } from '../context/GestureContext';

export const FILTER_ALL     = 'all';
export const FILTER_DEFAULT = 'default';
export const FILTER_CUSTOM  = 'custom';

export const SORT_NAME    = 'name';
export const SORT_USAGE   = 'usage';
export const SORT_CREATED = 'created';

export default function useGestureLibrary() {
  const ctx = useGestures();
  const { allGestures } = ctx;

  const [query,  setQuery]  = useState('');
  const [filter, setFilter] = useState(FILTER_ALL);
  const [sort,   setSort]   = useState(SORT_NAME);

  // ── Filtered + sorted list ───────────────────────────────
  const gestures = useMemo(() => {
    let list = allGestures;

    // Type filter
    if (filter === FILTER_DEFAULT) list = list.filter(g => g.type === 'default');
    if (filter === FILTER_CUSTOM)  list = list.filter(g => g.type === 'custom');

    // Search (label + hindi_label)
    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(g =>
        g.label.toLowerCase().includes(q) ||
        (g.hindi_label ?? '').toLowerCase().includes(q) ||
        (g.emoji ?? '').includes(q)
      );
    }

    // Sort
    const sorted = [...list];
    if (sort === SORT_USAGE) {
      sorted.sort((a, b) => (b.usage_count ?? 0) - (a.usage_count ?? 0));
    } else if (sort === SORT_CREATED) {
      sorted.sort((a, b) => (b.created_at ?? 0) - (a.created_at ?? 0));
    } else {
      sorted.sort((a, b) => a.label.localeCompare(b.label));
    }

    return sorted;
  }, [allGestures, filter, sort, query]);

  // ── Stats ────────────────────────────────────────────────
  const stats = useMemo(() => ({
    total:      allGestures.length,
    defaults:   allGestures.filter(g => g.type === 'default').length,
    custom:     allGestures.filter(g => g.type === 'custom').length,
    totalUses:  allGestures.reduce((s, g) => s + (g.usage_count ?? 0), 0),
    topGesture: [...allGestures].sort((a, b) =>
      (b.usage_count ?? 0) - (a.usage_count ?? 0)
    )[0] ?? null,
  }), [allGestures]);

  return {
    ...ctx,
    // filtered/sorted list
    gestures,
    // search & filter state
    query,  setQuery,
    filter, setFilter,
    sort,   setSort,
    // summary stats
    stats,
    // helpers
    clearSearch: () => { setQuery(''); setFilter(FILTER_ALL); setSort(SORT_NAME); },
  };
}
