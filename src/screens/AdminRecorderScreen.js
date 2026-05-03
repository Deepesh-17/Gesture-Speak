// src/screens/AdminRecorderScreen.js
// ─────────────────────────────────────────────────────────────
// DEVELOPER TOOL — not shown to regular users.
//
// Workflow:
//   1. Name a new gesture (label + emoji + hindi label)
//   2. Live camera — hold the pose and hit "Capture" up to 15 times
//   3. Averaged samples shown with confidence meter
//   4. Hit "Export Code" → copies ready-to-paste JS source code
//      directly into src/data/communityGestures.js
//
// Access: Settings screen → tap version number 5 times (easter egg)
// or set SHOW_ADMIN=true in app.json extra for dev builds.
// ─────────────────────────────────────────────────────────────
import React, { useState, useRef, useCallback } from 'react';
import {
  View, Text, StyleSheet, ScrollView, TouchableOpacity,
  TextInput, Alert, Dimensions,
} from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView }       from 'expo-blur';
import { Ionicons }       from '@expo/vector-icons';

import * as Clipboard from 'expo-clipboard';
import LandmarkDetector   from '../components/LandmarkDetector';
import LandmarkOverlay    from '../components/LandmarkOverlay';
import ConfidenceMeter    from '../components/ConfidenceMeter';
import { TopBar, GlassCard, GradientButton, GhostButton } from '../components/UI';
import { useToast }       from '../components/Toast';
import {
  normalizeLandmarks,
  landmarksToVector,
  averageSamples,
  computeSimilarity,
} from '../engine/gestureEngine';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

const { width } = Dimensions.get('window');
const CAM_H     = 300;
const MAX_SAMPLES = 15;

const EMOJI_OPTIONS = ['✋','🤚','👋','🖐️','✌️','🤞','🤟','🤘','☝️','👆','👇',
  '👉','👈','👍','👎','✊','🤛','🤜','🙏','🤲','🫶','1️⃣','2️⃣','3️⃣','4️⃣','5️⃣',
  '😣','🩺','🚔','🔥','🚑','😴','🏠','💰','📱','🤒','😊','😢','😡','😩'];

