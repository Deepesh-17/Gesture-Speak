// src/screens/ForgotPasswordScreen.js
import React, { useState } from 'react';
import {
  View, Text, StyleSheet, KeyboardAvoidingView,
  Platform, TouchableOpacity,
} from 'react-native';
import { sendPasswordResetEmail } from 'firebase/auth';
import { Ionicons } from '@expo/vector-icons';
import { auth } from '../utils/firebase';
import { TopBar, InputField, GradientButton, GlassCard } from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default function ForgotPasswordScreen({ navigation }) {
  const [email,   setEmail]   = useState('');
  const [sent,    setSent]    = useState(false);
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleReset = async () => {
    const trimmed = email.trim();
    if (!trimmed) { setError('Please enter your email address.'); return; }
    setError('');
    setLoading(true);
    try {
      await sendPasswordResetEmail(auth, trimmed);
      setSent(true);
    } catch (e) {
      const msgs = {
        'auth/user-not-found':  'No account found with this email.',
        'auth/invalid-email':   'Please enter a valid email address.',
      };
      setError(msgs[e.code] ?? 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <View style={styles.flex}>
        <TopBar title="Reset Password" onBack={() => navigation.goBack()} />

        <View style={styles.body}>
          {!sent ? (
            <>
              {/* Icon */}
              <View style={styles.iconWrap}>
                <Ionicons name="lock-open-outline" size={48} color={Colors.primary} />
              </View>

              <Text style={styles.title}>Forgot your password?</Text>
              <Text style={styles.subtitle}>
                Enter the email address linked to your account and we'll send a reset link.
              </Text>

              {error ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={15} color={Colors.error} />
                  <Text style={styles.errorText}>{error}</Text>
                </View>
              ) : null}

              <InputField
                label="Email Address"
                value={email}
                onChangeText={setEmail}
                placeholder="you@example.com"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                style={{ marginBottom: Spacing.xl }}
              />

              <GradientButton
                title="Send Reset Link"
                icon="mail-outline"
                onPress={handleReset}
                loading={loading}
              />
            </>
          ) : (
            /* Success state */
            <GlassCard style={styles.successCard}>
              <View style={styles.successIconWrap}>
                <Ionicons name="checkmark-circle" size={56} color={Colors.success} />
              </View>
              <Text style={styles.successTitle}>Check your inbox</Text>
              <Text style={styles.successSub}>
                We sent a password reset link to{'\n'}
                <Text style={{ color: Colors.primary }}>{email}</Text>
              </Text>
              <Text style={styles.successNote}>
                Didn't receive it? Check your spam folder or try again in a few minutes.
              </Text>

              <TouchableOpacity
                style={styles.backToLogin}
                onPress={() => navigation.navigate('Login')}
              >
                <Ionicons name="arrow-back" size={16} color={Colors.primary} />
                <Text style={styles.backToLoginText}>Back to Sign In</Text>
              </TouchableOpacity>
            </GlassCard>
          )}
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1, backgroundColor: Colors.bg },
  body: { flex: 1, padding: Spacing.lg, paddingTop: Spacing.xl },

  iconWrap: {
    width: 88, height: 88, borderRadius: 24,
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1, borderColor: Colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center',
    alignSelf: 'center', marginBottom: Spacing.xl,
  },

  title:    { ...Typography.h1, textAlign: 'center', marginBottom: 10 },
  subtitle: { ...Typography.bodyM, textAlign: 'center', marginBottom: Spacing.xl },

  errorBanner: {
    flexDirection: 'row', alignItems: 'center', gap: 8,
    backgroundColor: Colors.errorGlow, borderRadius: Radii.md,
    borderWidth: 1, borderColor: Colors.error + '40',
    padding: Spacing.sm, marginBottom: Spacing.md,
  },
  errorText: { ...Typography.bodyS, color: Colors.error, flex: 1 },

  successCard:       { alignItems: 'center', padding: Spacing.xl, marginTop: Spacing.xl },
  successIconWrap:   { marginBottom: Spacing.lg },
  successTitle:      { ...Typography.h1, marginBottom: 10, textAlign: 'center' },
  successSub:        { ...Typography.bodyM, textAlign: 'center', marginBottom: Spacing.lg },
  successNote:       { ...Typography.bodyS, textAlign: 'center', marginBottom: Spacing.xl },
  backToLogin:       { flexDirection: 'row', alignItems: 'center', gap: 8 },
  backToLoginText:   { ...Typography.bodyM, color: Colors.primary, fontWeight: '600' },
});
