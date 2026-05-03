// src/screens/EditGestureScreen.js
import React, { useState } from 'react';
import {
  View, Text, ScrollView, StyleSheet, Alert,
} from 'react-native';
import { useGestures }  from '../context/GestureContext';
import { TopBar, InputField, GradientButton, GhostButton } from '../components/UI';
import { useToast } from '../components/Toast';
import { Colors, Typography, Spacing } from '../styles/theme';

const EMOJI_OPTIONS = ['✋','🤚','👋','🖐️','✌️','🤞','🤟','🤘','👆','👇','👉','👈','👍','👎','✊','🤛','🤜','🙏','🤲','🫶'];

export default function EditGestureScreen({ navigation, route }) {
  const { gesture } = route.params;
  const { editGesture, deleteGesture } = useGestures();
  const { showToast } = useToast();

  const [label,      setLabel]      = useState(gesture.label ?? '');
  const [hindiLabel, setHindiLabel] = useState(gesture.hindi_label ?? '');
  const [emoji,      setEmoji]      = useState(gesture.emoji ?? '✋');
  const [saving,     setSaving]     = useState(false);

  const handleSave = async () => {
    if (!label.trim()) {
      Alert.alert('Name required', 'Please enter a label for this gesture.');
      return;
    }
    setSaving(true);
    await editGesture(gesture.gesture_id, {
      label: label.trim(),
      hindi_label: hindiLabel.trim() || undefined,
      emoji,
    });
    setSaving(false);
    showToast('Gesture updated successfully', 'success');
    navigation.goBack();
  };

  const handleDelete = () => {
    Alert.alert(
      'Delete Gesture',
      `Permanently remove "${gesture.label}"?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: async () => {
            await deleteGesture(gesture.gesture_id);
            navigation.goBack();
          },
        },
      ]
    );
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TopBar title="Edit Gesture" onBack={() => navigation.goBack()} />
      <View style={styles.body}>
        <View style={styles.previewWrap}>
          <Text style={styles.previewEmoji}>{emoji}</Text>
          <Text style={styles.previewLabel}>{label || 'Unnamed Gesture'}</Text>
          {hindiLabel ? <Text style={styles.previewHindi}>{hindiLabel}</Text> : null}
        </View>

        <InputField
          label="Gesture Name (English)"
          value={label}
          onChangeText={setLabel}
          placeholder="Enter a name…"
          autoCapitalize="words"
        />

        <InputField
          label="Hindi Label (optional)"
          value={hindiLabel}
          onChangeText={setHindiLabel}
          placeholder='e.g. "पानी"'
        />

        <Text style={[Typography.labelL, { marginBottom: Spacing.sm }]}>Emoji</Text>
        <View style={styles.emojiGrid}>
          {EMOJI_OPTIONS.map(e => (
            <View
              key={e}
              style={[styles.emojiBtn, emoji === e && styles.emojiBtnActive]}
            >
              <Text
                style={styles.emojiOpt}
                onPress={() => setEmoji(e)}
              >{e}</Text>
            </View>
          ))}
        </View>

        <GradientButton
          title="Save Changes"
          icon="checkmark"
          onPress={handleSave}
          loading={saving}
          style={{ marginTop: Spacing.xl, marginBottom: Spacing.sm }}
        />

        <GhostButton
          title="Delete Gesture"
          icon="trash-outline"
          onPress={handleDelete}
          color={Colors.error}
          style={{ width: '100%' }}
        />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content:   { flexGrow: 1, paddingBottom: 60 },
  body:      { padding: Spacing.lg },

  previewWrap: {
    alignItems: 'center', paddingVertical: Spacing.xl,
    marginBottom: Spacing.lg,
  },
  previewEmoji: { fontSize: 64, marginBottom: 8 },
  previewLabel: { ...Typography.h1, textAlign: 'center' },
  previewHindi: { ...Typography.bodyM, color: Colors.primary, marginTop: 4 },

  emojiGrid:     { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  emojiBtn:      {
    width: 44, height: 44, borderRadius: 12,
    backgroundColor: Colors.bgCard, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center', justifyContent: 'center',
  },
  emojiBtnActive: { borderColor: Colors.primary, backgroundColor: Colors.primaryGlow },
  emojiOpt:      { fontSize: 22 },
});
