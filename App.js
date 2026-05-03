// App.js — Root entry point  v4
// ─────────────────────────────────────────────────────────────
// Provider tree:
//   GestureHandlerRootView
//     → ErrorBoundary
//       → ToastProvider       (in-app notifications)
//         → AuthProvider      (Firebase auth + session-expired modal)
//           → GestureProvider (gesture library + prefs)
//             → RootNavigator (auth-gated screens)
// ─────────────────────────────────────────────────────────────
import 'react-native-gesture-handler'; // MUST be first

import React, { useEffect, useCallback, useState } from 'react';
import { StatusBar }              from 'expo-status-bar';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import * as SplashScreenExpo      from 'expo-splash-screen';

import ErrorBoundary              from './src/components/ErrorBoundary';
import { ToastProvider }          from './src/components/Toast';
import { AuthProvider }           from './src/context/AuthContext';
import { GestureProvider }        from './src/context/GestureContext';
import RootNavigator              from './src/navigation/RootNavigator';
import { incrementCounter, STORAGE_KEYS } from './src/utils/storage';
import { initSentry, Sentry }     from './src/utils/sentry';

// Initialize Sentry before anything else renders
initSentry();

SplashScreenExpo.preventAutoHideAsync();

function App() {
  const [appReady, setAppReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        await incrementCounter(STORAGE_KEYS.SESSION_COUNT);
      } catch (_) {}
      setAppReady(true);
    })();
  }, []);

  const onLayoutRootView = useCallback(async () => {
    if (appReady) await SplashScreenExpo.hideAsync();
  }, [appReady]);

  if (!appReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }} onLayout={onLayoutRootView}>
      <StatusBar style="light" backgroundColor="transparent" translucent />
      <ErrorBoundary>
        <ToastProvider>
          <AuthProvider>
            <GestureProvider>
              <RootNavigator />
            </GestureProvider>
          </AuthProvider>
        </ToastProvider>
      </ErrorBoundary>
    </GestureHandlerRootView>
  );
}

// Wrap with Sentry for automatic crash reporting
export default Sentry.wrap(App);
