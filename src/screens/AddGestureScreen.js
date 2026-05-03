// src/screens/AddGestureScreen.js
// ─────────────────────────────────────────────────────────────
// Record a new custom gesture:
//  1. Name the gesture (+ optional Hindi label)
//  2. Live preview with landmark overlay
//  3. Record N samples → average → save to library
// ─────────────────────────────────────────────────────────────
import React, { useState, useRef, useCallback, useMemo } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, ScrollView, Alert, TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import uuid from 'react-native-uuid';

import { useToast } from '../components/Toast';
import { useGestures } from '../context/GestureContext';
import {
  normalizeLandmarks, landmarksToVector,
  buildRobustReferenceVector,
} from '../engine/gestureEngine';
import LandmarkDetector from '../components/LandmarkDetector';
import { TopBar, GlassCard, GradientButton, InputField } from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

const REQUIRED_SAMPLES = 5;

const EMOJI_OPTIONS = ['✋', '🤚', '👋', '🖐️', '✌️', '🤞', '🤟', '🤘', '👆', '👇', '👉', '👈', '👍', '👎', '✊', '🤛', '🤜', '🙏', '🤲', '🫶'];

export default function AddGestureScreen({ navigation }) {
  const { addGesture } = useGestures();
  const { showToast } = useToast();

  const [step, setStep] = useState(0); // 0=info, 1=record, 2=done
  const [label, setLabel] = useState('');
  const [hindiLabel, setHindiLabel] = useState('');
  const [emoji, setEmoji] = useState('✋');
  const [samples,    setSamples]    = useState([]); // raw landmark arrays
  const [capturing,  setCapturing]  = useState(false);
  const [currentLM,  setCurrentLM]  = useState(null);
  const [saving,     setSaving]     = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const progressAnim = useRef(new Animated.Value(0)).current;

  const animateCapture = () => {
    Animated.sequence([
      Animated.timing(pulseAnim, { toValue: 1.08, duration: 100, useNativeDriver: true }),
      Animated.timing(pulseAnim, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();
  };

  const handleLandmarks = useCallback((lm) => {
    setCurrentLM(lm);
  }, []);

  const captureSample = () => {
    if (!currentLM) {
      Alert.alert('No hand detected', 'Make sure your hand is visible in the frame.');
      return;
    }
    // Store the raw landmark array (not the vector) so we can do
    // outlier-rejected averaging at save time (Phase 4.1).
    const newSamples = [...samples, currentLM];
    setSamples(newSamples);
    animateCapture();

    Animated.timing(progressAnim, {
      toValue:  newSamples.length / REQUIRED_SAMPLES,
      duration: 300,
      useNativeDriver: false,
    }).start();

    if (newSamples.length >= REQUIRED_SAMPLES) {
      setStep(2);
    }
  };

  const handleSave = async () => {
    if (!label.trim()) {
      Alert.alert('Name required', 'Please give this gesture a name.');
      return;
    }
    setSaving(true);

    let landmark_data;
    try {
      // Phase 4.1: outlier-rejected centroid from raw samples
      landmark_data = buildRobustReferenceVector(samples);
    } catch (e) {
      Alert.alert('Recording error', e.message);
      setSaving(false);
      return;
    }

    const gesture = {
      gesture_id:    uuid.v4(),
      label:         label.trim(),
      hindi_label:   hindiLabel.trim() || undefined,
      emoji,
      type:          'custom',
      landmark_data, // 63-float robust centroid
      raw_samples:   samples, // original raw landmark arrays
      usage_count:   0,
      created_at:    Date.now(),
    };

    await addGesture(gesture);
    setSaving(false);
    showToast(`"${gesture.label}" saved to your library!`, 'success');
    navigation.goBack();
  };

  const resetRecording = () => {
    setSamples([]);
    setStep(1);
    progressAnim.setValue(0);
  };

  // ── Step 0: Info form ────────────────────────────────────
  if (step === 0) {
    return (
      <ScrollView style={styles.container} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <TopBar title="New Gesture" onBack={() => navigation.goBack()} />
        <View style={styles.body}>
          <Text style={styles.stepTitle}>Name Your Gesture</Text>
          <Text style={styles.stepSub}>Give it a label and pick an emoji</Text>

          <InputField
            label="Gesture Name (English)"
            value={label}
            onChangeText={setLabel}
            placeholder='e.g. "Water", "Eat", "Pain"'
            autoCapitalize="words"
          />

          <InputField
            label="Hindi Label (optional)"
            value={hindiLabel}
            onChangeText={setHindiLabel}
            placeholder='e.g. "पानी"'
          />

          <Text style={[Typography.labelL, { marginBottom: Spacing.sm }]}>Pick Emoji</Text>
          <View style={styles.emojiGrid}>
            {EMOJI_OPTIONS.map(e => (
              <TouchableOpacity
                key={e}
                style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
                onPress={() => setEmoji(e)}
              >
                <Text style={styles.emojiOpt}>{e}</Text>
              </TouchableOpacity>
            ))}
          </View>

          <GradientButton
            title="Next: Record Gesture"
            icon="arrow-forward"
            onPress={() => {
              if (!label.trim()) {
                Alert.alert('Name required', 'Please enter a name for this gesture.');
                return;
              }
              setStep(1);
            }}
            style={{ marginTop: Spacing.xl }}
          />
        </View>
      </ScrollView>
    );
  }

  // ── Step 1: Record ───────────────────────────────────────
  if (step === 1) {
    return (
      <View style={styles.container}>
        {/* Visual background AND ml engine */}
        <LandmarkDetector onLandmarks={handleLandmarks} active facing="front" />

        {/* Top bar */}
        <View style={styles.recTopBar}>
          <BlurView intensity={30} tint="dark" style={styles.recTopBlur}>
            <TopBar
              title={`Recording: ${label} ${emoji}`}
              onBack={() => { setStep(0); setSamples([]); }}
              style={{ backgroundColor: 'transparent', borderBottomWidth: 0 }}
            />
          </BlurView>
        </View>

        {/* Instructions card */}
        <View style={styles.recInstructions}>
          <BlurView intensity={50} tint="dark" style={styles.instrBlur}>
            <Text style={styles.instrTitle}>Hold the gesture steady</Text>
            <Text style={styles.instrSub}>
              Tap capture {REQUIRED_SAMPLES} times from slightly different angles
            </Text>

            {/* Progress */}
            <View style={styles.progressBg}>
              <Animated.View
                style={[
                  styles.progressFill,
                  {
                    width: progressAnim.interpolate({
                      inputRange: [0, 1],
                      outputRange: ['0%', '100%'],
                    }),
                  },
                ]}
              />
            </View>
            <Text style={styles.progressLabel}>
              {samples.length} / {REQUIRED_SAMPLES} samples captured
            </Text>
          </BlurView>
        </View>

        {/* Capture button */}
        <View style={styles.recBottom}>
          <BlurView intensity={40} tint="dark" style={styles.recBottomBlur}>
            <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
              <TouchableOpacity
                style={[styles.captureBtn, !currentLM && styles.captureBtnDisabled]}
                onPress={captureSample}
                activeOpacity={0.8}
              >
                <LinearGradient
                  colors={currentLM ? [Colors.primary, Colors.secondary] : [Colors.bgElevated, Colors.bgCard]}
                  style={styles.captureGrad}
                  start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
                >
                  <Ionicons name="camera" size={28} color={currentLM ? Colors.bg : Colors.textMuted} />
                  <Text style={[styles.captureBtnText, !currentLM && { color: Colors.textMuted }]}>
                    {currentLM ? 'Capture Sample' : 'No hand detected'}
                  </Text>
                </LinearGradient>
              </TouchableOpacity>
            </Animated.View>

            {/* Hand detection indicator */}
            <View style={styles.handIndicator}>
              <View style={[styles.handDot, { backgroundColor: currentLM ? Colors.success : Colors.error }]} />
              <Text style={styles.handIndicatorText}>
                {currentLM ? 'Hand detected' : 'Looking for hand…'}
              </Text>
            </View>
          </BlurView>
        </View>
      </View>
    );
  }

  // ── Step 2: Done ─────────────────────────────────────────
  return (
    <View style={[styles.container, { alignItems: 'center', justifyContent: 'center', padding: Spacing.xl }]}>
      <Text style={{ fontSize: 72, marginBottom: Spacing.lg }}>{emoji}</Text>
      <Text style={[Typography.displayM, { textAlign: 'center', marginBottom: 8 }]}>
        Gesture Recorded!
      </Text>
      <Text style={[Typography.bodyM, { textAlign: 'center', marginBottom: Spacing.xl }]}>
        "{label}" has been captured from {samples.length} samples and is ready to use.
      </Text>

      <GradientButton
        title="Save Gesture"
        icon="checkmark-circle"
        onPress={handleSave}
        loading={saving}
        style={{ width: '100%', marginBottom: Spacing.md }}
      />
      <TouchableOpacity onPress={resetRecording}>
        <Text style={{ color: Colors.primary, ...Typography.bodyM }}>Re-record</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content: { flexGrow: 1, paddingBottom: 40 },
  body: { padding: Spacing.lg },

  stepTitle: { ...Typography.displayM, marginTop: Spacing.lg, marginBottom: 6 },
  stepSub: { ...Typography.bodyM, marginBottom: Spacing.xl },

  emojiGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn: {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  emojiBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  emojiOpt: { fontSize: 22 },

  // Recording step
  recTopBar: { position: 'absolute', top: 0, left: 0, right: 0 },
  recTopBlur: { paddingTop: 44 },

  recInstructions: { position: 'absolute', top: 130, left: Spacing.lg, right: Spacing.lg },
  instrBlur: { borderRadius: Radii.lg, padding: Spacing.md, overflow: 'hidden', borderWidth: 1, borderColor: Colors.border },
  instrTitle: { ...Typography.h2, marginBottom: 4 },
  instrSub: { ...Typography.bodyS, marginBottom: Spacing.md },

  progressBg: { height: 6, borderRadius: 3, backgroundColor: Colors.border, marginBottom: 6 },
  progressFill: { height: '100%', borderRadius: 3, backgroundColor: Colors.primary },
  progressLabel: { ...Typography.labelM },

  recBottom: { position: 'absolute', bottom: 0, left: 0, right: 0 },
  recBottomBlur: { paddingBottom: 48, paddingTop: 20, paddingHorizontal: Spacing.xl, alignItems: 'center' },

  captureBtn: { borderRadius: Radii.xl, overflow: 'hidden', width: 220 },
  captureBtnDisabled: { opacity: 0.6 },
  captureGrad: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
    gap: 10, paddingVertical: 16, paddingHorizontal: Spacing.xl,
  },
  captureBtnText: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },

  handIndicator: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 12 },
  handDot: { width: 8, height: 8, borderRadius: 4 },
  handIndicatorText: { ...Typography.labelM },
});
