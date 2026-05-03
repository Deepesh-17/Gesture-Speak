// src/navigation/AuthNavigator.js
import React from 'react';
import { createStackNavigator } from '@react-navigation/stack';
import { Colors } from '../styles/theme';

import SplashScreen        from '../screens/SplashScreen';
import LoginScreen         from '../screens/LoginScreen';
import SignupScreen        from '../screens/SignupScreen';
import ForgotPasswordScreen from '../screens/ForgotPasswordScreen';

const Stack = createStackNavigator();

const SLIDE = {
  headerShown: false,
  cardStyleInterpolator: ({ current, layouts }) => ({
    cardStyle: {
      transform: [{
        translateX: current.progress.interpolate({
          inputRange:  [0, 1],
          outputRange: [layouts.screen.width, 0],
        }),
      }],
    },
  }),
};

export default function AuthNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{ headerShown: false, cardStyle: { backgroundColor: Colors.bg } }}
    >
      <Stack.Screen
        name="Splash"
        component={SplashScreen}
        options={{ cardStyleInterpolator: () => ({}) }} // no animation for splash
      />
      <Stack.Screen name="Login"          component={LoginScreen}          options={SLIDE} />
      <Stack.Screen name="Signup"         component={SignupScreen}         options={SLIDE} />
      <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={SLIDE} />
    </Stack.Navigator>
  );
}
