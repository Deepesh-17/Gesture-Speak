// src/screens/GestureListScreen.js
// ─────────────────────────────────────────────────────────────
// Searchable, sortable gesture library with:
//  - Filter tabs (All / Default / Custom)
//  - Search bar
//  - Sort by Name / Most Used / Recently Added
//  - Tap-to-detail, swipe-to-delete (custom only)
// ─────────────────────────────────────────────────────────────
import React, { useState, useMemo, useCallback } from 'react';
import {
  View, Text, ScrollView, FlatList, TouchableOpacity,
  StyleSheet, Alert, TextInput, Modal, ActivityIndicator,
} from 'react-native';
import { Ionicons }       from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView }       from 'expo-blur';
import { useGestures }    from '../context/GestureContext';
import useGestureLibrary  from '../hooks/useGestureLibrary';
import { useToast }       from '../components/Toast';
import {
  GlassCard, EmptyState, GradientButton,
} from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

const SORT_OPTIONS = [
  { key: 'name',       label: 'A–Z'       },
  { key: 'usage',      label: 'Most Used' },
  { key: 'created',    label: 'Newest'    },
];

export default function GestureListScreen({ navigation }) {
  const { allGestures, deleteGesture, importGestures } = useGestures();
  const { exportGestureLibrary, importGestureLibrary } = useGestureLibrary();
  const { showToast } = useToast();
  const [filter,  setFilter]  = useState('all');
  const [sort,    setSort]    = useState('name');
  const [query,   setQuery]   = useState('');
  const [focused, setFocused] = useState(false);

  // Import confirmation state
  const [importLoading,   setImportLoading]   = useState(false);
  const [importPending,   setImportPending]   = useState(null); // { gestures, count }
  const [showImportModal, setShowImportModal] = useState(false);

  const handleExport = async () => {
    try {
      await exportGestureLibrary();
    } catch (e) {
      showToast(e.message || 'Export failed', 'error');
    }
  };

  const handleImport = async () => {
    setImportLoading(true);
    try {
      const result = await importGestureLibrary();
      if (!result) return; // cancelled
      setImportPending(result);
      setShowImportModal(true);
    } catch (e) {
      showToast(e.message || 'Import failed', 'error');
    } finally {
      setImportLoading(false);
    }
  };

  const confirmImport = async () => {
    if (!importPending) return;
    setShowImportModal(false);
    const added = await importGestures(importPending.gestures);
    showToast(`✅ ${added} gesture${added !== 1 ? 's' : ''} imported!`, 'success');
    setImportPending(null);
  };

  // ── Filter + search + sort pipeline ─────────────────────
  const displayed = useMemo(() => {
    let list = allGestures;

    // Type filter
    if (filter === 'default') list = list.filter(g => g.type === 'default');
    if (filter === 'custom')  list = list.filter(g => g.type === 'custom');

    // Search
    if (query.trim()) {
      const q = query.toLowerCase();
      list = list.filter(g =>
        g.label.toLowerCase().includes(q) ||
        (g.hindi_label ?? '').toLowerCase().includes(q)
      );
    }

    // Sort
    list = [...list].sort((a, b) => {
      if (sort === 'usage')   return (b.usage_count ?? 0) - (a.usage_count ?? 0);
      if (sort === 'created') return (b.created_at ?? 0) - (a.created_at ?? 0);
      return a.label.localeCompare(b.label);
    });

    return list;
  }, [allGestures, filter, sort, query]);

  const handleDelete = gesture => {
    Alert.alert(
      'Delete Gesture',
      `Remove "${gesture.label}" from your library? This cannot be undone.`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => deleteGesture(gesture.gesture_id),
        },
      ]
    );
  };

  const FilterTab = ({ label, value, count }) => (
    <TouchableOpacity
      style={[styles.filterTab, filter === value && styles.filterTabActive]}
      onPress={() => setFilter(value)}
      activeOpacity={0.75}
    >
      <Text style={[styles.filterLabel, filter === value && styles.filterLabelActive]}>
        {label}
      </Text>
      {count !== undefined && (
        <View style={[styles.countBadge, filter === value && styles.countBadgeActive]}>
          <Text style={[styles.countText, filter === value && styles.countTextActive]}>
            {count}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );

  const defaultCount = allGestures.filter(g => g.type === 'default').length;
  const customCount  = allGestures.filter(g => g.type === 'custom').length;

  return (
    <View style={styles.container}>

      {/* ── Header ── */}
      <View style={styles.header}>
        <View>
          <Text style={styles.title}>Gesture Library</Text>
          <Text style={styles.subtitle}>{allGestures.length} gestures ready</Text>
        </View>
        <View style={styles.headerActions}>
          {/* Import */}
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={handleImport}
            disabled={importLoading}
          >
            {importLoading
              ? <ActivityIndicator size="small" color={Colors.primary} />
              : <Ionicons name="download-outline" size={20} color={Colors.primary} />
            }
          </TouchableOpacity>
          {/* Export */}
          <TouchableOpacity
            style={styles.headerBtn}
            onPress={handleExport}
          >
            <Ionicons name="share-outline" size={20} color={Colors.secondary} />
          </TouchableOpacity>
          {/* Add */}
          <TouchableOpacity
            style={styles.addBtn}
            onPress={() => navigation.navigate('AddGesture')}
            activeOpacity={0.8}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.addGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add" size={22} color={Colors.bg} />
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>

      {/* ── Search bar ── */}
      <View style={[styles.searchWrap, focused && styles.searchWrapFocused]}>
        <Ionicons
          name="search-outline"
          size={18}
          color={focused ? Colors.primary : Colors.textMuted}
          style={{ marginRight: 8 }}
        />
        <TextInput
          style={styles.searchInput}
          value={query}
          onChangeText={setQuery}
          placeholder="Search gestures…"
          placeholderTextColor={Colors.textMuted}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          returnKeyType="search"
          clearButtonMode="while-editing"
        />
        {query.length > 0 && (
          <TouchableOpacity onPress={() => setQuery('')}>
            <Ionicons name="close-circle" size={18} color={Colors.textMuted} />
          </TouchableOpacity>
        )}
      </View>

      {/* ── Filter tabs ── */}
      <View style={styles.filterRow}>
        <FilterTab label="All"     value="all"     count={allGestures.length} />
        <FilterTab label="Default" value="default" count={defaultCount} />
        <FilterTab label="Custom"  value="custom"  count={customCount} />
      </View>

      {/* ── Sort row ── */}
      <View style={styles.sortRow}>
        {SORT_OPTIONS.map(opt => (
          <TouchableOpacity
            key={opt.key}
            style={[styles.sortChip, sort === opt.key && styles.sortChipActive]}
            onPress={() => setSort(opt.key)}
            activeOpacity={0.75}
          >
            <Text style={[styles.sortLabel, sort === opt.key && styles.sortLabelActive]}>
              {sort === opt.key && '↑ '}{opt.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      {/* ── List ── */}
      <FlatList
        data={displayed}
        keyExtractor={g => g.gesture_id}
        style={styles.scroll}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        ListEmptyComponent={
          <EmptyState
            icon={query ? '🔍' : filter === 'custom' ? '✋' : '🤷'}
            title={
              query
                ? `No results for "${query}"`
                : filter === 'custom'
                ? 'No custom gestures yet'
                : 'No gestures found'
            }
            subtitle={
              query
                ? 'Try a different search term.'
                : filter === 'custom'
                ? 'Record your first custom gesture below.'
                : null
            }
            action={
              !query && filter !== 'default' && (
                <GradientButton
                  title="Add Custom Gesture"
                  icon="add-circle-outline"
                  onPress={() => navigation.navigate('AddGesture')}
                  style={{ marginTop: Spacing.lg }}
                />
              )
            }
          />
        }
        renderItem={({ item }) => (
          <GestureRow
            gesture={item}
            onPress={() => navigation.navigate('GestureDetail', { gestureId: item.gesture_id })}
            onEdit={() => navigation.navigate('EditGesture', { gesture: item })}
            onDelete={() => handleDelete(item)}
          />
        )}
        ListFooterComponent={<View style={{ height: 110 }} />}
      />

      {/* ── Import confirmation modal ── */}
      <Modal
        visible={showImportModal}
        transparent
        animationType="fade"
        onRequestClose={() => setShowImportModal(false)}
      >
        <View style={im.overlay}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={im.card}>
            <Text style={im.emoji}>📥</Text>
            <Text style={im.title}>Import Gestures</Text>
            <Text style={im.body}>
              {importPending?.count ?? 0} gesture{(importPending?.count ?? 0) !== 1 ? 's' : ''} found.
              Duplicates (same ID) will be skipped.
            </Text>
            <Text style={im.body}>
              Do you want to add them to your library?
            </Text>
            <View style={im.btnRow}>
              <TouchableOpacity
                style={im.cancelBtn}
                onPress={() => { setShowImportModal(false); setImportPending(null); }}
              >
                <Text style={im.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={im.confirmBtn} onPress={confirmImport}>
                <Text style={im.confirmText}>Import</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ─────────────────────────────────────────────────────────────
// GestureRow — single list item
// ─────────────────────────────────────────────────────────────
function GestureRow({ gesture, onPress, onEdit, onDelete }) {
  const isDefault = gesture.type === 'default';
  const usage     = gesture.usage_count ?? 0;

  return (
    <TouchableOpacity onPress={onPress} activeOpacity={0.75}>
      <GlassCard style={styles.row}>

        {/* Emoji */}
        <View style={styles.emojiCell}>
          <Text style={styles.emoji}>{gesture.emoji ?? '🖐️'}</Text>
        </View>

        {/* Labels */}
        <View style={styles.infoCell}>
          <View style={styles.labelRow}>
            <Text style={styles.rowLabel} numberOfLines={1}>{gesture.label}</Text>
            {isDefault && (
              <View style={styles.defaultPill}>
                <Text style={styles.defaultPillText}>BUILT-IN</Text>
              </View>
            )}
          </View>
          {gesture.hindi_label && (
            <Text style={styles.hindiLabel} numberOfLines={1}>{gesture.hindi_label}</Text>
          )}
          <View style={styles.usageRow}>
            <Ionicons name="flash-outline" size={11} color={Colors.textMuted} />
            <Text style={styles.usageText}>{usage} use{usage !== 1 ? 's' : ''}</Text>
          </View>
        </View>

        {/* Right: usage bar + actions */}
        <View style={styles.rightCell}>
          {!isDefault && (
            <View style={styles.rowActions}>
              <TouchableOpacity style={styles.actionBtn} onPress={onEdit} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="pencil-outline" size={15} color={Colors.primary} />
              </TouchableOpacity>
              <TouchableOpacity style={[styles.actionBtn, styles.deleteBtn]} onPress={onDelete} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Ionicons name="trash-outline" size={15} color={Colors.error} />
              </TouchableOpacity>
            </View>
          )}
          <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} style={{ marginTop: isDefault ? 0 : 6 }} />
        </View>
      </GlassCard>

      {/* Usage bar under each card */}
      {usage > 0 && (
        <View style={styles.usageBar}>
          <View style={[styles.usageBarFill, { width: `${Math.min(usage / 50, 1) * 100}%` }]} />
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, paddingTop: 58, paddingBottom: Spacing.md,
    borderBottomWidth: 1, borderBottomColor: Colors.border,
  },
  title:         { ...Typography.h1 },
  subtitle:      { ...Typography.bodyS, marginTop: 2 },
  headerActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  headerBtn: {
    width: 38, height: 38, borderRadius: 12,
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  addBtn:  { borderRadius: 14, overflow: 'hidden' },
  addGrad: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center' },

  searchWrap: {
    flexDirection: 'row', alignItems: 'center',
    marginHorizontal: Spacing.lg, marginVertical: Spacing.sm,
    backgroundColor: Colors.bgInput, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.sm, paddingVertical: 10,
  },
  searchWrapFocused: { borderColor: Colors.primary },
  searchInput: {
    flex: 1, color: Colors.textPrimary,
    fontSize: 15, paddingVertical: 0,
  },

  filterRow: {
    flexDirection: 'row', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm,
  },
  filterTab: {
    flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    paddingVertical: 8, borderRadius: Radii.round,
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    gap: 5,
  },
  filterTabActive: { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  filterLabel:     { ...Typography.labelM },
  filterLabelActive: { color: Colors.primary, fontWeight: '700' },
  countBadge: {
    backgroundColor: Colors.bgElevated, borderRadius: Radii.round,
    paddingHorizontal: 6, paddingVertical: 1, minWidth: 20, alignItems: 'center',
  },
  countBadgeActive: { backgroundColor: Colors.primary },
  countText:       { ...Typography.labelXS, color: Colors.textMuted },
  countTextActive: { color: Colors.bg },

  sortRow: {
    paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm, paddingTop: Spacing.xs,
    gap: 8, flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap',
  },
  sortChip: {
    paddingHorizontal: 14, paddingVertical: 6, borderRadius: Radii.round,
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
  },
  sortChipActive: { backgroundColor: Colors.secondaryGlow, borderColor: Colors.secondary + '60' },
  sortLabel:      { ...Typography.labelM },
  sortLabelActive: { color: Colors.secondary, fontWeight: '700' },

  scroll:      { flex: 1 },
  listContent: { paddingHorizontal: Spacing.lg, paddingTop: Spacing.xs },

  row: {
    flexDirection: 'row', alignItems: 'center',
    marginBottom: 2, padding: Spacing.sm, gap: Spacing.sm,
  },
  emojiCell: {
    width: 50, height: 50, borderRadius: 14,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji:    { fontSize: 26 },
  infoCell: { flex: 1, overflow: 'hidden' },
  labelRow: { flexDirection: 'row', alignItems: 'center', gap: 7, flexWrap: 'wrap' },
  rowLabel: { ...Typography.h3, flexShrink: 1 },
  hindiLabel: { ...Typography.bodyS, color: Colors.primary, marginTop: 1 },
  usageRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 3 },
  usageText: { ...Typography.labelXS },

  defaultPill: {
    backgroundColor: Colors.secondaryGlow, borderRadius: Radii.round,
    paddingHorizontal: 6, paddingVertical: 2,
    borderWidth: 1, borderColor: Colors.secondary + '40',
  },
  defaultPillText: { ...Typography.labelXS, color: Colors.secondary },

  rightCell:   { alignItems: 'flex-end', gap: 4 },
  rowActions:  { flexDirection: 'row', gap: 4 },
  actionBtn: {
    width: 30, height: 30, borderRadius: 9,
    backgroundColor: Colors.bgElevated,
    alignItems: 'center', justifyContent: 'center',
  },
  deleteBtn: { backgroundColor: Colors.errorGlow },

  usageBar:     { height: 2, marginHorizontal: Spacing.md, marginBottom: Spacing.sm, backgroundColor: Colors.border, borderRadius: 1 },
  usageBarFill: { height: '100%', backgroundColor: Colors.primary + '70', borderRadius: 1 },
});

// Import confirmation modal styles
const im = StyleSheet.create({
  overlay: {
    flex: 1, alignItems: 'center', justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.7)', padding: 32,
  },
  card: {
    backgroundColor: '#12121A', borderRadius: 24,
    borderWidth: 1, borderColor: 'rgba(255,255,255,0.08)',
    padding: 28, alignItems: 'center', width: '100%',
  },
  emoji:  { fontSize: 44, marginBottom: 12 },
  title:  { ...Typography.h2, marginBottom: 10, textAlign: 'center' },
  body:   { ...Typography.bodyM, textAlign: 'center', marginBottom: 6 },
  btnRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.lg, width: '100%' },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: Radii.round,
    backgroundColor: Colors.bgElevated, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelText:  { ...Typography.h3, color: Colors.textSecondary },
  confirmBtn: {
    flex: 2, paddingVertical: 14, borderRadius: Radii.round,
    backgroundColor: Colors.primary, alignItems: 'center',
  },
  confirmText: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },
});
