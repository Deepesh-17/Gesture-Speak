// src/components/GestureCard.js
// ─────────────────────────────────────────────────────────────
// A pressable, animated card showing a single gesture's
// emoji, name, hindi label, and usage count.
// Used on HomeScreen (top gestures) and search results.
// ─────────────────────────────────────────────────────────────
import React, { useRef } from 'react';
import {
  View, Text, TouchableOpacity, Animated, StyleSheet,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default function GestureCard({ gesture, onPress, style, showUsage = true }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onIn  = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, friction: 10 }).start();
  const onOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true, friction: 10 }).start();

  const isDefault = gesture.type === 'default';
  const usage     = gesture.usage_count ?? 0;

  return (
    <Animated.View style={[{ transform: [{ scale }] }, style]}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onIn}
        onPressOut={onOut}
        activeOpacity={1}
      >
        <LinearGradient
          colors={[Colors.bgCard, Colors.bgElevated]}
          style={styles.card}
          start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
        >
          {/* Type indicator stripe */}
          <View style={[
            styles.typeStripe,
            { backgroundColor: isDefault ? Colors.secondary : Colors.primary },
          ]} />

          {/* Emoji */}
          <Text style={styles.emoji}>{gesture.emoji ?? '🖐️'}</Text>

          {/* Labels */}
          <Text style={styles.label} numberOfLines={1}>{gesture.label}</Text>
          {gesture.hindi_label && (
            <Text style={styles.hindi} numberOfLines={1}>{gesture.hindi_label}</Text>
          )}

          {/* Usage */}
          {showUsage && (
            <View style={styles.usageRow}>
              <Ionicons name="flash" size={10} color={Colors.textMuted} />
              <Text style={styles.usageText}>{usage}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: Radii.lg, padding: Spacing.md,
    borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', overflow: 'hidden',
    minWidth: 100,
  },
  typeStripe: {
    position: 'absolute', top: 0, left: 0, right: 0,
    height: 2, borderTopLeftRadius: Radii.lg, borderTopRightRadius: Radii.lg,
  },
  emoji:    { fontSize: 36, marginBottom: 8, marginTop: 4 },
  label:    { ...Typography.h3, fontSize: 13, textAlign: 'center' },
  hindi:    { ...Typography.bodyS, color: Colors.primary, textAlign: 'center', marginTop: 2 },
  usageRow: { flexDirection: 'row', alignItems: 'center', gap: 3, marginTop: 6 },
  usageText:{ ...Typography.labelXS },
});
