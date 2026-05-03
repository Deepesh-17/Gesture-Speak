// src/components/ErrorBoundary.js
// ─────────────────────────────────────────────────────────────
// Catches JS errors in the component tree and shows a
// graceful fallback instead of a white crash screen.
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary]', error, info.componentStack);
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null });
  };

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <View style={styles.container}>
        <Text style={styles.emoji}>⚠️</Text>
        <Text style={styles.title}>Something went wrong</Text>
        <Text style={styles.message}>
          {this.state.error?.message ?? 'An unexpected error occurred.'}
        </Text>
        <TouchableOpacity style={styles.btn} onPress={this.handleReset}>
          <Text style={styles.btnText}>Try Again</Text>
        </TouchableOpacity>
      </View>
    );
  }
}

const styles = StyleSheet.create({
  container: {
    flex: 1, backgroundColor: Colors.bg,
    alignItems: 'center', justifyContent: 'center',
    padding: Spacing.xl,
  },
  emoji:   { fontSize: 56, marginBottom: Spacing.lg },
  title:   { ...Typography.h1, marginBottom: Spacing.sm, textAlign: 'center' },
  message: { ...Typography.bodyM, textAlign: 'center', marginBottom: Spacing.xl },
  btn: {
    backgroundColor: Colors.primary, borderRadius: Radii.round,
    paddingHorizontal: Spacing.xl, paddingVertical: 14,
  },
  btnText: { ...Typography.h3, color: Colors.bg, fontWeight: '700' },
});
