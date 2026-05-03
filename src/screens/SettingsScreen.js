// src/screens/SettingsScreen.js
import React, { useState, useRef } from 'react';
import {
  View, Text, ScrollView, TouchableOpacity,
  StyleSheet, Switch, Alert, Modal, TextInput, ActivityIndicator,
} from 'react-native';
import { Ionicons }       from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { BlurView }       from 'expo-blur';
import { useAuth }        from '../context/AuthContext';
import { useGestures }    from '../context/GestureContext';
import { GlassCard, SectionHeader } from '../components/UI';
import { useToast }       from '../components/Toast';
import { shareGestures }  from '../utils/gestureExport';
import { Colors, Typography, Spacing, Radii } from '../styles/theme';

export default function SettingsScreen({ navigation }) {
  const { user, signOut, deleteAccount } = useAuth();
  const { showToast }                    = useToast();
  const { prefs, updatePrefs, allGestures, customGestures } = useGestures();

  // ── Dev mode Easter egg ──────────────────────────────────
  const [versionTaps, setVersionTaps] = useState(0);
  const tapTimeoutRef = useRef(null);

  const handleVersionTap = () => {
    const n = versionTaps + 1;
    setVersionTaps(n);
    clearTimeout(tapTimeoutRef.current);
    tapTimeoutRef.current = setTimeout(() => setVersionTaps(0), 2000);
    if (n === 5) {
      setVersionTaps(0);
      showToast('🛠️ Developer mode unlocked!', 'info');
      navigation.navigate('AdminRecorder');
    } else if (n >= 2) {
      showToast(`${5 - n} more taps to unlock dev tools`, 'info');
    }
  };

  // ── Export ───────────────────────────────────────────────
  const handleExport = async () => {
    if (customGestures.length === 0) {
      showToast('No custom gestures to export', 'info');
      return;
    }
    const result = await shareGestures(customGestures);
    if (!result.success) showToast('Export failed: ' + result.error, 'error');
  };

  // ── Sign out ─────────────────────────────────────────────
  const handleSignOut = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: signOut },
    ]);
  };

  // ── Delete account state ─────────────────────────────────
  const [showDeleteModal,  setShowDeleteModal]  = useState(false);
  const [deletePassword,   setDeletePassword]   = useState('');
  const [deleteError,      setDeleteError]      = useState('');
  const [deleteLoading,    setDeleteLoading]    = useState(false);
  const [showDeletePass,   setShowDeletePass]   = useState(false);

  const openDeleteModal = () => {
    setDeletePassword('');
    setDeleteError('');
    setShowDeleteModal(true);
  };

  const closeDeleteModal = () => {
    if (deleteLoading) return;
    setShowDeleteModal(false);
    setDeletePassword('');
    setDeleteError('');
  };

  const handleDeleteAccount = async () => {
    if (!deletePassword.trim()) return;
    setDeleteError('');
    setDeleteLoading(true);
    try {
      await deleteAccount(deletePassword);
      // onAuthStateChanged fires → RootNavigator redirects to Auth automatically
    } catch (e) {
      if (e.code === 'auth/google-only') {
        setDeleteError(
          'Your account uses Google Sign-In. Please sign out, sign in with your password, then try again.'
        );
      } else if (
        e.code === 'auth/wrong-password' ||
        e.code === 'auth/invalid-credential'
      ) {
        setDeleteError('Incorrect password. Please try again.');
      } else if (e.code === 'auth/requires-recent-login') {
        setDeleteError('Please sign out and sign in again before deleting your account.');
      } else {
        setShowDeleteModal(false);
        showToast('Account deletion failed — please try again', 'error');
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  // ── Sub-components ───────────────────────────────────────
  const SettingRow = ({ icon, label, sublabel, right, onPress, danger }) => (
    <TouchableOpacity
      style={styles.settingRow}
      onPress={onPress}
      activeOpacity={onPress ? 0.7 : 1}
      disabled={!onPress}
    >
      <View style={[styles.iconWrap, danger && styles.iconWrapDanger]}>
        <Ionicons name={icon} size={18} color={danger ? Colors.error : Colors.primary} />
      </View>
      <View style={styles.settingText}>
        <Text style={[styles.settingLabel, danger && { color: Colors.error }]}>{label}</Text>
        {sublabel && <Text style={styles.settingSub}>{sublabel}</Text>}
      </View>
      {right ?? (onPress && (
        <Ionicons name="chevron-forward" size={16} color={Colors.textMuted} />
      ))}
    </TouchableOpacity>
  );

  const LanguageOption = ({ code, flag, name }) => {
    const active = prefs.language === code;
    return (
      <TouchableOpacity
        style={[styles.langOption, active && styles.langOptionActive]}
        onPress={() => updatePrefs({ language: code })}
      >
        <Text style={styles.langFlag}>{flag}</Text>
        <Text style={[styles.langName, active && styles.langNameActive]}>{name}</Text>
        {active && <Ionicons name="checkmark-circle" size={18} color={Colors.primary} style={{ marginLeft: 'auto' }} />}
      </TouchableOpacity>
    );
  };

  return (
    <>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.content}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Header ── */}
        <View style={styles.header}>
          <Text style={styles.title}>Settings</Text>
        </View>

        {/* ── Profile card ── */}
        <GlassCard style={styles.profileCard}>
          <LinearGradient
            colors={[Colors.primary, Colors.secondary]}
            style={styles.avatarGrad}
            start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }}
          >
            <Text style={styles.avatarText}>
              {(user?.displayName?.[0] ?? user?.email?.[0] ?? '?').toUpperCase()}
            </Text>
          </LinearGradient>
          <View style={styles.profileInfo}>
            <Text style={styles.profileName}>{user?.displayName ?? 'User'}</Text>
            <Text style={styles.profileEmail}>{user?.email}</Text>
          </View>
          <View style={styles.profileStats}>
            <Text style={styles.statNum}>{allGestures.length}</Text>
            <Text style={styles.statLabel}>Gestures</Text>
          </View>
        </GlassCard>

        {/* ── Language ── */}
        <SectionHeader title="Language & Speech" style={styles.section} />
        <GlassCard style={styles.card}>
          <LanguageOption code="en" flag="🇬🇧" name="English" />
          <View style={styles.divider} />
          <LanguageOption code="hi" flag="🇮🇳" name="Hindi (हिंदी)" />
        </GlassCard>

        {/* ── TTS ── */}
        <SectionHeader title="Text-to-Speech" style={styles.section} />
        <GlassCard style={styles.card}>
          <SettingRow
            icon="volume-high-outline"
            label="Enable TTS"
            sublabel="Read detected gestures aloud"
            right={
              <Switch
                value={prefs.ttsEnabled}
                onValueChange={(v) => updatePrefs({ ttsEnabled: v })}
                trackColor={{ false: Colors.border, true: Colors.primaryDim }}
                thumbColor={prefs.ttsEnabled ? Colors.primary : Colors.textMuted}
              />
            }
          />
          <View style={styles.divider} />
          <SettingRow
            icon="flash-outline"
            label="Auto-Speak"
            sublabel="Speak immediately on detection"
            right={
              <Switch
                value={prefs.autoSpeak}
                onValueChange={(v) => updatePrefs({ autoSpeak: v })}
                trackColor={{ false: Colors.border, true: Colors.primaryDim }}
                thumbColor={prefs.autoSpeak ? Colors.primary : Colors.textMuted}
              />
            }
          />
        </GlassCard>

        {/* ── Detection ── */}
        <SectionHeader title="Detection" style={styles.section} />
        <GlassCard style={styles.card}>
          <SettingRow
            icon="phone-portrait-outline"
            label="Haptic Feedback"
            sublabel="Vibrate on gesture detection"
            right={
              <Switch
                value={prefs.hapticFeedback}
                onValueChange={(v) => updatePrefs({ hapticFeedback: v })}
                trackColor={{ false: Colors.border, true: Colors.primaryDim }}
                thumbColor={prefs.hapticFeedback ? Colors.primary : Colors.textMuted}
              />
            }
          />
          <View style={styles.divider} />
          <View style={styles.settingRow}>
            <View style={styles.iconWrap}>
              <Ionicons name="analytics-outline" size={18} color={Colors.primary} />
            </View>
            <View style={styles.settingText}>
              <Text style={styles.settingLabel}>Min. Confidence</Text>
              <Text style={styles.settingSub}>{prefs.confidenceThreshold}% threshold</Text>
            </View>
            <View style={styles.threshRow}>
              <TouchableOpacity
                onPress={() => updatePrefs({ confidenceThreshold: Math.max(30, prefs.confidenceThreshold - 5) })}
                style={styles.threshBtn}
              >
                <Ionicons name="remove" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
              <Text style={styles.threshValue}>{prefs.confidenceThreshold}</Text>
              <TouchableOpacity
                onPress={() => updatePrefs({ confidenceThreshold: Math.min(90, prefs.confidenceThreshold + 5) })}
                style={styles.threshBtn}
              >
                <Ionicons name="add" size={16} color={Colors.textPrimary} />
              </TouchableOpacity>
            </View>
          </View>
        </GlassCard>

        {/* ── Library stats ── */}
        <SectionHeader title="Gesture Library" style={styles.section} />
        <View style={styles.statsRow}>
          {[
            { label: 'Default', value: allGestures.filter(g => g.type === 'default').length, color: Colors.secondary },
            { label: 'Custom',  value: customGestures.length, color: Colors.primary },
            { label: 'Total',   value: allGestures.length,    color: Colors.success },
          ].map(s => (
            <GlassCard key={s.label} style={styles.statCard}>
              <Text style={[styles.bigStat, { color: s.color }]}>{s.value}</Text>
              <Text style={styles.statCardLabel}>{s.label}</Text>
            </GlassCard>
          ))}
        </View>

        {/* ── About ── */}
        <SectionHeader title="About" style={styles.section} />
        <GlassCard style={styles.card}>
          <TouchableOpacity onPress={handleVersionTap} activeOpacity={0.7}>
            <SettingRow
              icon="information-circle-outline"
              label="Version"
              sublabel={`GestureSpeak v1.0.0${versionTaps > 0 ? ` (${versionTaps}/5)` : ''}`}
            />
          </TouchableOpacity>
          <View style={styles.divider} />
          <SettingRow icon="code-slash-outline" label="Tech Stack" sublabel="Expo • MediaPipe • Firebase" />
        </GlassCard>

        {/* ── Backup / Export ── */}
        <SectionHeader title="Backup" style={styles.section} />
        <GlassCard style={styles.card}>
          <SettingRow
            icon="share-outline"
            label="Export Custom Gestures"
            sublabel={customGestures.length > 0 ? `${customGestures.length} gestures ready to share` : 'No custom gestures yet'}
            onPress={handleExport}
          />
        </GlassCard>

        {/* ── Sign out ── */}
        <GlassCard style={[styles.card, { marginTop: Spacing.lg }]}>
          <SettingRow
            icon="log-out-outline"
            label="Sign Out"
            onPress={handleSignOut}
            danger
          />
        </GlassCard>

        {/* ── Danger Zone ── */}
        <SectionHeader title="Danger Zone" style={[styles.section, { marginTop: Spacing.xl }]} />
        <View style={styles.dangerZone}>
          <View style={styles.dangerHeader}>
            <Ionicons name="warning-outline" size={16} color={Colors.error} />
            <Text style={styles.dangerHeaderText}>Irreversible actions</Text>
          </View>
          <GlassCard style={[styles.card, styles.dangerCard]}>
            <SettingRow
              icon="trash-outline"
              label="Delete Account"
              sublabel="Permanently remove your account and all data"
              onPress={openDeleteModal}
              danger
            />
          </GlassCard>
        </View>

        <View style={{ height: 100 }} />
      </ScrollView>

      {/* ── Delete Account Modal ── */}
      <Modal
        visible={showDeleteModal}
        transparent
        animationType="slide"
        statusBarTranslucent
        onRequestClose={closeDeleteModal}
      >
        <View style={dm.overlay}>
          <BlurView intensity={20} tint="dark" style={StyleSheet.absoluteFill} />
          <View style={dm.sheet}>
            {/* Handle bar */}
            <View style={dm.handle} />

            <Text style={dm.title}>Delete Account</Text>
            <Text style={dm.warning}>
              This will permanently delete:
            </Text>
            <View style={dm.bulletList}>
              {[
                'All your custom gestures',
                'Your preferences and settings',
                'Your usage history',
                'Your account — this cannot be undone',
              ].map((item) => (
                <View key={item} style={dm.bullet}>
                  <View style={dm.bulletDot} />
                  <Text style={dm.bulletText}>{item}</Text>
                </View>
              ))}
            </View>

            <Text style={dm.inputLabel}>Enter your password to confirm</Text>
            <View style={dm.inputWrap}>
              <TextInput
                style={dm.input}
                value={deletePassword}
                onChangeText={(t) => { setDeletePassword(t); setDeleteError(''); }}
                placeholder="Your password"
                placeholderTextColor={Colors.textMuted}
                secureTextEntry={!showDeletePass}
                autoCapitalize="none"
                editable={!deleteLoading}
              />
              <TouchableOpacity
                style={dm.eyeBtn}
                onPress={() => setShowDeletePass(v => !v)}
              >
                <Ionicons
                  name={showDeletePass ? 'eye-off' : 'eye'}
                  size={18}
                  color={Colors.textMuted}
                />
              </TouchableOpacity>
            </View>

            {deleteError ? (
              <View style={dm.errorRow}>
                <Ionicons name="alert-circle" size={14} color={Colors.error} />
                <Text style={dm.errorText}>{deleteError}</Text>
              </View>
            ) : null}

            <View style={dm.btnRow}>
              <TouchableOpacity
                style={dm.cancelBtn}
                onPress={closeDeleteModal}
                disabled={deleteLoading}
              >
                <Text style={dm.cancelText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  dm.deleteBtn,
                  (!deletePassword.trim() || deleteLoading) && dm.deleteBtnDisabled,
                ]}
                onPress={handleDeleteAccount}
                disabled={!deletePassword.trim() || deleteLoading}
              >
                {deleteLoading ? (
                  <ActivityIndicator size="small" color="#fff" />
                ) : (
                  <Text style={dm.deleteText}>Delete my account</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

// ── Styles ────────────────────────────────────────────────────
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: Colors.bg },
  content:   { padding: Spacing.lg, paddingTop: 60 },

  header:    { marginBottom: Spacing.lg },
  title:     { ...Typography.h1 },

  profileCard:  { flexDirection: 'row', alignItems: 'center', gap: Spacing.md, marginBottom: Spacing.xl },
  avatarGrad:   { width: 52, height: 52, borderRadius: 26, alignItems: 'center', justifyContent: 'center' },
  avatarText:   { fontSize: 22, fontWeight: '700', color: Colors.bg },
  profileInfo:  { flex: 1 },
  profileName:  { ...Typography.h3 },
  profileEmail: { ...Typography.bodyS, marginTop: 2 },
  profileStats: { alignItems: 'center' },
  statNum:      { ...Typography.h2, color: Colors.primary },
  statLabel:    { ...Typography.labelXS },

  section: { marginBottom: Spacing.sm, marginTop: Spacing.lg },
  card:    { padding: 0, overflow: 'hidden' },
  divider: { height: 1, backgroundColor: Colors.border, marginLeft: 56 },

  settingRow: {
    flexDirection: 'row', alignItems: 'center',
    paddingHorizontal: Spacing.md, paddingVertical: 14, gap: Spacing.sm,
  },
  iconWrap:       {
    width: 32, height: 32, borderRadius: 10,
    backgroundColor: Colors.primaryGlow, borderWidth: 1, borderColor: Colors.primaryBorder,
    alignItems: 'center', justifyContent: 'center',
  },
  iconWrapDanger: { backgroundColor: Colors.errorGlow, borderColor: Colors.error + '40' },
  settingText:    { flex: 1 },
  settingLabel:   { ...Typography.h3, fontSize: 14 },
  settingSub:     { ...Typography.bodyS, marginTop: 1 },

  langOption:       { flexDirection: 'row', alignItems: 'center', gap: Spacing.sm, paddingHorizontal: Spacing.md, paddingVertical: 14 },
  langOptionActive: { backgroundColor: Colors.primaryGlow },
  langFlag:         { fontSize: 24 },
  langName:         { ...Typography.bodyM, flex: 1 },
  langNameActive:   { color: Colors.primary, fontWeight: '600' },

  threshRow:   { flexDirection: 'row', alignItems: 'center', gap: 8 },
  threshBtn:   { width: 28, height: 28, borderRadius: 8, backgroundColor: Colors.bgElevated, alignItems: 'center', justifyContent: 'center' },
  threshValue: { ...Typography.h3, color: Colors.primary, width: 32, textAlign: 'center' },

  statsRow:      { flexDirection: 'row', gap: Spacing.sm, marginBottom: Spacing.sm },
  statCard:      { flex: 1, alignItems: 'center', paddingVertical: Spacing.md },
  bigStat:       { ...Typography.displayM },
  statCardLabel: { ...Typography.labelM, marginTop: 2 },

  dangerZone: { marginBottom: Spacing.sm },
  dangerHeader: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    marginBottom: 8,
  },
  dangerHeaderText: { ...Typography.labelM, color: Colors.error },
  dangerCard: { borderWidth: 1, borderColor: Colors.error + '30' },
});

