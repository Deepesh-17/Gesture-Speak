// src/navigation/AppNavigator.js
import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator }     from '@react-navigation/stack';
import { Ionicons }                 from '@expo/vector-icons';
import { Colors, Typography }       from '../styles/theme';
import { BlurView }                 from 'expo-blur';

import HomeScreen       from '../screens/HomeScreen';
import CameraScreen     from '../screens/CameraScreen';
import GestureListScreen from '../screens/GestureListScreen';
import AddGestureScreen  from '../screens/AddGestureScreen';
import EditGestureScreen from '../screens/EditGestureScreen';
import GestureDetailScreen from '../screens/GestureDetailScreen';
import SettingsScreen       from '../screens/SettingsScreen';
import AdminRecorderScreen from '../screens/AdminRecorderScreen';

const Tab   = createBottomTabNavigator();
const Stack = createStackNavigator();

// ── Gesture Stack (List + Add + Edit) ───────────────────────
function GestureStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="GestureList"   component={GestureListScreen}   />
      <Stack.Screen name="AddGesture"    component={AddGestureScreen}    />
      <Stack.Screen name="EditGesture"   component={EditGestureScreen}   />
      <Stack.Screen name="GestureDetail" component={GestureDetailScreen} />
    </Stack.Navigator>
  );
}

// ── Tab bar icon ─────────────────────────────────────────────
function TabIcon({ name, focused, label }) {
  return (
    <View style={tabStyles.iconWrap}>
      <Ionicons
        name={focused ? name : `${name}-outline`}
        size={22}
        color={focused ? Colors.primary : Colors.textMuted}
      />
      <Text style={[tabStyles.label, focused && tabStyles.labelActive]}>
        {label}
      </Text>
    </View>
  );
}

// ── Settings Stack (Settings + Admin Recorder) ──────────────
function SettingsStack() {
  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="SettingsMain"   component={SettingsScreen}       />
      <Stack.Screen name="AdminRecorder"  component={AdminRecorderScreen}  />
    </Stack.Navigator>
  );
}

// ── Bottom Tab Navigator ─────────────────────────────────────
export default function AppNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarStyle: tabStyles.bar,
        tabBarBackground: () => (
          <BlurView intensity={60} tint="dark" style={StyleSheet.absoluteFill} />
        ),
        tabBarShowLabel: false,
      }}
    >
      <Tab.Screen
        name="Home"
        component={HomeScreen}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="home" focused={focused} label="Home" /> }}
      />
      <Tab.Screen
        name="Camera"
        component={CameraScreen}
        options={{
          tabBarIcon: ({ focused }) => (
            <View style={[tabStyles.cameraBtn, focused && tabStyles.cameraBtnActive]}>
              <Ionicons name="hand-left" size={26} color={focused ? Colors.bg : Colors.primary} />
            </View>
          ),
        }}
      />
      <Tab.Screen
        name="Gestures"
        component={GestureStack}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="list" focused={focused} label="Gestures" /> }}
      />
      <Tab.Screen
        name="Settings"
        component={SettingsStack}
        options={{ tabBarIcon: ({ focused }) => <TabIcon name="settings" focused={focused} label="Settings" /> }}
      />
    </Tab.Navigator>
  );
}

const tabStyles = StyleSheet.create({
  bar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 80,
    borderTopWidth: 1,
    borderTopColor: Colors.border,
    backgroundColor: 'transparent',
    elevation: 0,
  },
  iconWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingTop: 8,
    gap: 3,
  },
  label: { ...Typography.labelXS, color: Colors.textMuted },
  labelActive: { color: Colors.primary },
  cameraBtn: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: Colors.primaryGlow,
    borderWidth: 1.5,
    borderColor: Colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: -12,
  },
  cameraBtnActive: {
    backgroundColor: Colors.primary,
    shadowColor: Colors.primary,
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.6,
    shadowRadius: 12,
    elevation: 10,
  },
});
