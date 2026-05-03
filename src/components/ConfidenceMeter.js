// src/components/ConfidenceMeter.js
// ─────────────────────────────────────────────────────────────
// Animated arc/gauge showing match confidence (0–100).
// Used in the live test panel of GestureDetailScreen and
// as an optional overlay in CameraScreen.
// ─────────────────────────────────────────────────────────────
import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import Svg, { Circle, G } from 'react-native-svg';
import { Colors, Typography } from '../styles/theme';
import { getConfidenceColor } from '../engine/gestureEngine';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const SIZE   = 120;
const STROKE = 10;
const RADIUS = (SIZE - STROKE) / 2;
const CIRCUM = 2 * Math.PI * RADIUS;

export default function ConfidenceMeter({ confidence = 0, size = SIZE, label }) {
  const animVal = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(animVal, {
      toValue: Math.min(Math.max(confidence, 0), 100),
      duration: 500,
      useNativeDriver: false,
    }).start();
  }, [confidence]);

  const color = getConfidenceColor(confidence);

  const strokeDashoffset = animVal.interpolate({
    inputRange:  [0, 100],
    outputRange: [CIRCUM, 0],
  });

  const scale = size / SIZE;

  return (
    <View style={[styles.wrap, { width: size, height: size }]}>
      <Svg width={size} height={size} viewBox={`0 0 ${SIZE} ${SIZE}`}>
        {/* Background track */}
        <Circle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          stroke={Colors.border}
          strokeWidth={STROKE}
          fill="none"
          rotation="-90"
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
        {/* Animated fill arc */}
        <AnimatedCircle
          cx={SIZE / 2} cy={SIZE / 2} r={RADIUS}
          stroke={color}
          strokeWidth={STROKE}
          fill="none"
          strokeDasharray={CIRCUM}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          rotation="-90"
          origin={`${SIZE / 2}, ${SIZE / 2}`}
        />
      </Svg>

      {/* Center text */}
      <View style={styles.center}>
        <Text style={[styles.value, { color, fontSize: size * 0.2 }]}>
          {Math.round(confidence)}
        </Text>
        <Text style={[styles.pct, { fontSize: size * 0.1, color }]}>%</Text>
        {label && <Text style={[styles.label, { fontSize: size * 0.09 }]}>{label}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap:   { alignItems: 'center', justifyContent: 'center', position: 'relative' },
  center: {
    position: 'absolute',
    alignItems: 'center', justifyContent: 'center',
  },
  value: { fontWeight: '800', lineHeight: undefined },
  pct:   { fontWeight: '700', marginTop: -2 },
  label: { ...Typography.labelXS, marginTop: 2 },
});
