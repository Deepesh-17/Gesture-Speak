// src/hooks/useGestureLibrary.js
// ─────────────────────────────────────────────────────────────
// Convenience hook: GestureContext + search/sort/filter + export/import.
//
// Usage:
//   const {
//     gestures, query, setQuery, filter, setFilter,
//     sort, setSort, stats,
//     exportGestureLibrary, importGestureLibrary,
//   } = useGestureLibrary();
// ─────────────────────────────────────────────────────────────
import { useState, useMemo } from 'react';
import * as FileSystem      from 'expo-file-system';
import * as Sharing         from 'expo-sharing';
import * as DocumentPicker  from 'expo-document-picker';
import * as Crypto          from 'expo-crypto';
import { useGestures }      from '../context/GestureContext';

export const FILTER_ALL     = 'all';
export const FILTER_DEFAULT = 'default';
export const FILTER_CUSTOM  = 'custom';

export const SORT_NAME    = 'name';
export const SORT_USAGE   = 'usage';
export const SORT_CREATED = 'created';

export default function useGestureLibrary() {
  const ctx = useGestures();
  const { allGestures, customGestures } = ctx;

  const [query,  setQuery]  = useState('');
  const [filter, setFilter] = useState(FILTER_ALL);
  const [sort,   setSort]   = useState(SORT_NAME);

  // ── Filtered + sorted list ───────────────────────────────
  const gestures = useMemo(() => {
    let list = allGestures;

    if (filter === FILTER_DEFAULT) list = list.filter(g => g.type === 'default');
    if (filter === FILTER_CUSTOM)  list = list.filter(g => g.type === 'custom');

    if (query.trim()) {
      const q = query.trim().toLowerCase();
      list = list.filter(g =>
        g.label.toLowerCase().includes(q) ||
        (g.hindi_label ?? '').toLowerCase().includes(q) ||
        (g.emoji ?? '').includes(q)
      );
    }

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

  // ── Export ───────────────────────────────────────────────
  /**
   * Exports all custom gestures to a .gslib file (JSON with checksum).
   * Shares via the native share sheet.
   */
  const exportGestureLibrary = async () => {
    if (customGestures.length === 0) {
      throw new Error('No custom gestures to export.');
    }

    const payload = {
      version: 1,
      exported_at: new Date().toISOString(),
      gestures: customGestures,
    };
    const payloadJson = JSON.stringify(payload, null, 2);

    const checksum = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      payloadJson
    );

    const bundle = JSON.stringify({ checksum, payload: payloadJson });
    const fileUri = `${FileSystem.cacheDirectory}gesturespeak-export.gslib`;
    await FileSystem.writeAsStringAsync(fileUri, bundle, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    await Sharing.shareAsync(fileUri, {
      mimeType: 'application/json',
      dialogTitle: 'Export GestureSpeak Library',
      UTI: 'public.json',
    });
  };

  // ── Import ───────────────────────────────────────────────
  /**
   * Opens the document picker, validates checksum, and returns the
   * gesture array. Caller is responsible for merging into the library
   * via GestureContext.importGestures().
   *
   * @returns {{ gestures: Array, count: number } | null}  null if cancelled
   * @throws {Error} if file is corrupt or checksum fails
   */
  const importGestureLibrary = async () => {
    const result = await DocumentPicker.getDocumentAsync({
      type: '*/*',
      copyToCacheDirectory: true,
    });

    if (result.canceled || !result.assets?.[0]) return null;

    const raw = await FileSystem.readAsStringAsync(result.assets[0].uri, {
      encoding: FileSystem.EncodingType.UTF8,
    });

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch {
      throw new Error('Invalid file format. Please select a valid .gslib file.');
    }

    const { checksum, payload } = parsed;
    if (!checksum || !payload) {
      throw new Error('File is missing required fields.');
    }

    const computed = await Crypto.digestStringAsync(
      Crypto.CryptoDigestAlgorithm.SHA256,
      payload
    );
    if (computed !== checksum) {
      throw new Error('Checksum mismatch — file may be corrupted or tampered with.');
    }

    const { gestures: importedGestures } = JSON.parse(payload);
    if (!Array.isArray(importedGestures)) {
      throw new Error('Invalid gesture data in file.');
    }

    return { gestures: importedGestures, count: importedGestures.length };
  };

  return {
    ...ctx,
    gestures,
    query,  setQuery,
    filter, setFilter,
    sort,   setSort,
    stats,
    clearSearch: () => { setQuery(''); setFilter(FILTER_ALL); setSort(SORT_NAME); },
    exportGestureLibrary,
    importGestureLibrary,
  };
}