export default function AdminRecorderScreen({ navigation }) {
  const [permission]        = useCameraPermissions();
  const { showToast }       = useToast();

  // ── Form state ───────────────────────────────────────────
  const [label,      setLabel]      = useState('');
  const [hindi,      setHindi]      = useState('');
  const [category,   setCategory]   = useState('daily');
  const [emoji,      setEmoji]      = useState('✋');
  const [description,setDescription]= useState('');

  // ── Recording state ──────────────────────────────────────
  const [samples,    setSamples]    = useState([]);   // raw vector[]
  const [currentLM,  setCurrentLM]  = useState(null); // latest raw landmarks
  const [normalizedLM, setNormLM]   = useState(null); // for overlay
  const [avgVector,  setAvgVector]  = useState(null); // averaged result
  const [selfScore,  setSelfScore]  = useState(0);    // how consistent samples are
  const [exportCode, setExportCode] = useState('');

  // ── Camera state ─────────────────────────────────────────
  const cameraRef = useRef(null);
  const [cameraSize, setCameraSize] = useState({ width: width - 32, height: CAM_H });

  const handleLandmarks = useCallback((lm) => {
    setCurrentLM(lm);
    if (lm) {
      const norm = normalizeLandmarks(lm);
      setNormLM(norm);
    } else {
      setNormLM(null);
    }
  }, []);

  // ── Capture a sample ────────────────────────────────────
  const captureSample = () => {
    if (!currentLM) {
      showToast('No hand detected — hold pose in frame', 'warning');
      return;
    }
    const norm = normalizeLandmarks(currentLM);
    if (!norm) return;
    const vec = landmarksToVector(norm);

    const newSamples = [...samples, vec];
    setSamples(newSamples);

    // Recompute averaged vector + self-consistency score
    const avg = averageSamples(newSamples);
    setAvgVector(avg);

    if (newSamples.length >= 2) {
      const scores = newSamples.map(s => computeSimilarity(s, avg));
      const avgScore = scores.reduce((a, b) => a + b, 0) / scores.length;
      setSelfScore(Math.round(avgScore * 100));
    }

    showToast(`Sample ${newSamples.length} / ${MAX_SAMPLES} captured`, 'success');
  };

  // ── Generate export code ─────────────────────────────────
  const generateCode = () => {
    if (!avgVector || samples.length < 3) {
      Alert.alert('Need more samples', 'Capture at least 3 samples before exporting.');
      return;
    }
    if (!label.trim()) {
      Alert.alert('Missing label', 'Enter a gesture name first.');
      return;
    }

    const gestureId = `default_${label.trim().toLowerCase().replace(/\s+/g, '_').replace(/[^a-z_]/g, '')}`;

    // Format the 63 floats into 21 readable rows of 3
    const rows = [];
    for (let i = 0; i < 21; i++) {
      const x = avgVector[i * 3    ].toFixed(2);
      const y = avgVector[i * 3 + 1].toFixed(2);
      const z = avgVector[i * 3 + 2].toFixed(2);
      const comment = [
        'WRIST',
        'THUMB_CMC','THUMB_MCP','THUMB_IP','THUMB_TIP',
        'INDEX_MCP','INDEX_PIP','INDEX_DIP','INDEX_TIP',
        'MIDDLE_MCP','MIDDLE_PIP','MIDDLE_DIP','MIDDLE_TIP',
        'RING_MCP','RING_PIP','RING_DIP','RING_TIP',
        'PINKY_MCP','PINKY_PIP','PINKY_DIP','PINKY_TIP',
      ][i];
      rows.push(`      [${x}, ${y}, ${z}],  // ${comment}`);
    }

    const code = `  // ── ${label.toUpperCase()} ${'─'.repeat(Math.max(0, 46 - label.length))}
  {
    gesture_id:    '${gestureId}',
    label:         '${label.trim()}',
    emoji:         '${emoji}',
    type:          'default',
    category:      '${category}',
    hindi_label:   '${hindi.trim() || label.trim()}',
    description:   '${description.trim() || label.trim()}',
    // Recorded from ${samples.length} samples · consistency: ${selfScore}%
    landmark_data: lm([
${rows.join('\n')}
    ]),
    usage_count: 0,
  },`;

    setExportCode(code);
    showToast('Code generated! Tap Copy to clipboard', 'success');
  };

  // ── Copy to clipboard ────────────────────────────────────
  const copyToClipboard = () => {
    Clipboard.setStringAsync(exportCode);
    showToast('Copied! Paste into src/data/communityGestures.js', 'success');
  };

  const reset = () => {
    setSamples([]); setAvgVector(null); setSelfScore(0); setExportCode('');
  };

  const CATEGORIES = ['numbers', 'emergency', 'daily', 'emotions', 'directions', 'custom'];

  return (
    <View style={styles.container}>
      <TopBar
        title="🛠️ Admin Gesture Recorder"
        onBack={() => navigation.goBack()}
      />

      <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>

        {/* ── Warning banner ── */}
        <View style={styles.warningBanner}>
          <Ionicons name="construct" size={16} color={Colors.warning} />
          <Text style={styles.warningText}>
            Developer tool — gestures recorded here should be reviewed, then pasted into{' '}
            <Text style={{ fontFamily: 'monospace' }}>src/data/communityGestures.js</Text>
          </Text>
        </View>

        {/* ── Gesture info form ── */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>1. Name the Gesture</Text>

          <Text style={styles.fieldLabel}>English Label *</Text>
          <TextInput
            style={styles.input}
            value={label}
            onChangeText={setLabel}
            placeholder="e.g. Pain, Doctor, Sleep"
            placeholderTextColor={Colors.textMuted}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Hindi Label</Text>
          <TextInput
            style={styles.input}
            value={hindi}
            onChangeText={setHindi}
            placeholder="e.g. दर्द"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.fieldLabel}>Description</Text>
          <TextInput
            style={styles.input}
            value={description}
            onChangeText={setDescription}
            placeholder="Describe the hand pose briefly"
            placeholderTextColor={Colors.textMuted}
          />

          <Text style={styles.fieldLabel}>Category</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ marginBottom: Spacing.sm }}>
            <View style={styles.chipRow}>
              {CATEGORIES.map(cat => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.chip, category === cat && styles.chipActive]}
                  onPress={() => setCategory(cat)}
                >
                  <Text style={[styles.chipText, category === cat && styles.chipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>

          <Text style={styles.fieldLabel}>Emoji</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false}>
            <View style={styles.emojiRow}>
              {EMOJI_OPTIONS.map(e => (
                <TouchableOpacity
                  key={e}
                  style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
                  onPress={() => setEmoji(e)}
                >
                  <Text style={{ fontSize: 22 }}>{e}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
        </GlassCard>

        {/* ── Camera + capture ── */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>2. Record Samples ({samples.length}/{MAX_SAMPLES})</Text>
          <Text style={styles.cardSub}>
            Hold your hand in the pose and hit Capture. Aim for 10+ samples from slightly different angles.
          </Text>

          {permission?.granted ? (
            <View
              style={styles.cameraWrap}
              onLayout={e => setCameraSize({ width: e.nativeEvent.layout.width, height: CAM_H })}
            >
              <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing="front" />
              {normalizedLM && (
                <LandmarkOverlay
                  landmarks={normalizedLM}
                  width={cameraSize.width}
                  height={CAM_H}
                  mirrored
                />
              )}
              <LandmarkDetector onLandmarks={handleLandmarks} active cameraRef={cameraRef} />

              {/* Live hand status */}
              <View style={styles.handStatus}>
                <BlurView intensity={40} tint="dark" style={styles.handStatusBlur}>
                  <View style={[styles.statusDot, { backgroundColor: currentLM ? Colors.success : Colors.error }]} />
                  <Text style={styles.statusText}>{currentLM ? 'Hand detected' : 'No hand'}</Text>
                </BlurView>
              </View>
            </View>
          ) : (
            <View style={styles.noCamera}>
              <Ionicons name="camera-off-outline" size={40} color={Colors.textMuted} />
              <Text style={styles.noCameraText}>Camera permission required</Text>
            </View>
          )}

          {/* Progress bar */}
          <View style={styles.progressBg}>
            <View style={[styles.progressFill, { width: `${(samples.length / MAX_SAMPLES) * 100}%` }]} />
          </View>

          {/* Consistency score */}
          {samples.length >= 2 && (
            <View style={styles.consistencyRow}>
              <ConfidenceMeter confidence={selfScore} size={70} label="consistency" />
              <View style={styles.consistencyText}>
                <Text style={styles.consistencyTitle}>Sample Consistency</Text>
                <Text style={styles.consistencySub}>
                  {selfScore >= 80
                    ? '✅ Excellent — poses are very consistent'
                    : selfScore >= 60
                    ? '⚠️ Fair — try to keep the pose more stable'
                    : '❌ Low — re-record more carefully'}
                </Text>
              </View>
            </View>
          )}

          <View style={styles.captureRow}>
            <GradientButton
              title={currentLM ? `Capture (${samples.length})` : 'No Hand'}
              icon="camera"
              onPress={captureSample}
              style={{ flex: 1, marginRight: Spacing.sm }}
            />
            <TouchableOpacity style={styles.resetBtn} onPress={reset}>
              <Ionicons name="refresh" size={20} color={Colors.textMuted} />
            </TouchableOpacity>
          </View>
        </GlassCard>

        {/* ── Generate & export ── */}
        <GlassCard style={styles.card}>
          <Text style={styles.cardTitle}>3. Export Source Code</Text>
          <Text style={styles.cardSub}>
            Generates a ready-to-paste object for communityGestures.js
          </Text>

          <GradientButton
            title="Generate Code"
            icon="code-slash"
            onPress={generateCode}
            style={{ marginBottom: Spacing.md }}
          />

          {exportCode ? (
            <>
              <View style={styles.codeBlock}>
                <ScrollView horizontal showsHorizontalScrollIndicator>
                  <ScrollView showsVerticalScrollIndicator={false} style={{ maxHeight: 280 }}>
                    <Text style={styles.codeText}>{exportCode}</Text>
                  </ScrollView>
                </ScrollView>
              </View>

              <GhostButton
                title="Copy to Clipboard"
                icon="copy-outline"
                onPress={copyToClipboard}
                style={{ width: '100%', marginTop: Spacing.sm }}
              />

              <GlassCard style={[styles.instructionCard, { marginTop: Spacing.md }]}>
                <Text style={styles.instructionTitle}>📋 Paste Instructions</Text>
                <Text style={styles.instructionStep}>1. Open{' '}<Text style={styles.mono}>src/data/communityGestures.js</Text></Text>
                <Text style={styles.instructionStep}>2. Find the correct category array (e.g. DAILY_GESTURES)</Text>
                <Text style={styles.instructionStep}>3. Paste the copied code before the closing <Text style={styles.mono}>]</Text></Text>
                <Text style={styles.instructionStep}>4. Rebuild the app — gesture appears for all users</Text>
              </GlassCard>
            </>
          ) : (
            <View style={styles.emptyCode}>
              <Ionicons name="code-slash-outline" size={36} color={Colors.textMuted} />
              <Text style={styles.emptyCodeText}>
                Record at least 3 samples, then tap Generate Code
              </Text>
            </View>
          )}
        </GlassCard>

        <View style={{ height: 80 }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content:   { padding: Spacing.md, paddingBottom: 80 },

  warningBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 8,
    backgroundColor: Colors.warningGlow,
    borderRadius: Radii.md, borderWidth: 1, borderColor: Colors.warning + '40',
    padding: Spacing.sm, marginBottom: Spacing.md,
  },
  warningText: { ...Typography.bodyS, color: Colors.warning, flex: 1, lineHeight: 18 },

  card:      { marginBottom: Spacing.md },
  cardTitle: { ...Typography.h2, marginBottom: 4 },
  cardSub:   { ...Typography.bodyS, marginBottom: Spacing.md },

  fieldLabel: { ...Typography.labelL, marginBottom: 5, marginTop: Spacing.sm },
  input: {
    backgroundColor: Colors.bgInput, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    color: Colors.textPrimary, height: 44,
    paddingHorizontal: Spacing.sm, fontSize: 14,
    marginBottom: 2,
  },

  chipRow:      { flexDirection: 'row', gap: 8, paddingVertical: 4 },
  chip:         { paddingHorizontal: 12, paddingVertical: 6, borderRadius: Radii.round, backgroundColor: Colors.bgElevated, borderWidth: 1, borderColor: Colors.border },
  chipActive:   { backgroundColor: Colors.primaryGlow, borderColor: Colors.primary },
  chipText:     { ...Typography.labelM },
  chipTextActive: { color: Colors.primary, fontWeight: '700' },

  emojiRow:     { flexDirection: 'row', gap: 6, paddingVertical: 4 },
  emojiBtn:     { width: 40, height: 40, borderRadius: 10, backgroundColor: Colors.bgElevated, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  emojiBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },

  cameraWrap: { height: CAM_H, borderRadius: Radii.lg, overflow: 'hidden', marginBottom: Spacing.sm },
  handStatus: { position: 'absolute', top: 8, left: 8, borderRadius: Radii.round, overflow: 'hidden' },
  handStatusBlur: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6 },
  statusDot:  { width: 7, height: 7, borderRadius: 4 },
  statusText: { ...Typography.labelM },

  noCamera:     { height: CAM_H, borderRadius: Radii.lg, backgroundColor: Colors.bgElevated, alignItems: 'center', justifyContent: 'center', gap: 12, marginBottom: Spacing.sm },
  noCameraText: { ...Typography.bodyM, color: Colors.textMuted },

  progressBg:   { height: 6, borderRadius: 3, backgroundColor: Colors.border, marginBottom: Spacing.md },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.primary },

  consistencyRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.md },
  consistencyText: { flex: 1 },
  consistencyTitle:{ ...Typography.h3 },
  consistencySub:  { ...Typography.bodyS, marginTop: 4, lineHeight: 18 },

  captureRow:  { flexDirection: 'row', alignItems: 'center' },
  resetBtn:    { width: 44, height: 44, borderRadius: 12, backgroundColor: Colors.bgElevated, borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center', marginLeft: 4 },

  codeBlock: {
    backgroundColor: '#0A0A0A', borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.border,
    padding: Spacing.sm,
  },
  codeText: { fontFamily: 'monospace', fontSize: 11, color: '#00E676', lineHeight: 18 },

  instructionCard:  { backgroundColor: Colors.bgElevated },
  instructionTitle: { ...Typography.h3, marginBottom: Spacing.sm },
  instructionStep:  { ...Typography.bodyS, marginBottom: 6, lineHeight: 18 },
  mono:             { fontFamily: 'monospace', color: Colors.primary, fontSize: 11 },

  emptyCode:     { alignItems: 'center', padding: Spacing.xl, gap: 10 },
  emptyCodeText: { ...Typography.bodyM, textAlign: 'center', color: Colors.textMuted },
});
