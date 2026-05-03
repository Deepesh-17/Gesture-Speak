// src/utils/firebase.js
// ─────────────────────────────────────────────────────────────
// Firebase initialization — Auth only (no Firestore needed;
// gesture data lives in AsyncStorage for offline-first speed)
// ─────────────────────────────────────────────────────────────
import { initializeApp, getApps } from 'firebase/app';
import {
  initializeAuth,
  getReactNativePersistence,
  GoogleAuthProvider,
} from 'firebase/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import Constants from 'expo-constants';

const {
  firebaseApiKey,
  firebaseAuthDomain,
  firebaseProjectId,
  firebaseStorageBucket,
  firebaseMessagingSenderId,
  firebaseAppId,
} = Constants.expoConfig?.extra ?? {};

const firebaseConfig = {
  apiKey:            firebaseApiKey            ?? 'REPLACE_ME',
  authDomain:        firebaseAuthDomain        ?? 'REPLACE_ME',
  projectId:         firebaseProjectId         ?? 'REPLACE_ME',
  storageBucket:     firebaseStorageBucket     ?? 'REPLACE_ME',
  messagingSenderId: firebaseMessagingSenderId ?? 'REPLACE_ME',
  appId:             firebaseAppId             ?? 'REPLACE_ME',
};

// Prevent double-init in fast-refresh
const app = getApps().length === 0
  ? initializeApp(firebaseConfig)
  : getApps()[0];

export const auth = initializeAuth(app, {
  persistence: getReactNativePersistence(AsyncStorage),
});

export const googleProvider = new GoogleAuthProvider();
googleProvider.addScope('profile');
googleProvider.addScope('email');

export default app;
