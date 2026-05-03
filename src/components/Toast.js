// src/components/Toast.js
// ─────────────────────────────────────────────────────────────
// Lightweight in-app toast / snackbar system.
//
// Usage:
//   import { useToast, ToastContainer } from '../components/Toast';
//
//   // In any screen:
//   const { showToast } = useToast();
//   showToast('Gesture saved!', 'success');
//
//   // In App root (once):
//   <ToastContainer />
// ─────────────────────────────────────────────────────────────
import React, {
  createContext, useContext, useRef, useState, useCallback,
} from 'react';
import {
  View, Text, Animated, StyleSheet, SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

// ── Context ──────────────────────────────────────────────────
const ToastContext = createContext(null);

const ICONS = {
  success: { name: 'checkmark-circle', color: Colors.success },
  error:   { name: 'alert-circle',     color: Colors.error   },
  info:    { name: 'information-circle',color: Colors.primary },
  warning: { name: 'warning',           color: Colors.warning },
};

// ── Provider (wrap your app root) ───────────────────────────
export function ToastProvider({ children }) {
  const [toasts, setToasts]   = useState([]);
  const timeoutRefs           = useRef({});

  const showToast = useCallback((message, type = 'info', duration = 2800) => {
    const id  = Date.now().toString();
    const anim = new Animated.Value(0);

    setToasts(prev => [...prev, { id, message, type, anim }]);

    // Slide in
    Animated.spring(anim, {
      toValue: 1, friction: 8, tension: 60, useNativeDriver: true,
    }).start();

    // Auto-dismiss
    timeoutRefs.current[id] = setTimeout(() => dismissToast(id, anim), duration);
  }, []);

  const dismissToast = useCallback((id, anim) => {
    clearTimeout(timeoutRefs.current[id]);
    Animated.timing(anim, {
      toValue: 0, duration: 220, useNativeDriver: true,
    }).start(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
    });
  }, []);

  return (
    <ToastContext.Provider value={{ showToast }}>
      {children}
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
    </ToastContext.Provider>
  );
}

export const useToast = () => {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be inside ToastProvider');
  return ctx;
};

// ── Container (rendered by Provider) ────────────────────────
function ToastContainer({ toasts, onDismiss }) {
  return (
    <View style={styles.container} pointerEvents="none">
      {toasts.map(toast => (
        <ToastItem
          key={toast.id}
          toast={toast}
          onDismiss={onDismiss}
        />
      ))}
    </View>
  );
}

function ToastItem({ toast, onDismiss }) {
  const { name: iconName, color: iconColor } = ICONS[toast.type] ?? ICONS.info;

  const translateY = toast.anim.interpolate({
    inputRange:  [0, 1],
    outputRange: [60, 0],
  });
  const opacity = toast.anim;

  return (
    <Animated.View
      style={[styles.toast, { opacity, transform: [{ translateY }] }]}
    >
      <Ionicons name={iconName} size={18} color={iconColor} />
      <Text style={styles.message} numberOfLines={2}>{toast.message}</Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    bottom: 100, left: 0, right: 0,
    alignItems: 'center',
    zIndex: 9999,
    gap: 8,
    paddingHorizontal: Spacing.lg,
  },
  toast: {
    flexDirection: 'row', alignItems: 'center', gap: 10,
    backgroundColor: Colors.bgElevated,
    borderWidth: 1, borderColor: Colors.borderBright,
    borderRadius: Radii.round,
    paddingHorizontal: Spacing.md,
    paddingVertical: 12,
    maxWidth: 340,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 8,
  },
  message: {
    ...Typography.bodyM,
    color: Colors.textPrimary,
    fontWeight: '500',
    flex: 1,
  },
});
