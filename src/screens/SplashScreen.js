// src/screens/SplashScreen.js
import React, { useEffect, useRef } from 'react';
import { View, Text, Animated, StyleSheet, Dimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Colors, Typography, Spacing } from '../styles/theme';

const { width } = Dimensions.get('window');

export default function SplashScreen({ navigation }) {
  const logoOpacity  = useRef(new Animated.Value(0)).current;
  const logoScale    = useRef(new Animated.Value(0.7)).current;
  const taglineOpacity = useRef(new Animated.Value(0)).current;
  const ringScale    = useRef(new Animated.Value(0.5)).current;
  const ringOpacity  = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Logo entrance
    Animated.sequence([
      Animated.delay(300),
      Animated.parallel([
        Animated.spring(logoScale,   { toValue: 1, friction: 6, useNativeDriver: true }),
        Animated.timing(logoOpacity, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
      Animated.delay(200),
      Animated.parallel([
        Animated.timing(taglineOpacity, { toValue: 1, duration: 400, useNativeDriver: true }),
        Animated.timing(ringOpacity,    { toValue: 0.3, duration: 600, useNativeDriver: true }),
        Animated.timing(ringScale,      { toValue: 1.2, duration: 1000, useNativeDriver: true }),
      ]),
      Animated.delay(800),
    ]).start(() => navigation.replace('Login'));
  }, []);

  return (
    <View style={styles.container}>
      {/* Background rings */}
      <Animated.View style={[styles.ring, styles.ring3, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
      <Animated.View style={[styles.ring, styles.ring2, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />
      <Animated.View style={[styles.ring, styles.ring1, { opacity: ringOpacity, transform: [{ scale: ringScale }] }]} />

      {/* Logo */}
      <Animated.View style={{ opacity: logoOpacity, transform: [{ scale: logoScale }], alignItems: 'center' }}>
        <View style={styles.logoWrap}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            style={styles.logoGradient}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
          >
            <Text style={styles.logoEmoji}>🤟</Text>
          </LinearGradient>
        </View>

        <Text style={styles.appName}>GestureSpeak</Text>

        <Animated.View style={{ opacity: taglineOpacity }}>
          <Text style={styles.tagline}>Hands that speak. Words that move.</Text>
        </Animated.View>
      </Animated.View>

      {/* Bottom label */}
      <Animated.Text style={[styles.poweredBy, { opacity: taglineOpacity }]}>
        Powered by AI Landmark Detection
      </Animated.Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.bg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ring: {
    position: 'absolute',
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.primary,
  },
  ring1: { width: 200, height: 200, opacity: 0.15 },
  ring2: { width: 320, height: 320, opacity: 0.08 },
  ring3: { width: 440, height: 440, opacity: 0.04 },

  logoWrap: {
    width: 96,
    height: 96,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: Spacing.lg,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 24,
    elevation: 12,
  },
  logoGradient: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoEmoji: { fontSize: 44 },

  appName: {
    fontSize: 34,
    fontWeight: '800',
    letterSpacing: -1,
    color: Colors.textPrimary,
    marginBottom: 8,
  },
  tagline: {
    ...Typography.bodyM,
    color: Colors.textSecondary,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  poweredBy: {
    position: 'absolute',
    bottom: 48,
    ...Typography.labelM,
    color: Colors.textMuted,
  },
});
