// src/screens/SignupScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, KeyboardAvoidingView, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '../context/AuthContext';
import { GradientButton, InputField, TopBar } from '../components/UI';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default function SignupScreen({ navigation }) {
  const { signUp, loading, authError: error, clearAuthError: clearError } = useAuth();
  const [name,     setName]     = useState('');
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [confirm,  setConfirm]  = useState('');
  const [localErr, setLocalErr] = useState('');

  const validate = () => {
    if (!name.trim())           return 'Please enter your name.';
    if (!email.trim())          return 'Please enter your email.';
    if (password.length < 6)    return 'Password must be at least 6 characters.';
    if (password !== confirm)   return 'Passwords do not match.';
    return null;
  };

  const handleSignup = async () => {
    clearError();
    const valErr = validate();
    if (valErr) return setLocalErr(valErr);
    setLocalErr('');
    await signUp(email.trim(), password, name.trim());
  };

  const displayError = localErr || error;

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.flex}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        <TopBar title="Create Account" onBack={() => navigation.goBack()} />

        <View style={styles.body}>
          <Text style={styles.heading}>Join GestureSpeak</Text>
          <Text style={styles.sub}>Start communicating with your hands</Text>

          {displayError && (
            <View style={styles.errorBanner}>
              <Ionicons name="alert-circle" size={16} color={Colors.error} />
              <Text style={styles.errorText}>{displayError}</Text>
            </View>
          )}

          <InputField
            label="Full Name"
            value={name}
            onChangeText={setName}
            placeholder="Jane Doe"
            autoCapitalize="words"
          />
          <InputField
            label="Email"
            value={email}
            onChangeText={setEmail}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <InputField
            label="Password"
            value={password}
            onChangeText={setPassword}
            placeholder="Min. 6 characters"
            secureTextEntry
          />
          <InputField
            label="Confirm Password"
            value={confirm}
            onChangeText={setConfirm}
            placeholder="Repeat password"
            secureTextEntry
          />

          {/* Password strength hint */}
          {password.length > 0 && (
            <View style={styles.strengthRow}>
              {[1,2,3,4].map(i => (
                <View
                  key={i}
                  style={[
                    styles.strengthBar,
                    i <= Math.min(Math.floor(password.length / 3), 4) && styles.strengthFilled,
                  ]}
                />
              ))}
              <Text style={styles.strengthLabel}>
                {password.length < 6 ? 'Weak' : password.length < 10 ? 'Fair' : password.length < 14 ? 'Good' : 'Strong'}
              </Text>
            </View>
          )}

          <GradientButton
            title="Create Account"
            onPress={handleSignup}
            loading={loading}
            icon="person-add-outline"
            style={{ marginTop: Spacing.md }}
          />

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <TouchableOpacity onPress={() => navigation.navigate('Login')}>
              <Text style={styles.footerLink}>Sign In</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex:    { flex: 1, backgroundColor: Colors.bg },
  content: { flexGrow: 1, paddingBottom: 40 },
  body:    { padding: Spacing.lg, paddingTop: Spacing.xl },

  heading: { ...Typography.displayM, marginBottom: 6 },
  sub:     { ...Typography.bodyM, marginBottom: Spacing.xl },

  errorBanner: {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.errorGlow,
    borderRadius: Radii.md, borderWidth: 1,
    borderColor: Colors.error + '40',
    padding: Spacing.sm, marginBottom: Spacing.md, gap: 8,
  },
  errorText: { ...Typography.bodyS, color: Colors.error, flex: 1 },

  strengthRow:   { flexDirection: 'row', alignItems: 'center', gap: 4, marginBottom: Spacing.md, marginTop: -4 },
  strengthBar:   { flex: 1, height: 3, borderRadius: 2, backgroundColor: Colors.border },
  strengthFilled:{ backgroundColor: Colors.success },
  strengthLabel: { ...Typography.labelM, width: 48, textAlign: 'right' },

  footer:     { flexDirection: 'row', justifyContent: 'center', marginTop: Spacing.xl },
  footerText: { ...Typography.bodyM },
  footerLink: { ...Typography.bodyM, color: Colors.primary, fontWeight: '600' },
});
