// src/hooks/useHaptics.js
// ─────────────────────────────────────────────────────────────
// Haptic feedback hook — wraps expo-haptics.
// Gracefully no-ops on web/simulator (no crash).
// ─────────────────────────────────────────────────────────────
import { useCallback } from 'react';
import * as Haptics from 'expo-haptics';
import { Platform } from 'react-native';

const isHapticsSupported = Platform.OS === 'ios' || Platform.OS === 'android';

export default function useHaptics({ enabled = true } = {}) {
  /**
   * Light tap — for minor UI interactions
   */
  const light = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
  }, [enabled]);

  /**
   * Medium tap — default for gesture detections
   */
  const medium = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium).catch(() => {});
  }, [enabled]);

  /**
   * Heavy tap — for important events (sample captured, save)
   */
  const heavy = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy).catch(() => {});
  }, [enabled]);

  /**
   * Success notification — triple-tap pattern
   */
  const success = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
  }, [enabled]);

  /**
   * Warning notification
   */
  const warning = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Warning).catch(() => {});
  }, [enabled]);

  /**
   * Error notification
   */
  const error = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error).catch(() => {});
  }, [enabled]);

  /**
   * Selection changed — lightweight tick (for list navigation, toggles)
   */
  const select = useCallback(() => {
    if (!enabled || !isHapticsSupported) return;
    Haptics.selectionAsync().catch(() => {});
  }, [enabled]);

  return { light, medium, heavy, success, warning, error, select };
}
