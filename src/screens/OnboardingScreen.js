// src/screens/OnboardingScreen.js
// ─────────────────────────────────────────────────────────────
// 4-step first-run walkthrough.
// Completing it sets onboardingDone → RootNavigator auto-
// navigates to AppNavigator (no explicit nav call needed).
// ─────────────────────────────────────────────────────────────
import React, { useRef, useState, useCallback } from 'react';
import {
  View, Text, StyleSheet, Dimensions, TouchableOpacity,
  FlatList, Animated,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons }       from '@expo/vector-icons';
import { GradientButton } from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';
import useOnboarding from '../hooks/useOnboarding';

const { width } = Dimensions.get('window');

const SLIDES = [
  {
    id: '1',
    emoji: '🤟',
    title: 'Welcome to GestureSpeak',
    subtitle: 'Turn your hand gestures into text and speech — in English and Hindi.',
    features: ['8 built-in gestures', 'English + Hindi TTS', 'Custom gesture recording', 'Fully offline'],
    accent: Colors.primary,
    bg: [Colors.primary + '18', Colors.bg],
  },
  {
    id: '2',
    emoji: '✋',
    title: 'Real-Time Detection',
    subtitle: 'AI tracks 21 keypoints on your hand, 30–60 frames per second, entirely on-device.',
    accent: Colors.secondary,
    bg: [Colors.secondary + '18', Colors.bg],
  },
  {
    id: '3',
    emoji: '🎤',
    title: 'Instant Speech',
    subtitle: 'Every detected gesture is spoken aloud. Switch between English and Hindi in Settings.',
    accent: Colors.success,
    bg: [Colors.success + '18', Colors.bg],
  },
  {
    id: '4',
    emoji: '✏️',
    title: 'Build Your Own',
    subtitle: 'Record any hand pose, name it, and save it. 5 samples per gesture for reliable matching.',
    steps: ['Name the gesture', 'Hold pose → Capture ×5', 'Save & start using it'],
    accent: Colors.warning,
    bg: [Colors.warning + '18', Colors.bg],
  },
];

