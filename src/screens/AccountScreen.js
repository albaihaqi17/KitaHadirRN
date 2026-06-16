// Layar akun: info pengguna, total absensi, pengatur tema, pengingat, dan logout.
import React, { useCallback, useState, useMemo, useEffect } from 'react';
import { View, Text, StyleSheet, Alert, Pressable, Switch, Platform } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { Ionicons } from '@expo/vector-icons';
import DateTimePicker from '@react-native-community/datetimepicker';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useColors, useTheme } from '../theme';
import { countAttendanceByOwner } from '../db/database';
import { haptic } from '../utils/haptics';
import { requestNotificationPermission, scheduleDailyReminder, cancelReminder } from '../utils/notifications';
import { useAuth } from '../context/AuthContext';
import PressableScale from '../components/PressableScale';

const THEME_OPTIONS = [
  { key: 'system', label: 'Sistem', icon: 'phone-portrait-outline' },
  { key: 'light', label: 'Terang', icon: 'sunny-outline' },
  { key: 'dark', label: 'Gelap', icon: 'moon-outline' },
];

const REMINDER_KEY = 'reminder_enabled';
const REMINDER_TIME_KEY = 'reminder_time'; // "HH:MM"

export default function AccountScreen() {
  const c = useColors();
  const { mode, setMode } = useTheme();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { username, logOut } = useAuth();
  const [total, setTotal] = useState(0);

  const [reminderOn, setReminderOn] = useState(false);
  const [reminderTime, setReminderTime] = useState(defaultTime());
  const [showTimePicker, setShowTimePicker] = useState(false);

  useFocusEffect(useCallback(() => {
    (async () => setTotal(await countAttendanceByOwner(username)))();
  }, [username]));

  // Pulihkan pengaturan pengingat.
  useEffect(() => {
    (async () => {
      const on = await AsyncStorage.getItem(REMINDER_KEY);
      const t = await AsyncStorage.getItem(REMINDER_TIME_KEY);
      if (on === 'true') setReminderOn(true);
      if (t) {
        const [h, m] = t.split(':').map(Number);
        const d = new Date();
        d.setHours(h, m, 0, 0);
        setReminderTime(d);
      }
    })();
  }, []);

  const toggleReminder = async (value) => {
    haptic.light();
    if (value) {
      const ok = await requestNotificationPermission();
      if (!ok) {
        Alert.alert('Izin ditolak', 'Aktifkan izin notifikasi di Pengaturan untuk memakai pengingat.');
        return;
      }
      await scheduleDailyReminder(reminderTime.getHours(), reminderTime.getMinutes());
      Alert.alert('Pengingat aktif', `Anda akan diingatkan setiap hari pukul ${fmt(reminderTime)}.`);
    } else {
      await cancelReminder();
    }
    setReminderOn(value);
    await AsyncStorage.setItem(REMINDER_KEY, String(value));
  };

  const onChangeTime = async (e, d) => {
    setShowTimePicker(Platform.OS === 'ios');
    if (!d) return;
    setReminderTime(d);
    await AsyncStorage.setItem(REMINDER_TIME_KEY, `${d.getHours()}:${d.getMinutes()}`);
    if (reminderOn) {
      await scheduleDailyReminder(d.getHours(), d.getMinutes());
    }
  };

  const confirmLogout = () => {
    Alert.alert('Yakin ingin keluar?', '', [
      { text: 'Batal', style: 'cancel' },
      { text: 'Keluar', style: 'destructive', onPress: () => { haptic.medium(); logOut(); } },
    ]);
  };

  const changeTheme = (key) => { haptic.light(); setMode(key); };

  return (
    <View style={styles.container}>
      <View style={styles.profile}>
        <Ionicons name="person-circle" size={56} color={c.primary} />
        <View>
          <Text style={styles.username}>{username}</Text>
          <Text style={styles.sub}>Pengguna KitaHadir</Text>
        </View>
      </View>

      <Text style={styles.section}>STATISTIK</Text>
      <View style={styles.stat}>
        <Text style={{ color: c.text }}>Total absensi</Text>
        <Text style={{ fontWeight: '600', color: c.text }}>{total}</Text>
      </View>

      <Text style={styles.section}>PENGINGAT ABSEN</Text>
      <View style={styles.card}>
        <View style={styles.rowBetween}>
          <Text style={{ color: c.text }}>Pengingat harian</Text>
          <Switch value={reminderOn} onValueChange={toggleReminder} trackColor={{ true: c.primary }} />
        </View>
        {reminderOn && (
          <Pressable style={[styles.rowBetween, styles.rowTop]} onPress={() => setShowTimePicker(true)}>
            <Text style={{ color: c.textMuted }}>Waktu pengingat</Text>
            <Text style={{ color: c.primary, fontWeight: '600' }}>{fmt(reminderTime)}</Text>
          </Pressable>
        )}
        {showTimePicker && (
          <DateTimePicker value={reminderTime} mode="time" is24Hour onChange={onChangeTime} />
        )}
      </View>

      <Text style={styles.section}>TAMPILAN</Text>
      <View style={styles.segment}>
        {THEME_OPTIONS.map((opt) => {
          const active = mode === opt.key;
          return (
            <Pressable
              key={opt.key}
              style={[styles.segmentItem, active && styles.segmentItemActive]}
              onPress={() => changeTheme(opt.key)}
            >
              <Ionicons name={opt.icon} size={18} color={active ? '#fff' : c.text} />
              <Text style={[styles.segmentText, { color: active ? '#fff' : c.text }]}>{opt.label}</Text>
            </Pressable>
          );
        })}
      </View>

      <PressableScale style={styles.logout} onPress={confirmLogout}>
        <Text style={styles.logoutText}>Keluar</Text>
      </PressableScale>
    </View>
  );
}

function defaultTime() {
  const d = new Date();
  d.setHours(8, 0, 0, 0);
  return d;
}

function fmt(d) {
  return d.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg, padding: 16 },
    profile: { backgroundColor: c.card, borderRadius: 12, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 14, marginBottom: 16 },
    username: { fontSize: 17, fontWeight: '600', color: c.text },
    sub: { fontSize: 12, color: c.textMuted },
    section: { fontSize: 12, color: c.textMuted, marginBottom: 6, marginLeft: 4 },
    stat: { backgroundColor: c.card, borderRadius: 12, padding: 16, flexDirection: 'row', justifyContent: 'space-between', marginBottom: 16 },
    card: { backgroundColor: c.card, borderRadius: 12, padding: 16, marginBottom: 16 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    rowTop: { marginTop: 14, paddingTop: 14, borderTopWidth: StyleSheet.hairlineWidth, borderTopColor: c.border },
    segment: { flexDirection: 'row', backgroundColor: c.card, borderRadius: 12, padding: 4, gap: 4, marginBottom: 16 },
    segmentItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10, borderRadius: 9 },
    segmentItemActive: { backgroundColor: c.primary },
    segmentText: { fontSize: 14, fontWeight: '500' },
    logout: { backgroundColor: c.card, borderRadius: 12, padding: 16, alignItems: 'center' },
    logoutText: { color: c.danger, fontSize: 16, fontWeight: '600' },
  });
}