// Delete modal styles
const dm = StyleSheet.create({
  overlay: {
    flex: 1, justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.6)',
  },
  sheet: {
    backgroundColor: '#12121A',
    borderTopLeftRadius: 28, borderTopRightRadius: 28,
    borderWidth: 1, borderBottomWidth: 0,
    borderColor: 'rgba(255,255,255,0.08)',
    padding: Spacing.lg,
    paddingBottom: 48,
  },
  handle: {
    width: 40, height: 4, borderRadius: 2,
    backgroundColor: Colors.border,
    alignSelf: 'center', marginBottom: Spacing.lg,
  },
  title:   { ...Typography.h1, marginBottom: 12 },
  warning: { ...Typography.bodyM, marginBottom: 10 },

  bulletList: { marginBottom: Spacing.lg, gap: 6 },
  bullet:     { flexDirection: 'row', alignItems: 'center', gap: 8 },
  bulletDot:  { width: 5, height: 5, borderRadius: 3, backgroundColor: Colors.error },
  bulletText: { ...Typography.bodyS, color: Colors.error },

  inputLabel: { ...Typography.labelL, marginBottom: 8 },
  inputWrap:  {
    flexDirection: 'row', alignItems: 'center',
    backgroundColor: Colors.bgInput,
    borderRadius: Radii.md, borderWidth: 1, borderColor: Colors.border,
    paddingHorizontal: Spacing.sm, marginBottom: 10,
  },
  input: { flex: 1, color: Colors.textPrimary, fontSize: 15, paddingVertical: 12 },
  eyeBtn: { padding: 6 },

  errorRow: {
    flexDirection: 'row', alignItems: 'center',
    gap: 6, marginBottom: 12,
  },
  errorText: { ...Typography.bodyS, color: Colors.error, flex: 1 },

  btnRow: { flexDirection: 'row', gap: Spacing.sm, marginTop: Spacing.sm },
  cancelBtn: {
    flex: 1, paddingVertical: 14, borderRadius: Radii.round,
    backgroundColor: Colors.bgElevated, borderWidth: 1, borderColor: Colors.border,
    alignItems: 'center',
  },
  cancelText: { ...Typography.h3, color: Colors.textSecondary },
  deleteBtn: {
    flex: 2, paddingVertical: 14, borderRadius: Radii.round,
    backgroundColor: Colors.error, alignItems: 'center', justifyContent: 'center',
  },
  deleteBtnDisabled: { opacity: 0.4 },
  deleteText: { ...Typography.h3, color: '#fff', fontWeight: '700' },
});
