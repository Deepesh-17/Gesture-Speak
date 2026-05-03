// src/context/AuthContext.js
// ─────────────────────────────────────────────────────────────
// Provides: user, loading, signIn, signUp, signOut, googleSignIn
// ─────────────────────────────────────────────────────────────
import React, { createContext, useContext, useState, useEffect } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut as firebaseSignOut,
  onAuthStateChanged,
  GoogleAuthProvider,
  signInWithCredential,
  updateProfile,
} from 'firebase/auth';
import { GoogleSignin } from '@react-native-google-signin/google-signin';
import Constants from 'expo-constants';
import { auth } from '../utils/firebase';

const AuthContext = createContext(null);

GoogleSignin.configure({
  webClientId: Constants.expoConfig?.extra?.googleWebClientId,
});

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (u) => {
      setUser(u);
      setLoading(false);
    });
    return unsub;
  }, []);

  const clearError = () => setError(null);

  // ── Email / Password sign-up ────────────────────────────
  const signUp = async (email, password, displayName) => {
    setLoading(true);
    setError(null);
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      if (displayName) {
        await updateProfile(cred.user, { displayName });
      }
      return { success: true };
    } catch (e) {
      const msg = friendlyError(e.code);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Email / Password sign-in ────────────────────────────
  const signIn = async (email, password) => {
    setLoading(true);
    setError(null);
    try {
      await signInWithEmailAndPassword(auth, email, password);
      return { success: true };
    } catch (e) {
      const msg = friendlyError(e.code);
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Google sign-in ──────────────────────────────────────
  const googleSignIn = async () => {
    setLoading(true);
    setError(null);
    try {
      await GoogleSignin.hasPlayServices();
      const { idToken } = await GoogleSignin.signIn();
      const credential  = GoogleAuthProvider.credential(idToken);
      await signInWithCredential(auth, credential);
      return { success: true };
    } catch (e) {
      const msg = 'Google sign-in failed. Please try again.';
      setError(msg);
      return { success: false, error: msg };
    } finally {
      setLoading(false);
    }
  };

  // ── Sign out ────────────────────────────────────────────
  const signOut = async () => {
    try {
      await firebaseSignOut(auth);
      try { await GoogleSignin.signOut(); } catch (_) {}
    } catch (e) {
      console.warn('Sign-out error:', e);
    }
  };

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      error,
      clearError,
      signIn,
      signUp,
      signOut,
      googleSignIn,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
};

// ── Human-readable Firebase error messages ──────────────────
function friendlyError(code) {
  const map = {
    'auth/email-already-in-use':   'This email is already registered.',
    'auth/invalid-email':          'Please enter a valid email address.',
    'auth/weak-password':          'Password must be at least 6 characters.',
    'auth/user-not-found':         'No account found with this email.',
    'auth/wrong-password':         'Incorrect password. Please try again.',
    'auth/too-many-requests':      'Too many attempts. Please try later.',
    'auth/network-request-failed': 'Network error. Check your connection.',
    'auth/user-disabled':          'This account has been disabled.',
    'auth/invalid-credential':     'Invalid credentials. Please try again.',
  };
  return map[code] ?? 'Something went wrong. Please try again.';
}
