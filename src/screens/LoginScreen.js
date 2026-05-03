// src/screens/LoginScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  Animated, StyleSheet, KeyboardAvoidingView, Platform, Image,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import {
  GradientButton, GhostButton, InputField, Divider,
} from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default function LoginScreen({ navigation }) {
  const { signIn, googleSignIn, loading, authError: error, clearAuthError: clearError } = useAuth();
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [localErr, setLocalErr] = useState('');

  const shakeAnim = useRef(new Animated.Value(0)).current;

  const shake = () => {
    Animated.sequence([
      Animated.timing(shakeAnim, { toValue: 10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: -10, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 6, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeAnim, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  };

  const handleLogin = async () => {
    clearError();
    setLocalErr('');
    if (!email.trim())    return setLocalErr('Please enter your email.');
    if (!password.trim()) return setLocalErr('Please enter your password.');

    const res = await signIn(email.trim(), password);
    if (!res.success) shake();
  };

  const handleGoogle = async () => {
    clearError();
    const res = await googleSignIn();
    if (!res.success) shake();
  };

  const displayError = localErr || error;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.logoWrap}>
            <LinearGradient
              colors={[Colors.primary, Colors.secondary]}
              style={styles.logoGrad}
              start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
            >
              <Text style={{ fontSize: 32 }}>🤟</Text>
            </LinearGradient>
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to GestureSpeak</Text>
        </View>

        {/* Form */}
        <Animated.View style={[styles.form, { transform: [{ translateX: shakeAnim }] }]}>
          {displayError && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          )}

          <InputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <View>
            <InputField
              label="Password"
              value={password}
              onChangeText={setPassword}
              placeholder="••••••••"
              secureTextEntry={!showPass}
            />
            <TouchableOpacity
              style={styles.showPassBtn}
              onPress={() => setShowPass(v => !v)}
            >
              <Ionicons
                name={showPass ? 'eye-off' : 'eye'}
                size={18}
                color={Colors.textMuted}
              />
            </TouchableOpacity>
          </View>

          <TouchableOpacity style={styles.forgotBtn} onPress={() => navigation.navigate('ForgotPassword')}>
            <Text style={styles.forgotText}>Forgot password?</Text>
          </TouchableOpacity>

          <GradientButton
            title="Sign In"
            onPress={handleLogin}
            loading={loading}
            icon="log-in-outline"
            style={{ marginBottom: Spacing.md }}
          />

          <Divider label="or continue with" />

          {/* Google */}
          <GhostButton
            title="Continue with Google"
            icon="logo-google"
            onPress={handleGoogle}
            color={Colors.textSecondary}
            style={styles.googleBtn}
          />
        </Animated.View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>Don't have an account? </Text>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')}>
            <Text style={styles.footerLink}>Sign Up</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:    { flex: 1, backgroundColor: Colors.bg },
  scroll:  { flex: 1 },
  content: { flexGrow: 1, padding: Spacing.lg, paddingTop: 60, paddingBottom: 40 },

  header: { alignItems: 'center', marginBottom: Spacing.xl },
  logoWrap: {
    width: 72, height: 72, borderRadius: 20, overflow: 'hidden',
    marginBottom: Spacing.md,
    shadowColor: Colors.primary, shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.5, shadowRadius: 18, elevation: 10,
  },
  logoGrad: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  title:    { ...Typography.displayM, marginBottom: 4 },
  subtitle: { ...Typography.bodyM },

  form: { marginBottom: Spacing.lg },

  errorBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: Colors.errorGlow,
    borderRadius: Radii.md,
    borderWidth: 1,
    borderColor: Colors.error + '40',
    padding: Spacing.sm,
    marginBottom: Spacing.md,
    gap: 8,
  },
  errorText: { ...Typography.bodyS, color: Colors.error, flex: 1 },

  showPassBtn: { position: 'absolute', right: 14, top: 38 },

  forgotBtn:  { alignSelf: 'flex-end', marginTop: -8, marginBottom: Spacing.lg },
  forgotText: { ...Typography.bodyS, color: Colors.primary },

  googleBtn: { width: '100%' },

  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: 'auto', paddingTop: Spacing.lg },
  footerText: { ...Typography.bodyM },
  footerLink: { ...Typography.bodyM, color: Colors.primary, fontWeight: '600' },
});
