// src/hooks/useTTS.js
// ─────────────────────────────────────────────────────────────
// Text-to-speech hook wrapping expo-speech.
//
// Features:
//  • Language-aware (en-US / hi-IN)
//  • Speaking state tracking
//  • Queue: only the latest speak() wins (stops previous)
//  • Safe stop on unmount
// ─────────────────────────────────────────────────────────────
import { useState, useCallback, useRef, useEffect } from 'react';
import * as Speech from 'expo-speech';

// Language code → BCP-47 locale used by TTS engine
const LOCALE_MAP = {
  en: 'en-US',
  hi: 'hi-IN',
};

// Slightly different rate per language for naturalness
const RATE_MAP = {
  en: 0.92,
  hi: 0.85,
};

export default function useTTS({ language = 'en', enabled = true } = {}) {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      Speech.stop().catch(() => {});
    };
  }, []);

  /**
   * Speak a text string.
   * @param {string} text
   * @param {object} [options] — override language / rate
   */
  const speak = useCallback(async (text, options = {}) => {
    if (!enabled || !text?.trim()) return;

    const lang   = options.language ?? language;
    const locale = LOCALE_MAP[lang] ?? 'en-US';
    const rate   = options.rate ?? RATE_MAP[lang] ?? 0.9;

    try {
      // Stop anything currently playing
      const speaking = await Speech.isSpeakingAsync();
      if (speaking) await Speech.stop();

      if (!mountedRef.current) return;

      setIsSpeaking(true);

      Speech.speak(text, {
        language: locale,
        rate,
        pitch:  options.pitch ?? 1.0,
        onDone: () => { if (mountedRef.current) setIsSpeaking(false); },
        onStopped: () => { if (mountedRef.current) setIsSpeaking(false); },
        onError: () => { if (mountedRef.current) setIsSpeaking(false); },
      });
    } catch (e) {
      console.warn('[TTS] speak error:', e.message);
      setIsSpeaking(false);
    }
  }, [enabled, language]);

  /**
   * Speak a detection result.
   * Uses hindi_label if language === 'hi', else label.
   */
  const speakDetection = useCallback((detection) => {
    if (!detection) return;
    const text = language === 'hi'
      ? (detection.hindi_label ?? detection.label)
      : detection.label;
    speak(text);
  }, [speak, language]);

  /**
   * Stop speaking immediately.
   */
  const stop = useCallback(async () => {
    try {
      await Speech.stop();
      if (mountedRef.current) setIsSpeaking(false);
    } catch (_) {}
  }, []);

  return { speak, speakDetection, stop, isSpeaking };
}
