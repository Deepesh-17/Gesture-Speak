// src/utils/firebaseErrorMessage.js
// ─────────────────────────────────────────────────────────────
// Maps Firebase Auth error codes to human-readable messages.
// Used by AuthContext, LoginScreen, SignupScreen, and the
// account-deletion flow.
// ─────────────────────────────────────────────────────────────

export function firebaseErrorMessage(error) {
  const code = error?.code ?? '';

  const map = {
    // Sign-in
    'auth/wrong-password':          'Incorrect password. Please try again.',
    'auth/invalid-credential':      'Incorrect password. Please try again.',
    'auth/user-not-found':          'No account found with this email.',
    'auth/invalid-email':           'Please enter a valid email address.',
    'auth/user-disabled':           'This account has been disabled.',

    // Sign-up
    'auth/email-already-in-use':    'An account with this email already exists.',
    'auth/weak-password':           'Password must be at least 6 characters.',

    // Network
    'auth/network-request-failed':  'Network error. Check your connection.',
    'auth/too-many-requests':       'Too many attempts. Please wait a moment.',

    // Session / re-auth
    'auth/id-token-expired':        'Your session has expired. Please sign in again.',
    'auth/user-token-expired':      'Your session has expired. Please sign in again.',
    'auth/requires-recent-login':   'Please sign in again to continue.',

    // Google
    'auth/popup-closed-by-user':    'Google sign-in was cancelled.',
    'auth/cancelled-popup-request': 'Google sign-in was cancelled.',
  };

  return map[code] || 'Something went wrong. Please try again.';
}
