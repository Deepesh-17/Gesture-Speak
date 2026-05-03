// src/styles/theme.js
// ─────────────────────────────────────────────────────────────
// GestureSpeak Design System
// Dark cyberpunk-minimal aesthetic with neon accents
// ─────────────────────────────────────────────────────────────

export const Colors = {
  // Backgrounds
  bg: '#0A0A0F',
  bgCard: '#12121A',
  bgElevated: '#1A1A26',
  bgInput: '#0F0F18',

  // Primary accent — electric cyan
  primary: '#00E5FF',
  primaryDim: '#00B8CC',
  primaryGlow: 'rgba(0,229,255,0.15)',
  primaryBorder: 'rgba(0,229,255,0.3)',

  // Secondary accent — vivid violet
  secondary: '#7C4DFF',
  secondaryDim: '#5E35B1',
  secondaryGlow: 'rgba(124,77,255,0.15)',

  // Status colors
  success: '#00E676',
  successGlow: 'rgba(0,230,118,0.15)',
  warning: '#FFD600',
  warningGlow: 'rgba(255,214,0,0.15)',
  error: '#FF1744',
  errorGlow: 'rgba(255,23,68,0.15)',

  // Text
  textPrimary: '#F0F0FF',
  textSecondary: '#8888AA',
  textMuted: '#4A4A6A',
  textInverse: '#0A0A0F',

  // Borders & Dividers
  border: 'rgba(255,255,255,0.06)',
  borderBright: 'rgba(255,255,255,0.12)',

  // Confidence meter
  confHigh: '#00E676',
  confMid: '#FFD600',
  confLow: '#FF1744',

  // Gradient stops
  gradientStart: '#00E5FF',
  gradientEnd: '#7C4DFF',
};

export const Typography = {
  // Display — Bold, geometric
  displayXL: { fontSize: 42, fontWeight: '800', letterSpacing: -1.5, color: Colors.textPrimary },
  displayL:  { fontSize: 32, fontWeight: '700', letterSpacing: -1,   color: Colors.textPrimary },
  displayM:  { fontSize: 24, fontWeight: '700', letterSpacing: -0.5, color: Colors.textPrimary },

  // Headings
  h1: { fontSize: 22, fontWeight: '700', letterSpacing: -0.3, color: Colors.textPrimary },
  h2: { fontSize: 18, fontWeight: '600', letterSpacing: -0.2, color: Colors.textPrimary },
  h3: { fontSize: 16, fontWeight: '600', letterSpacing: 0,    color: Colors.textPrimary },

  // Body
  bodyL: { fontSize: 16, fontWeight: '400', lineHeight: 24, color: Colors.textSecondary },
  bodyM: { fontSize: 14, fontWeight: '400', lineHeight: 22, color: Colors.textSecondary },
  bodyS: { fontSize: 12, fontWeight: '400', lineHeight: 18, color: Colors.textMuted },

  // Labels
  labelL: { fontSize: 13, fontWeight: '600', letterSpacing: 0.8, color: Colors.textSecondary },
  labelM: { fontSize: 11, fontWeight: '600', letterSpacing: 1,   color: Colors.textMuted },
  labelXS: { fontSize: 10, fontWeight: '700', letterSpacing: 1.2, color: Colors.textMuted },

  // Special
  mono: { fontSize: 13, fontFamily: 'monospace', color: Colors.primary },
  badge: { fontSize: 11, fontWeight: '700', letterSpacing: 0.5 },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

export const Radii = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  round: 999,
};

export const Shadows = {
  glow: {
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  },
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 6,
  },
  subtle: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 3,
  },
};
