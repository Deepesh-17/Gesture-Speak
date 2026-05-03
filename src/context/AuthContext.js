// src/context/AuthContext.js
// ─────────────────────────────────────────────────────────────
// Provides: user, loading, authError, clearAuthError,
//           signIn, signUp, signOut, googleSignIn,
//           reauthenticate, deleteAccount,
//           sessionExpired, clearSessionExpired
// ─────────────────────────────────────────────────────────────
import React, {
  createContext, useContext, useState, useEffect, useRef,
} from 'react';
import {
  Modal, View, Text, TouchableOpacity, StyleSheet, ActivityIndicator,
} from 'react-native';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  onIdTokenChanged,
  GoogleAuthProvider,
  signInWithCredential,
  updateProfile,
  EmailAuthProvider,
  reauthenticateWithCredential,
  deleteUser,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Constants from 'expo-constants';
import { auth } from '../utils/firebase';
import { firebaseErrorMessage } from '../utils/firebaseErrorMessage';
import { Sentry } from '../utils/sentry';

// All AsyncStorage keys the app writes (both namespaces)
const ALL_STORAGE_KEYS = [
  '@gestures:custom',
  '@gestures:prefs',
  '@gestures:usage',
  '@gs:custom_gestures',
  '@gs:user_prefs',
  '@gs:usage_counts',
  '@gs:onboarding_done',
  '@gs:last_used',
  '@gs:session_count',
];

const AuthContext = createContext(null);

GoogleSignin.configure({
  webClientId: Constants.expoConfig?.extra?.googleWebClientId,
});

// ── Session-Expired Modal ─────────────────────────────────────
function SessionExpiredModal({ visible, onSignIn }) {
  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={() => {}} // non-dismissible
    >
      <View style={modal.overlay}>
        <View style={modal.card}>
          <Text style={modal.emoji}>⏱️</Text>
          <Text style={modal.title}>Session Expired</Text>
          <Text style={modal.body}>
            Your session has expired for security reasons.
            Please sign in again to continue.
          </Text>
          <TouchableOpacity style={modal.btn} onPress={onSignIn} activeOpacity={0.85}>
            <Text style={modal.btnText}>Sign In Again</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const modal = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.85)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  card: {
    backgroundColor: '#12121A',
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: 32,
    alignItems: 'center',
    width: '100%',
  },
  emoji: { fontSize: 48, marginBottom: 16 },
  title: { fontSize: 22, fontWeight: '700', color: '#F0F0FF', marginBottom: 10 },
  body:  { fontSize: 14, color: '#8888AA', textAlign: 'center', lineHeight: 22, marginBottom: 28 },
  btn: {
    backgroundColor: '#00E5FF',
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 40,
  },
  btnText: { fontSize: 16, fontWeight: '700', color: '#0A0A0F' },
});

// ─────────────────────────────────────────────────────────────
// AuthProvider
// ─────────────────────────────────────────────────────────────
export function AuthProvider({ children }) {
  const [user,           setUser]           = useState(null);
  const [authReady,      setAuthReady]      = useState(false); // True once Firebase verifies initial session
  const [loading,        setLoading]        = useState(false); // Used for button spinners during login/signup
  const [authError,      setAuthError]      = useState(null);
  const [sessionExpired, setSessionExpired] = useState(false);
  const refreshingRef = useRef(false);

  // ── Auth state listener ──────────────────────────────────
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setAuthReady(true);
      // Tag all Sentry events with the current user
      Sentry.setUser(u ? { id: u.uid, email: u.email ?? undefined } : null);
    });
    return unsub;
  }, []);

  // ── Session-expiry listener ──────────────────────────────
  useEffect(() => {
    const unsub = onIdTokenChanged(auth, async (u) => {
      if (!u || refreshingRef.current) return;
      try {
        refreshingRef.current = true;
        await u.getIdToken(true);
      } catch (e) {
        const expiryCodes = ['auth/id-token-expired', 'auth/user-token-expired'];
        if (expiryCodes.includes(e.code)) {
          setSessionExpired(true);
        }
      } finally {
        refreshingRef.current = false;
      }
    });
    return unsub;
  }, []);

  const clearAuthError     = () => setAuthError(null);
  const clearSessionExpired = () => setSessionExpired(false);

  // ── Email / Password sign-up ─────────────────────────────
  const signUp = async (email, password, displayName) => {
    setLoading(true);
    setAuthError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) await updateProfile(cred.user, { displayName });
      return { success: true };
    } catch (e) {
      const msg = firebaseErrorMessage(e);
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Email / Password sign-in ─────────────────────────────
  const signIn = async (email, password) => {
    setLoading(true);
    setAuthError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (e) {
      const msg = firebaseErrorMessage(e);
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Google sign-in ───────────────────────────────────────
  const googleSignIn = async () => {
    setLoading(true);
    setAuthError(null);
    try {
      await GoogleSignin.hasPlayServices();
      const { idToken } = await GoogleSignin.signIn();
      const credential  = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      return { success: true };
    } catch (e) {
      const msg = firebaseErrorMessage(e) || 'Google sign-in failed. Please try again.';
      setAuthError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Sign out ─────────────────────────────────────────────
  const signOut = async () => {
    setSessionExpired(false);
    try {
      await firebaseSignOut(auth);
      try { await GoogleSignin.signOut(); } catch (_) {}
    } catch (e) {
      console.warn('Sign-out error:', e);
    }
  };

  // ── Re-authenticate (email/password users only) ──────────
  const reauthenticate = async (password) => {
    const currentUser = auth.currentUser;
    if (!currentUser?.email) {
      throw Object.assign(new Error('No email on account'), {
        code: 'auth/no-email',
      });
    }
    // Detect Google-only accounts (no password provider)
    const hasPasswordProvider = currentUser.providerData.some(
      (p) => p.providerId === 'password'
    );
    if (!hasPasswordProvider) {
      throw Object.assign(
        new Error('Google-only account cannot re-authenticate with a password.'),
        { code: 'auth/google-only' }
      );
    }
    const credential = EmailAuthProvider.credential(currentUser.email, password);
    await reauthenticateWithCredential(currentUser, credential);
  };

  // ── Delete account ───────────────────────────────────────
  // Order matters — do NOT change sequence.
  const deleteAccount = async (password) => {
    // a. Re-authenticate (throws on wrong password — stops here)
    await reauthenticate(password);

    // b–d. Wipe data then delete user
    try {
      // b. Clear all local gesture/prefs data
      await AsyncStorage.multiRemove(ALL_STORAGE_KEYS);

      // c. Delete Firebase user
      await deleteUser(auth.currentUser);

      // Navigation to Login happens automatically via onAuthStateChanged
    } catch (e) {
      console.error('[AuthContext] deleteAccount error after re-auth:', e);
      throw e; // caller shows toast
    }
  };

  // ── Session-expired sign-out handler ─────────────────────
  const handleSessionSignOut = async () => {
    clearSessionExpired();
    await signOut();
  };

  return (
    <AuthContext.Provider value={{
      user,
      authReady,
      loading,
      authError,
      clearAuthError,
      sessionExpired,
      clearSessionExpired,
      signIn,
      signUp,
      signOut,
      googleSignIn,
      reauthenticate,
      deleteAccount,
    }}>
      {children}
      <SessionExpiredModal
        visible={sessionExpired}
        onSignIn={handleSessionSignOut}
      />
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};
