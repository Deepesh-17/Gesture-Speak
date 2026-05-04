// src/navigation/RootNavigator.js
// ─────────────────────────────────────────────────────────────
// Auth-gated + onboarding-gated navigation root.
//
// Flow:
//   not logged in  → AuthNavigator  (Splash → Login / Signup)
//   logged in,
//   first time     → OnboardingScreen
//   logged in,
//   returning      → AppNavigator   (Tabs)
// ─────────────────────────────────────────────────────────────
import React from 'react';
import { View, ActivityIndicator } from 'react-native';
import { NavigationContainer }     from '@react-navigation/native';
import { createStackNavigator }    from '@react-navigation/stack';

import { useAuth }       from '../context/AuthContext';
import useOnboarding     from '../hooks/useOnboarding';
import { Colors }        from '../styles/theme';

import AuthNavigator     from './AuthNavigator';
import AppNavigator      from './AppNavigator';
import OnboardingScreen  from '../screens/OnboardingScreen';

const Root = createStackNavigator();

// Shared fade-transition for all root-level screens
const FADE = {
  headerShown: false,
  cardStyleInterpolator: ({ current }) => ({
    cardStyle: { opacity: current.progress },
  }),
};

export default function RootNavigator() {
  const { user, authReady }                      = useAuth();
  const { onboardingDone, loading: obLoading, completeOnboarding } = useOnboarding();

  const loading = !authReady || obLoading;

  if (loading) {
    return (
      <View style={{
        flex: 1,
        backgroundColor: Colors.bg,
        alignItems: 'center',
        justifyContent: 'center',
      }}>
        <ActivityIndicator size="large" color={Colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Root.Navigator screenOptions={FADE}>
        {!user ? (
          // ── Not authenticated ─────────────────────────────
          <Root.Screen name="Auth" component={AuthNavigator} />
        ) : !onboardingDone ? (
          // ── Authenticated, first run ──────────────────────
          <Root.Screen name="Onboarding">
            {(props) => <OnboardingScreen {...props} onComplete={completeOnboarding} />}
          </Root.Screen>
        ) : (
          // ── Authenticated, returning user ─────────────────
          <Root.Screen name="App" component={AppNavigator} />
        )}
      </Root.Navigator>
    </NavigationContainer>
  );
}
