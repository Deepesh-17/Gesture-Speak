// src/screens/CameraScreen.js — REFACTORED v2
// Uses useGestureDetection + useTTS + useHaptics + LandmarkOverlay
import React, { useState, useCallback, useRef } from 'react';
import {
  View, Text, StyleSheet, TouchableOpacity,
  Animated, Dimensions,
} from 'react-native';
import { useCameraPermissions } from 'expo-camera';
import { Ionicons }       from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView }       from 'expo-blur';

import { useGestures }        from '../context/GestureContext';
import useGestureDetection    from '../hooks/useGestureDetection';
import useTTS                 from '../hooks/useTTS';
import useHaptics             from '../hooks/useHaptics';
import LandmarkDetector       from '../components/LandmarkDetector';
import LandmarkOverlay        from '../components/LandmarkOverlay';
import { ConfidenceBadge }    from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';
import { getConfidenceColor } from '../engine/gestureEngine';

const { width, height } = Dimensions.get('window');

export default function CameraScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const { allGestures, prefs, incrementUsage } = useGestures();

  const [facing,       setFacing]       = useState(prefs.cameraFacing ?? 'front');
  const [paused,       setPaused]       = useState(false);
  const [showOverlay,  setShowOverlay]  = useState(true);
  const [rawLandmarks, setRawLandmarks] = useState(null);
  const [camSize,      setCamSize]      = useState({ width, height });

  const { speak, speakDetection, isSpeaking } = useTTS({
    language: prefs.language,
    enabled:  prefs.ttsEnabled,
  });
  const haptics = useHaptics({ enabled: prefs.hapticFeedback });

  const onDetected = useCallback((result) => {
    if (prefs.autoSpeak && prefs.ttsEnabled) speakDetection(result);
    haptics.medium();
    incrementUsage(result.gesture_id);
  }, [prefs, speakDetection, haptics, incrementUsage]);

  const { detection, handVisible, onLandmarks, clearDetection } =
    useGestureDetection({ gestures: allGestures, prefs, onDetected, active: !paused });

  const handleLandmarks = useCallback((lm) => {
    setRawLandmarks(lm);
    onLandmarks(lm);
  }, [onLandmarks]);

  // Entrance animation on new detection
  const fadeAnim  = useRef(new Animated.Value(0)).current;
  const scaleAnim = useRef(new Animated.Value(0.8)).current;
  const prevId    = useRef(null);
  if (detection && detection.gesture_id !== prevId.current) {
    prevId.current = detection.gesture_id;
    scaleAnim.setValue(0.78);
    fadeAnim.setValue(0);
    Animated.parallel([
      Animated.spring(scaleAnim, { toValue: 1, friction: 5, useNativeDriver: true }),
      Animated.timing(fadeAnim,  { toValue: 1, duration: 220, useNativeDriver: true }),
    ]).start();
  }

  if (!permission) return <View style={styles.container} />;
  if (!permission.granted) {
    return (
      <View style={styles.permContainer}>
        <Text style={styles.permEmoji}>📷</Text>
        <Text style={styles.permTitle}>Camera Access Needed</Text>
        <Text style={styles.permSub}>GestureSpeak needs camera access to detect hand gestures.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <LinearGradient colors={[Colors.primary, Colors.secondary]} style={styles.permGrad} start={{x:0,y:0}} end={{x:1,y:1}}>
            <Text style={styles.permBtnText}>Grant Permission</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container} onLayout={e => setCamSize({ width: e.nativeEvent.layout.width, height: e.nativeEvent.layout.height })}>
      
      {/* Visual background AND ml engine */}
      <LandmarkDetector onLandmarks={handleLandmarks} active={!paused} facing={facing} />

      {/* React Native UI Overlays (PointerEvents="none" where applicable) */}
      <View style={StyleSheet.absoluteFill} pointerEvents="box-none">
        {showOverlay && rawLandmarks && (
          <LandmarkOverlay landmarks={rawLandmarks} width={camSize.width} height={camSize.height}
            mirrored={facing === 'front'}
            color={detection ? getConfidenceColor(detection.confidence) : Colors.primary} />
        )}

      {!handVisible && !detection && !paused && (
        <View style={styles.handGuide} pointerEvents="none">
          <View style={styles.handGuideBox}>
            <Ionicons name="hand-left-outline" size={72} color={Colors.primary + '50'} />
          </View>
          <Text style={styles.handGuideText}>Hold your hand in frame</Text>
        </View>
      )}

      {paused && (
        <View style={styles.pausedOverlay} pointerEvents="none">
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <Ionicons name="pause-circle" size={64} color={Colors.textSecondary} />
          <Text style={styles.pausedText}>Detection Paused</Text>
        </View>
      )}

      {detection && (
        <Animated.View style={[styles.resultWrap, { opacity: fadeAnim, transform: [{ scale: scaleAnim }] }]}>
          <BlurView intensity={50} tint="dark" style={styles.resultBlur}>
            <View style={styles.resultRow}>
              <Text style={styles.resultEmoji}>{detection.emoji}</Text>
              <View style={styles.resultText}>
                <Text style={styles.resultLabel}>{detection.label}</Text>
                {prefs.language === 'hi' && detection.hindi_label && (
                  <Text style={styles.resultHindi}>{detection.hindi_label}</Text>
                )}
              </View>
              <ConfidenceBadge confidence={detection.confidence} />
            </View>
            <View style={styles.confBg}>
              <View style={[styles.confFill, { width: `${detection.confidence}%`, backgroundColor: getConfidenceColor(detection.confidence) }]} />
            </View>
          </BlurView>
        </Animated.View>
      )}

      {/* Top bar */}
      <View style={styles.topBar}>
        <View style={styles.topBlur}>
          <View style={styles.topRow}>
            <Text style={styles.topTitle}>🤟 Live Detection</Text>
            <View style={styles.topRight}>
              <View style={styles.langPill}>
                <Text style={styles.langPillText}>{prefs.language === 'hi' ? '🇮🇳 HI' : '🇬🇧 EN'}</Text>
              </View>
              <TouchableOpacity style={[styles.iconBtn, showOverlay && styles.iconBtnActive]} onPress={() => setShowOverlay(v => !v)}>
                <Ionicons name="git-branch-outline" size={17} color={showOverlay ? Colors.primary : Colors.textMuted} />
              </TouchableOpacity>
              <TouchableOpacity style={styles.iconBtn} onPress={() => setFacing(f => f === 'front' ? 'back' : 'front')}>
                <Ionicons name="camera-reverse-outline" size={20} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </View>

      {/* Bottom bar */}
      <View style={styles.bottomBar}>
        <View style={styles.bottomBlur}>
          <View style={styles.bottomRow}>
            <TouchableOpacity style={[styles.ctrlBtn, paused && styles.ctrlBtnActive]} onPress={() => { setPaused(p => !p); haptics.select(); }}>
              <Ionicons name={paused ? 'play' : 'pause'} size={20} color={paused ? Colors.bg : Colors.textPrimary} />
            </TouchableOpacity>

            <TouchableOpacity style={[styles.speakBtn, !detection && styles.speakBtnDisabled]} onPress={() => detection && speakDetection(detection)} disabled={!detection}>
              <LinearGradient colors={isSpeaking ? [Colors.success, Colors.primary] : [Colors.primary, Colors.secondary]} style={styles.speakGrad} start={{x:0,y:0}} end={{x:1,y:1}}>
                <Ionicons name={isSpeaking ? 'volume-high' : 'volume-medium-outline'} size={28} color={Colors.bg} />
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity style={styles.ctrlBtn} onPress={() => { clearDetection(); setRawLandmarks(null); haptics.light(); }}>
              <Ionicons name="close-outline" size={22} color={Colors.textPrimary} />
            </TouchableOpacity>
          </View>

          {isSpeaking && (
            <View style={styles.speakingRow}>
              <View style={styles.speakingDot} />
              <Text style={styles.speakingText}>Speaking…</Text>
            </View>
          )}

          <View style={styles.statusRow}>
            <View style={[styles.statusDot, { backgroundColor: handVisible ? Colors.success : Colors.textMuted }]} />
            <Text style={styles.statusText}>{paused ? 'Paused' : handVisible ? 'Hand detected' : 'No hand in frame'}</Text>
          </View>
        </View>
      </View>
      
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  permContainer: { flex: 1, backgroundColor: Colors.bg, alignItems: 'center', justifyContent: 'center', padding: Spacing.xl },
  permEmoji: { fontSize: 64, marginBottom: Spacing.lg },
  permTitle: { ...Typography.h1, marginBottom: 8, textAlign: 'center' },
  permSub:   { ...Typography.bodyM, textAlign: 'center', marginBottom: Spacing.xl },
  permBtn:   { borderRadius: Radii.round, overflow: 'hidden', width: '100%' },
  permGrad:  { paddingVertical: 16, alignItems: 'center' },
  permBtnText: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },
  handGuide: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center' },
  handGuideBox: { width: 180, height: 220, borderRadius: Radii.xl, borderWidth: 2, borderColor: Colors.primary + '35', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  handGuideText: { ...Typography.bodyM, color: Colors.textSecondary, marginTop: Spacing.md, textAlign: 'center' },
  pausedOverlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', gap: 12 },
  pausedText: { ...Typography.h2, color: Colors.textSecondary },
  resultWrap: { position: 'absolute', bottom: 180, left: Spacing.lg, right: Spacing.lg, borderRadius: Radii.xl, overflow: 'hidden', borderWidth: 1, borderColor: Colors.primaryBorder },
  resultBlur: { padding: Spacing.md },
  resultRow:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, marginBottom: 10 },
  resultEmoji: { fontSize: 40 },
  resultText:  { flex: 1 },
  resultLabel: { ...Typography.h1 },
  resultHindi: { ...Typography.bodyM, color: Colors.primary, marginTop: 2 },
  confBg:      { height: 4, borderRadius: 2, backgroundColor: Colors.border },
  confFill:    { height: '100%', borderRadius: 2 },
  topBar:    { position: 'absolute', top: 0, left: 0, right: 0 },
  topBlur:   { paddingTop: 52, paddingBottom: 12, paddingHorizontal: Spacing.md, backgroundColor: 'rgba(0,0,0,0.55)' },
  topRow:    { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  topTitle:  { ...Typography.h2 },
  topRight:  { flexDirection: 'row', alignItems: 'center', gap: 8 },
  langPill:  { backgroundColor: Colors.bgCard, borderRadius: Radii.round, paddingHorizontal: 10, paddingVertical: 4, borderWidth: 1, borderColor: Colors.border },
  langPillText: { ...Typography.labelM, color: Colors.textSecondary },
  iconBtn:   { width: 36, height: 36, borderRadius: 10, backgroundColor: Colors.bgCard + '90', alignItems: 'center', justifyContent: 'center' },
  iconBtnActive: { backgroundColor: Colors.primaryGlow, borderWidth: 1, borderColor: Colors.primaryBorder },
  bottomBar:  { position: 'absolute', bottom: 0, left: 0, right: 0 },
  bottomBlur: { paddingBottom: 90, paddingTop: 16, paddingHorizontal: Spacing.xl, backgroundColor: 'rgba(0,0,0,0.75)' },
  bottomRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  ctrlBtn:    { width: 48, height: 48, borderRadius: 24, backgroundColor: Colors.bgCard + 'CC', borderWidth: 1, borderColor: Colors.border, alignItems: 'center', justifyContent: 'center' },
  ctrlBtnActive: { backgroundColor: Colors.primary, borderColor: Colors.primary },
  speakBtn:   { width: 68, height: 68, borderRadius: 34, overflow: 'hidden', shadowColor: Colors.primary, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.55, shadowRadius: 18, elevation: 14 },
  speakBtnDisabled: { opacity: 0.4 },
  speakGrad:  { flex: 1, alignItems: 'center', justifyContent: 'center' },
  speakingRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, marginBottom: 4 },
  speakingDot: { width: 7, height: 7, borderRadius: 4, backgroundColor: Colors.success },
  speakingText: { ...Typography.labelM, color: Colors.success },
  statusRow:  { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  statusDot:  { width: 6, height: 6, borderRadius: 3 },
  statusText: { ...Typography.labelM },
});