export default function OnboardingScreen({ onComplete }) {
  const { completeOnboarding } = useOnboarding();
  const listRef  = useRef(null);
  const scrollX  = useRef(new Animated.Value(0)).current;
  const [current, setCurrent] = useState(0);

  const handleComplete = useCallback(async () => {
    await completeOnboarding(); // saves to AsyncStorage
    onComplete?.();             // updates RootNavigator state → switches screen
  }, [completeOnboarding, onComplete]);

  const goNext = useCallback(() => {
    if (current < SLIDES.length - 1) {
      const next = current + 1;
      listRef.current?.scrollToIndex({ index: next, animated: true });
      setCurrent(next);
    } else {
      handleComplete();
    }
  }, [current, handleComplete]);

  const onViewableItemsChanged = useRef(({ viewableItems }) => {
    if (viewableItems.length > 0) {
      setCurrent(viewableItems[0].index ?? 0);
    }
  }).current;

  const renderSlide = useCallback(({ item, index }) => (
    <View style={styles.slide}>
      <LinearGradient
        colors={item.bg}
        style={StyleSheet.absoluteFill}
        start={{ x: 0.5, y: 0 }} end={{ x: 0.5, y: 1 }}
      />

      {/* Orb */}
      <View style={[styles.orb, { borderColor: item.accent + '35' }]}>
        <View style={[styles.orbInner, { backgroundColor: item.accent + '12' }]}>
          <Text style={styles.emoji}>{item.emoji}</Text>
        </View>
      </View>

      <Text style={[styles.title, { color: item.accent }]}>{item.title}</Text>
      <Text style={styles.subtitle}>{item.subtitle}</Text>

      {/* Feature list — slide 1 */}
      {item.features && (
        <View style={styles.featureList}>
          {item.features.map(f => (
            <View key={f} style={styles.featureRow}>
              <View style={[styles.featureDot, { backgroundColor: item.accent }]} />
              <Text style={styles.featureText}>{f}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Steps — slide 4 */}
      {item.steps && (
        <View style={styles.stepList}>
          {item.steps.map((s, i) => (
            <View key={s} style={styles.stepRow}>
              <View style={[styles.stepNum, { backgroundColor: item.accent + '20', borderColor: item.accent + '50' }]}>
                <Text style={[styles.stepNumText, { color: item.accent }]}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{s}</Text>
            </View>
          ))}
        </View>
      )}

      {/* Landmark grid — slide 2 */}
      {index === 1 && (
        <View style={styles.landmarkGrid}>
          {[...Array(21)].map((_, i) => (
            <View
              key={i}
              style={[
                styles.lmDot,
                {
                  backgroundColor: i === 0 ? Colors.error : item.accent,
                  width:  [4,8,12,16,20].includes(i) ? 9 : 6,
                  height: [4,8,12,16,20].includes(i) ? 9 : 6,
                  opacity: 0.55 + (i / 21) * 0.45,
                },
              ]}
            />
          ))}
          <Text style={[styles.lmCaption, { color: item.accent }]}>
            21 keypoints · 30–60 fps
          </Text>
        </View>
      )}
    </View>
  ), []);

  return (
    <View style={styles.container}>
      {/* Slides */}
      <Animated.FlatList
        ref={listRef}
        data={SLIDES}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        scrollEnabled={true}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: true }
        )}
        scrollEventThrottle={16}
        onViewableItemsChanged={onViewableItemsChanged}
        viewabilityConfig={{ itemVisiblePercentThreshold: 50 }}
        getItemLayout={(_, index) => ({ length: width, offset: width * index, index })}
      />

      {/* Bottom controls */}
      <View style={styles.controls}>
        {/* Dot progress */}
        <View style={styles.dots}>
          {SLIDES.map((slide, i) => {
            const isActive = i === current;
            return (
              <Animated.View
                key={i}
                style={[
                  styles.dot,
                  {
                    width:           isActive ? 24 : 8,
                    backgroundColor: isActive ? slide.accent : Colors.textMuted,
                    opacity:         isActive ? 1 : 0.4,
                  },
                ]}
              />
            );
          })}
        </View>

        {/* Skip (visible on slides 1–3) */}
        {current < SLIDES.length - 1 && (
          <TouchableOpacity
            style={styles.skip}
            onPress={handleComplete}
          >
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>
        )}

        {/* Next / Get Started */}
        <GradientButton
          title={current === SLIDES.length - 1 ? 'Get Started 🚀' : 'Next'}
          icon={current < SLIDES.length - 1 ? 'arrow-forward' : undefined}
          onPress={goNext}
          style={styles.nextBtn}
        />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },

  slide: {
    width,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
    paddingBottom: 220,
  },

  orb: {
    width: 160, height: 160, borderRadius: 80,
    borderWidth: 1.5, alignItems: 'center', justifyContent: 'center',
    marginBottom: Spacing.xl,
  },
  orbInner: {
    width: 128, height: 128, borderRadius: 64,
    alignItems: 'center', justifyContent: 'center',
  },
  emoji:    { fontSize: 68 },
  title:    { ...Typography.displayM, textAlign: 'center', marginBottom: 12 },
  subtitle: { ...Typography.bodyL,  textAlign: 'center', lineHeight: 26, color: Colors.textSecondary },

  featureList: { marginTop: Spacing.xl, width: '100%', gap: 12 },
  featureRow:  { flexDirection: 'row', alignItems: 'center', gap: 12 },
  featureDot:  { width: 8, height: 8, borderRadius: 4 },
  featureText: { ...Typography.bodyM, color: Colors.textPrimary },

  stepList: { marginTop: Spacing.xl, width: '100%', gap: 12 },
  stepRow:  { flexDirection: 'row', alignItems: 'center', gap: 14 },
  stepNum:  {
    width: 32, height: 32, borderRadius: 10, borderWidth: 1,
    alignItems: 'center', justifyContent: 'center',
  },
  stepNumText: { ...Typography.h3, fontWeight: '800' },
  stepText:    { ...Typography.bodyM, color: Colors.textPrimary, flex: 1 },

  landmarkGrid: { marginTop: Spacing.xl, alignItems: 'center', gap: 6 },
  lmDot:        { borderRadius: 5, margin: 3 },
  lmCaption:    { ...Typography.labelM, marginTop: 8, letterSpacing: 0.5 },

  controls: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingBottom: 54, paddingTop: Spacing.lg,
    paddingHorizontal: Spacing.xl,
    backgroundColor: Colors.bg + 'F5',
    alignItems: 'center', gap: 16,
    borderTopWidth: 1, borderTopColor: Colors.border,
  },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dot:  { height: 8, borderRadius: 4 },

  skip:     { position: 'absolute', top: Spacing.lg, right: Spacing.xl },
  skipText: { ...Typography.bodyM, color: Colors.textMuted },
  nextBtn:  { width: '100%' },
});
