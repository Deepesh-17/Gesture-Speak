// src/screens/GestureDetailScreen.js
// ─────────────────────────────────────────────────────────────
// Shows full detail for a single gesture:
//   - Label, emoji, type badge
//   - Usage stats + history bar
//   - Live "test" mode: point camera at hand and see match score
//   - Edit / delete controls
// ─────────────────────────────────────────────────────────────
import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, ScrollView,
  TouchableOpacity, Dimensions, Alert, Animated,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import { Ionicons } from '@expo/vector-icons';

import { useGestures }        from '../context/GestureContext';
import { matchGesture, getConfidenceColor } from '../engine/gestureEngine';
import LandmarkDetector       from '../components/LandmarkDetector';
import LandmarkOverlay        from '../components/LandmarkOverlay';
import { GlassCard, TopBar, GradientButton, GhostButton, ConfidenceBadge } from '../components/UI';
import ConfidenceMeter from '../components/ConfidenceMeter';
import { useToast } from '../components/Toast';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

const { width } = Dimensions.get('window');
const TEST_VIEW_H = 260;

export default function GestureDetailScreen({ navigation, route }) {
  const { gestureId } = route.params;
  const { allGestures, deleteGesture } = useGestures();
  const { showToast } = useToast();
  const gesture = allGestures.find(g => g.gesture_id === gestureId);

  const [permission] = useCameraPermissions();
  const [testMode, setTestMode]       = useState(false);
  const [liveScore, setLiveScore]     = useState(null);
  const [liveLandmarks, setLiveLandmarks] = useState(null);
  const [cameraSize, setCameraSize]   = useState({ width: width - 32, height: TEST_VIEW_H });

  const cameraRef = useRef(null);
  const pulseAnim = useRef(new Animated.Value(1)).current;

  if (!gesture) {
    return (
      <View style={[styles.container, { alignItems: 'center', justifyContent: 'center' }]}>
        <Text style={Typography.h2}>Gesture not found</Text>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={{ color: Colors.primary, marginTop: Spacing.md }}>Go back</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const isDefault = gesture.type === 'default';

  // Live test: match against THIS gesture only
  const handleLandmarks = useCallback((landmarks) => {
    setLiveLandmarks(landmarks);
    if (!landmarks) { setLiveScore(null); return; }

    const result = matchGesture(landmarks, [gesture], { threshold: 0 });
    if (result) {
      setLiveScore(result.confidence);
      // Pulse the score on high confidence
      if (result.confidence >= 80) {
        Animated.sequence([
          Animated.timing(pulseAnim, { toValue: 1.05, duration: 150, useNativeDriver: true }),
          Animated.timing(pulseAnim, { toValue: 1,    duration: 150, useNativeDriver: true }),
        ]).start();
      }
    } else {
      setLiveScore(0);
    }
  }, [gesture]);

  const handleDelete = () => {
    Alert.alert('Delete Gesture', `Remove "${gesture.label}" permanently?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete', style: 'destructive',
        onPress: async () => { await deleteGesture(gesture.gesture_id); showToast('Gesture deleted', 'info'); navigation.goBack(); },
      },
    ]);
  };

  const usagePercent = Math.min((gesture.usage_count ?? 0) / 100, 1);

  return (
    <View style={styles.container}>
      <TopBar
        title="Gesture Detail"
        onBack={() => navigation.goBack()}
        right={
          !isDefault && (
            <TouchableOpacity
              onPress={() => navigation.navigate('EditGesture', { gesture })}
              style={{ padding: 6 }}
            >
              <Ionicons name="pencil" size={20} color={Colors.primary} />
            </TouchableOpacity>
          )
        }
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Hero card ── */}
        <LinearGradient
          colors={[Colors.bgCard, Colors.bgElevated]}
          style={styles.heroCard}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        >
          <Text style={styles.heroEmoji}>{gesture.emoji ?? '🖐️'}</Text>
          <Text style={styles.heroLabel}>{gesture.label}</Text>
          {gesture.hindi_label && (
            <Text style={styles.heroHindi}>{gesture.hindi_label}</Text>
          )}
          <View style={styles.typeBadgeRow}>
            <View style={[
              styles.typeBadge,
              { backgroundColor: isDefault ? Colors.secondaryGlow : Colors.primaryGlow,
                borderColor:     isDefault ? Colors.secondary + '50' : Colors.primaryBorder },
            ]}>
              <Ionicons
                name={isDefault ? 'shield-checkmark' : 'person'}
                size={11}
                color={isDefault ? Colors.secondary : Colors.primary}
              />
              <Text style={[styles.typeBadgeText, { color: isDefault ? Colors.secondary : Colors.primary }]}>
                {isDefault ? 'Built-in' : 'Custom'}
              </Text>
            </View>
          </View>
        </LinearGradient>

        {/* ── Stats ── */}
        <GlassCard style={styles.statsCard}>
          <View style={styles.statsRow}>
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: Colors.primary }]}>
                {gesture.usage_count ?? 0}
              </Text>
              <Text style={styles.statLabel}>Total Uses</Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: Colors.secondary }]}>
                {gesture.type === 'default' ? '∞' : gesture.landmark_data?.length ?? 0}
              </Text>
              <Text style={styles.statLabel}>
                {gesture.type === 'default' ? 'Always on' : 'Data points'}
              </Text>
            </View>
            <View style={styles.statDivider} />
            <View style={styles.statItem}>
              <Text style={[styles.statNum, { color: Colors.success }]}>
                {gesture.type === 'default' ? '●' : '●'}
              </Text>
              <Text style={styles.statLabel}>Active</Text>
            </View>
          </View>

          {/* Usage fill bar */}
          <View style={{ marginTop: Spacing.md }}>
            <View style={styles.usageBarRow}>
              <Text style={styles.usageBarLabel}>Usage</Text>
              <Text style={styles.usageBarValue}>{gesture.usage_count ?? 0} / 100</Text>
            </View>
            <View style={styles.usageBarBg}>
              <View style={[styles.usageBarFill, { width: `${usagePercent * 100}%` }]} />
            </View>
          </View>
        </GlassCard>

        {/* ── Live test mode ── */}
        <GlassCard style={styles.testCard}>
          <View style={styles.testHeader}>
            <View>
              <Text style={styles.testTitle}>Live Test</Text>
              <Text style={styles.testSub}>See how well your pose matches</Text>
            </View>
            <TouchableOpacity
              style={[styles.testToggle, testMode && styles.testToggleActive]}
              onPress={() => { setTestMode(v => !v); setLiveScore(null); }}
            >
              <Ionicons
                name={testMode ? 'videocam' : 'videocam-outline'}
                size={16}
                color={testMode ? Colors.bg : Colors.primary}
              />
              <Text style={[styles.testToggleText, testMode && { color: Colors.bg }]}>
                {testMode ? 'Stop' : 'Start'}
              </Text>
            </TouchableOpacity>
          </View>

          {testMode && permission?.granted && (
            <View
              style={styles.cameraWrap}
              onLayout={e => setCameraSize({ width: e.nativeEvent.layout.width, height: TEST_VIEW_H })}
            >
              <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />

              {/* Landmark overlay */}
              {liveLandmarks && (
                <LandmarkOverlay
                  landmarks={liveLandmarks}
                  width={cameraSize.width}
                  height={TEST_VIEW_H}
                  mirrored
                />
              )}

              <LandmarkDetector onLandmarks={handleLandmarks} active={testMode} cameraRef={cameraRef} />

              {/* Live confidence score */}
              <View style={styles.liveScoreWrap}>
                <BlurView intensity={40} tint="dark" style={styles.liveScoreBlur}>
                  <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                    <ConfidenceMeter
                      confidence={liveScore ?? 0}
                      size={90}
                      label="match"
                    />
                  </Animated.View>
                </BlurView>
              </View>
            </View>
          )}

          {testMode && !permission?.granted && (
            <Text style={[Typography.bodyS, { color: Colors.error, marginTop: 8 }]}>
              Camera permission required
            </Text>
          )}
        </GlassCard>

        {/* ── Actions ── */}
        {!isDefault && (
          <View style={styles.actions}>
            <GradientButton
              title="Edit Gesture"
              icon="pencil"
              onPress={() => navigation.navigate('EditGesture', { gesture })}
              style={{ marginBottom: Spacing.sm }}
            />
            <GhostButton
              title="Delete Gesture"
              icon="trash-outline"
              onPress={handleDelete}
              color={Colors.error}
              style={{ width: '100%' }}
            />
          </View>
        )}

        <View style={{ height: 100 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content:   { padding: Spacing.lg, paddingTop: Spacing.md },

  heroCard: {
    borderRadius: Radii.xl, padding: Spacing.xl,
    alignItems: 'center', marginBottom: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
  },
  heroEmoji: { fontSize: 72, marginBottom: Spacing.sm },
  heroLabel: { ...Typography.displayM, textAlign: 'center', marginBottom: 4 },
  heroHindi: { ...Typography.h2, color: Colors.primary, textAlign: 'center', marginBottom: Spacing.md },
  typeBadgeRow: { flexDirection: 'row' },
  typeBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    paddingHorizontal: 10, paddingVertical: 4,
    borderRadius: Radii.round, borderWidth: 1,
  },
  typeBadgeText: { ...Typography.labelXS },

  statsCard: { marginBottom: Spacing.md },
  statsRow:  { flexDirection: 'row', alignItems: 'center' },
  statItem:  { flex: 1, alignItems: 'center' },
  statNum:   { ...Typography.displayM },
  statLabel: { ...Typography.labelM, marginTop: 2 },
  statDivider: { width: 1, height: 40, backgroundColor: Colors.border },

  usageBarRow:  { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 },
  usageBarLabel: { ...Typography.labelM },
  usageBarValue: { ...Typography.labelM, color: Colors.primary },
  usageBarBg:   { height: 6, borderRadius: 3, backgroundColor: Colors.border },
  usageBarFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.primary },

  testCard:   { marginBottom: Spacing.md },
  testHeader: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  testTitle:  { ...Typography.h3 },
  testSub:    { ...Typography.bodyS, marginTop: 2 },
  testToggle: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 8,
    borderRadius: Radii.round, borderWidth: 1,
    borderColor: Colors.primary, backgroundColor: Colors.primaryGlow,
  },
  testToggleActive: { backgroundColor: Colors.primary },
  testToggleText:   { ...Typography.labelM, color: Colors.primary },

  cameraWrap: {
    height: TEST_VIEW_H, borderRadius: Radii.lg,
    overflow: 'hidden', marginTop: Spacing.sm,
  },
  liveScoreWrap: {
    position: 'absolute', bottom: 12, right: 12,
    borderRadius: Radii.md, overflow: 'hidden',
  },
  liveScoreBlur:  { paddingHorizontal: 16, paddingVertical: 10, alignItems: 'center' },
  liveScoreNum:   { ...Typography.displayM, fontWeight: '800' },
  liveScoreLabel: { ...Typography.labelXS },

  actions: { marginTop: Spacing.md },
});
