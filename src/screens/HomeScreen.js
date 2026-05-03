// src/screens/HomeScreen.js — v2
// ─────────────────────────────────────────────────────────────
// Rich dashboard:
//   - Personalized greeting
//   - Quick-start CTA banner
//   - Stats row (total / custom / sessions)
//   - Quick actions grid
//   - Top gesture cards (horizontal scroll)
//   - Recent detections placeholder
// ─────────────────────────────────────────────────────────────
import React from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Dimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons }       from '@expo/vector-icons';
import { useAuth }        from '../context/AuthContext';
import { useGestures }    from '../context/GestureContext';
import useSessionCount    from '../hooks/useSessionCount';
import { GlassCard, SectionHeader } from '../components/UI';
import GestureCard        from '../components/GestureCard';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
  const { user }                                      = useAuth();
  const { allGestures, customGestures, prefs }        = useGestures();
  const { sessionCount }                              = useSessionCount();

  const firstName = (user?.displayName ?? '').split(' ')[0] || 'there';

  const topGestures = [...allGestures]
    .sort((a, b) => (b.usage_count ?? 0) - (a.usage_count ?? 0))
    .slice(0, 6);

  const totalUses = allGestures.reduce((s, g) => s + (g.usage_count ?? 0), 0);

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // ── Sub-components ───────────────────────────────────────
  const QuickAction = ({ icon, label, sublabel, color, onPress }) => (
    <TouchableOpacity style={styles.qa} onPress={onPress} activeOpacity={0.78}>
      <GlassCard style={[styles.qaCard, { borderColor: color + '30' }]}>
        <View style={[styles.qaIcon, { backgroundColor: color + '18', borderColor: color + '30' }]}>
          <Ionicons name={icon} size={20} color={color} />
        </View>
        <Text style={styles.qaLabel}>{label}</Text>
        {sublabel && <Text style={styles.qaSub}>{sublabel}</Text>}
      </GlassCard>
    </TouchableOpacity>
  );

  const StatPill = ({ value, label, color }) => (
    <GlassCard style={styles.statPill}>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </GlassCard>
  );

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {/* ── Top greeting ── */}
      <View style={styles.topRow}>
        <View style={styles.greetingBlock}>
          <Text style={styles.greeting}>{greeting},</Text>
          <Text style={styles.name}>{firstName} 👋</Text>
        </View>
        <TouchableOpacity
          onPress={() => navigation.navigate('Settings')}
          activeOpacity={0.8}
        >
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            style={styles.avatar}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarText}>
              {firstName[0]?.toUpperCase() ?? '?'}
            </Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>

      {/* ── Hero start-detection banner ── */}
      <TouchableOpacity
        onPress={() => navigation.navigate('Camera')}
        activeOpacity={0.9}
        style={styles.heroWrap}
      >
        <LinearGradient
          colors={['#00B8CC', Colors.secondary]}
          style={styles.hero}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        >
          {/* Background decorative circles */}
          <View style={styles.heroCircle1} />
          <View style={styles.heroCircle2} />

          <View style={styles.heroLeft}>
            <Text style={styles.heroTag}>LIVE DETECTION</Text>
            <Text style={styles.heroTitle}>Start Gesturing</Text>
            <Text style={styles.heroSub}>Point camera at your hand</Text>
          </View>
          <View style={styles.heroRight}>
            <Text style={styles.heroEmoji}>🤟</Text>
            <View style={styles.heroArrow}>
              <Ionicons name="arrow-forward" size={18} color={Colors.bg} />
            </View>
          </View>
        </LinearGradient>
      </TouchableOpacity>

      {/* ── Stats row ── */}
      <View style={styles.statsRow}>
        <StatPill value={allGestures.length} label="Gestures"  color={Colors.primary}   />
        <StatPill value={customGestures.length} label="Custom" color={Colors.secondary}  />
        <StatPill value={totalUses}          label="Total Uses" color={Colors.success}    />
        <StatPill value={sessionCount}       label="Sessions"   color={Colors.warning}   />
      </View>

      {/* ── Quick actions ── */}
      <SectionHeader title="Quick Actions" style={styles.section} />
      <View style={styles.qaGrid}>
        <QuickAction
          icon="camera"
          label="Detect"
          sublabel="Live camera"
          color={Colors.primary}
          onPress={() => navigation.navigate('Camera')}
        />
        <QuickAction
          icon="add-circle"
          label="New Gesture"
          sublabel="Record yours"
          color={Colors.secondary}
          onPress={() => navigation.navigate('Gestures', { screen: 'AddGesture' })}
        />
        <QuickAction
          icon="list"
          label="Library"
          sublabel={`${allGestures.length} total`}
          color={Colors.success}
          onPress={() => navigation.navigate('Gestures')}
        />
        <QuickAction
          icon="settings"
          label="Settings"
          sublabel={prefs.language === 'hi' ? 'Hindi' : 'English'}
          color={Colors.warning}
          onPress={() => navigation.navigate('Settings')}
        />
      </View>

      {/* ── Top gestures horizontal scroll ── */}
      {topGestures.length > 0 && (
        <>
          <SectionHeader
            title="Most Used"
            style={styles.section}
            right={
              <TouchableOpacity onPress={() => navigation.navigate('Gestures')}>
                <Text style={styles.seeAll}>See all →</Text>
              </TouchableOpacity>
            }
          />
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.cardsScroll}
          >
            {topGestures.map(g => (
              <GestureCard
                key={g.gesture_id}
                gesture={g}
                style={{ width: 110, marginRight: Spacing.sm }}
                onPress={() =>
                  navigation.navigate('Gestures', {
                    screen: 'GestureDetail',
                    params: { gestureId: g.gesture_id },
                  })
                }
              />
            ))}
          </ScrollView>
        </>
      )}

      {/* ── Language reminder if not set ── */}
      {prefs.language === 'en' && sessionCount > 2 && (
        <GlassCard style={styles.tipCard}>
          <View style={styles.tipRow}>
            <Text style={styles.tipEmoji}>🇮🇳</Text>
            <View style={styles.tipText}>
              <Text style={styles.tipTitle}>Hindi support available</Text>
              <Text style={styles.tipSub}>Switch TTS to Hindi in Settings</Text>
            </View>
            <TouchableOpacity
              onPress={() => navigation.navigate('Settings')}
              style={styles.tipBtn}
            >
              <Text style={styles.tipBtnText}>Go →</Text>
            </TouchableOpacity>
          </View>
        </GlassCard>
      )}

      {/* ── Empty state for brand new user ── */}
      {customGestures.length === 0 && (
        <GlassCard style={styles.emptyPrompt}>
          <Text style={styles.emptyEmoji}>✋</Text>
          <Text style={styles.emptyTitle}>No custom gestures yet</Text>
          <Text style={styles.emptySub}>
            Record gestures that mean something to you — any hand pose, any label.
          </Text>
          <TouchableOpacity
            style={styles.emptyBtn}
            onPress={() => navigation.navigate('Gestures', { screen: 'AddGesture' })}
          >
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.emptyBtnGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Ionicons name="add" size={16} color={Colors.bg} />
              <Text style={styles.emptyBtnText}>Add Your First Gesture</Text>
            </LinearGradient>
          </TouchableOpacity>
        </GlassCard>
      )}

      <View style={{ height: 110 }} />
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll:  { flex: 1, backgroundColor: Colors.bg },
  content: { paddingTop: 60 },

  topRow: {
    flexDirection: 'row', alignItems: 'flex-start',
    justifyContent: 'space-between',
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.lg,
  },
  greetingBlock: {},
  greeting: { ...Typography.bodyM },
  name:     { ...Typography.displayL, marginTop: 2 },
  avatar: {
    width: 46, height: 46, borderRadius: 23,
    alignItems: 'center', justifyContent: 'center',
  },
  avatarText: { fontSize: 20, fontWeight: '700', color: Colors.bg },

  heroWrap: {
    marginHorizontal: Spacing.lg, marginBottom: Spacing.lg,
    borderRadius: Radii.xl, overflow: 'hidden',
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35, shadowRadius: 16, elevation: 10,
  },
  hero: {
    flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between',
    padding: Spacing.lg, borderRadius: Radii.xl,
    overflow: 'hidden',
  },
  heroCircle1: {
    position: 'absolute', width: 160, height: 160,
    borderRadius: 80, backgroundColor: 'rgba(255,255,255,0.06)',
    top: -50, right: -20,
  },
  heroCircle2: {
    position: 'absolute', width: 100, height: 100,
    borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.04)',
    bottom: -30, left: 40,
  },
  heroLeft:  { flex: 1 },
  heroTag:   { ...Typography.labelXS, color: Colors.bg + 'BB', letterSpacing: 2, marginBottom: 4 },
  heroTitle: { fontSize: 22, fontWeight: '800', color: Colors.bg, letterSpacing: -0.5 },
  heroSub:   { fontSize: 13, color: Colors.bg + 'BB', marginTop: 3 },
  heroRight: { alignItems: 'center', gap: 8 },
  heroEmoji: { fontSize: 48 },
  heroArrow: {
    width: 32, height: 32, borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center', justifyContent: 'center',
  },

  statsRow: {
    flexDirection: 'row', gap: Spacing.sm,
    paddingHorizontal: Spacing.lg, marginBottom: Spacing.sm,
  },
  statPill:  { flex: 1, alignItems: 'center', paddingVertical: Spacing.sm, padding: 0 },
  statValue: { ...Typography.h2, fontWeight: '800' },
  statLabel: { ...Typography.labelXS, marginTop: 2 },

  section: { paddingHorizontal: Spacing.lg, marginTop: Spacing.md, marginBottom: 10 },
  seeAll:  { ...Typography.bodyS, color: Colors.primary },

  qaGrid: {
    flexDirection: 'row', flexWrap: 'wrap',
    paddingHorizontal: Spacing.lg, gap: Spacing.sm,
    marginBottom: Spacing.sm,
  },
  qa:     { width: (width - Spacing.lg * 2 - Spacing.sm) / 2 },
  qaCard: { padding: Spacing.md, gap: 6 },
  qaIcon: {
    width: 40, height: 40, borderRadius: 12, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center', marginBottom: 2,
  },
  qaLabel: { ...Typography.h3, fontSize: 14 },
  qaSub:   { ...Typography.labelXS },

  cardsScroll: { paddingHorizontal: Spacing.lg, paddingBottom: Spacing.sm },

  tipCard: { marginHorizontal: Spacing.lg, marginTop: Spacing.md, padding: Spacing.sm },
  tipRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm },
  tipEmoji: { fontSize: 28 },
  tipText: { flex: 1 },
  tipTitle: { ...Typography.h3, fontSize: 13 },
  tipSub:   { ...Typography.bodyS },
  tipBtn:   { padding: 6 },
  tipBtnText: { ...Typography.bodyS, color: Colors.primary, fontWeight: '700' },

  emptyPrompt: {
    marginHorizontal: Spacing.lg, marginTop: Spacing.lg,
    alignItems: 'center', padding: Spacing.xl,
  },
  emptyEmoji: { fontSize: 56, marginBottom: Spacing.md },
  emptyTitle: { ...Typography.h2, textAlign: 'center', marginBottom: 8 },
  emptySub:   { ...Typography.bodyM, textAlign: 'center', marginBottom: Spacing.xl },
  emptyBtn:   { borderRadius: Radii.round, overflow: 'hidden', width: '100%' },
  emptyBtnGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 8, paddingVertical: 14,
  },
  emptyBtnText: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },
});
