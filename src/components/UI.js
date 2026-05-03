// src/components/UI.js
// ─────────────────────────────────────────────────────────────
// Shared design-system components for GestureSpeak
// ─────────────────────────────────────────────────────────────
import React, { useRef, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, ActivityIndicator,
  StyleSheet, Animated, TextInput,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radii, Shadows } from '../styles/theme';

// ── GradientButton ───────────────────────────────────────────
export function GradientButton({ title, onPress, loading, variant = 'primary', style, icon }) {
  const scale = useRef(new Animated.Value(1)).current;

  const onPressIn  = () => Animated.spring(scale, { toValue: 0.96, useNativeDriver: true }).start();
  const onPressOut = () => Animated.spring(scale, { toValue: 1,    useNativeDriver: true }).start();

  const gradients = {
    primary:   [Colors.primary, Colors.secondary],
    secondary: [Colors.secondary, '#3700B3'],
    danger:    [Colors.error, '#B71C1C'],
    success:   [Colors.success, '#00897B'],
  };

  return (
    <Animated.View style={{ transform: [{ scale }], ...style }}>
      <TouchableOpacity
        onPress={onPress}
        onPressIn={onPressIn}
        onPressOut={onPressOut}
        activeOpacity={1}
        disabled={loading}
      >
        <LinearGradient
          colors={gradients[variant] ?? gradients.primary}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={btnStyles.gradient}
        >
          {loading ? (
            <ActivityIndicator color={Colors.bg} size="small" />
          ) : (
            <View style={btnStyles.row}>
              {icon && <Ionicons name={icon} size={18} color={Colors.bg} style={{ marginRight: 8 }} />}
              <Text style={btnStyles.label}>{title}</Text>
            </View>
          )}
        </LinearGradient>
      </TouchableOpacity>
    </Animated.View>
  );
}

const btnStyles = StyleSheet.create({
  gradient: {
    height: 54,
    borderRadius: Radii.round,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  label: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },
});

// ── GhostButton ──────────────────────────────────────────────
export function GhostButton({ title, onPress, icon, style, color }) {
  const col = color ?? Colors.primary;
  return (
    <TouchableOpacity
      onPress={onPress}
      style={[ghostStyles.btn, { borderColor: col + '50' }, style]}
      activeOpacity={0.7}
    >
      {icon && <Ionicons name={icon} size={18} color={col} style={{ marginRight: 8 }} />}
      <Text style={[ghostStyles.label, { color: col }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const ghostStyles = StyleSheet.create({
  btn: {
    height: 48,
    borderRadius: Radii.round,
    borderWidth: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: Spacing.xl,
  },
  label: { ...Typography.h3, fontWeight: '600' },
});

// ── GlassCard ────────────────────────────────────────────────
export function GlassCard({ children, style, glowColor }) {
  const glow = glowColor ?? Colors.primaryBorder;
  return (
    <View style={[cardStyles.card, { borderColor: glow }, style]}>
      {children}
    </View>
  );
}

const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: Colors.bgCard,
    borderRadius: Radii.lg,
    borderWidth: 1,
    padding: Spacing.md,
    ...Shadows.card,
  },
});

// ── InputField ───────────────────────────────────────────────
export function InputField({ label, error, style, ...props }) {
  const [focused, setFocused] = React.useState(false);
  return (
    <View style={[inputStyles.wrap, style]}>
      {label && <Text style={inputStyles.label}>{label}</Text>}
      <TextInput
        style={[
          inputStyles.input,
          focused && inputStyles.focused,
          error  && inputStyles.errored,
        ]}
        placeholderTextColor={Colors.textMuted}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        {...props}
      />
      {error && <Text style={inputStyles.errorText}>{error}</Text>}
    </View>
  );
}

const inputStyles = StyleSheet.create({
  wrap:      { marginBottom: Spacing.md },
  label:     { ...Typography.labelL, marginBottom: 6 },
  input: {
    backgroundColor: Colors.bgInput,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.border,
    color: Colors.textPrimary,
    height: 52,
    paddingHorizontal: Spacing.md,
    fontSize: 15,
  },
  focused:   { borderColor: Colors.primary },
  errored:   { borderColor: Colors.error },
  errorText: { ...Typography.bodyS, color: Colors.error, marginTop: 4 },
});

// ── ConfidenceBadge ──────────────────────────────────────────
export function ConfidenceBadge({ confidence, style }) {
  const color = confidence >= 80 ? Colors.success
               : confidence >= 60 ? Colors.warning
               : Colors.error;
  return (
    <View style={[confStyles.badge, { backgroundColor: color + '22', borderColor: color + '55' }, style]}>
      <View style={[confStyles.dot, { backgroundColor: color }]} />
      <Text style={[confStyles.text, { color }]}>{confidence}%</Text>
    </View>
  );
}

const confStyles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: Radii.round,
    borderWidth: 1,
    gap: 5,
  },
  dot: { width: 6, height: 6, borderRadius: 3 },
  text: { ...Typography.badge, fontSize: 12, fontWeight: '700' },
});

// ── SectionHeader ────────────────────────────────────────────
export function SectionHeader({ title, right, style }) {
  return (
    <View style={[secStyles.row, style]}>
      <Text style={secStyles.title}>{title}</Text>
      {right}
    </View>
  );
}

const secStyles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: Spacing.sm },
  title: { ...Typography.h2 },
});

// ── EmptyState ───────────────────────────────────────────────
export function EmptyState({ icon, title, subtitle, action }) {
  return (
    <View style={emptyStyles.wrap}>
      <Text style={emptyStyles.icon}>{icon ?? '🤷'}</Text>
      <Text style={emptyStyles.title}>{title}</Text>
      {subtitle && <Text style={emptyStyles.sub}>{subtitle}</Text>}
      {action}
    </View>
  );
}

const emptyStyles = StyleSheet.create({
  wrap:  { alignItems: 'center', paddingVertical: Spacing.xxl },
  icon:  { fontSize: 48, marginBottom: Spacing.md },
  title: { ...Typography.h2, textAlign: 'center', marginBottom: 6 },
  sub:   { ...Typography.bodyM, textAlign: 'center', maxWidth: 260 },
});

// ── Divider ──────────────────────────────────────────────────
export function Divider({ label, style }) {
  return (
    <View style={[divStyles.row, style]}>
      <View style={divStyles.line} />
      {label && <Text style={divStyles.label}>{label}</Text>}
      <View style={divStyles.line} />
    </View>
  );
}

const divStyles = StyleSheet.create({
  row:   { flexDirection: 'row', alignItems: 'center', marginVertical: Spacing.md },
  line:  { flex: 1, height: 1, backgroundColor: Colors.border },
  label: { ...Typography.labelM, marginHorizontal: Spacing.sm },
});

// ── TopBar ───────────────────────────────────────────────────
export function TopBar({ title, onBack, right, style }) {
  return (
    <View style={[topStyles.bar, style]}>
      <TouchableOpacity onPress={onBack} style={topStyles.backBtn} activeOpacity={0.7}>
        <Ionicons name="arrow-back" size={22} color={Colors.textPrimary} />
      </TouchableOpacity>
      <Text style={topStyles.title}>{title}</Text>
      <View style={topStyles.rightSlot}>{right ?? null}</View>
    </View>
  );
}

const topStyles = StyleSheet.create({
  bar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: Colors.border,
  },
  backBtn:   { padding: 6, marginRight: Spacing.sm },
  title:     { ...Typography.h2, flex: 1 },
  rightSlot: { minWidth: 40, alignItems: 'flex-end' },
});
