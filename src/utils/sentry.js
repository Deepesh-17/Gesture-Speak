// src/utils/sentry.js
// ─────────────────────────────────────────────────────────────
// Sentry initialization wrapper.
// Replace YOUR_SENTRY_DSN with your actual DSN from:
//   https://sentry.io → Project → Settings → Client Keys (DSN)
// ─────────────────────────────────────────────────────────────
import * as Sentry from '@sentry/react-native';

const SENTRY_DSN = 'https://c46776c387730c96a84e8b20fb2f2abb@o4511325718577152.ingest.us.sentry.io/4511326420729856'; // ← replace this

export function initSentry() {
  if (!SENTRY_DSN || SENTRY_DSN === 'YOUR_SENTRY_DSN') {
    console.warn('[Sentry] DSN not configured — error reporting disabled.');
    return;
  }

  Sentry.init({
    dsn: SENTRY_DSN,
    // Send 20% of transactions in production; adjust as needed
    tracesSampleRate: 0.2,
    // Capture unhandled promises
    enableNative: true,
    // Attach breadcrumbs from console calls
    attachStacktrace: true,
    environment: __DEV__ ? 'development' : 'production',
  });
}

export { Sentry };
