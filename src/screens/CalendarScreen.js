// Kalender kehadiran bulanan. Hari yang ada absensinya ditandai titik.
import React, { useCallback, useMemo, useState } from 'react';
import { View, Text, StyleSheet, Pressable, ScrollView } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeIn } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme';
import { getAttendanceByOwner } from '../db/database';
import { haptic } from '../utils/haptics';
import { useAuth } from '../context/AuthContext';

const WEEKDAYS = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
const MONTHS = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'];

const dayKey = (y, m, d) =>
  `${y}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

export default function CalendarScreen() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { username } = useAuth();
  const [records, setRecords] = useState([]);
  const [cursor, setCursor] = useState(() => { const d = new Date(); return { year: d.getFullYear(), month: d.getMonth() }; });
  const [selected, setSelected] = useState(null);

  useFocusEffect(useCallback(() => {
    (async () => setRecords(await getAttendanceByOwner(username)))();
  }, [username]));

  // Map hari -> jumlah absensi pada bulan yang ditampilkan.
  const counts = useMemo(() => {
    const map = {};
    records.forEach((r) => {
      const d = new Date(r.tanggal);
      const key = dayKey(d.getFullYear(), d.getMonth(), d.getDate());
      map[key] = (map[key] || 0) + 1;
    });
    return map;
  }, [records]);

  const firstWeekday = new Date(cursor.year, cursor.month, 1).getDay();
  const daysInMonth = new Date(cursor.year, cursor.month + 1, 0).getDate();
  const today = new Date();

  // Susun sel kalender (kotak kosong untuk hari sebelum tanggal 1).
  const cells = [];
  for (let i = 0; i < firstWeekday; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const move = (delta) => {
    haptic.light();
    setSelected(null);
    let m = cursor.month + delta;
    let y = cursor.year;
    if (m < 0) { m = 11; y -= 1; }
    if (m > 11) { m = 0; y += 1; }
    setCursor({ year: y, month: m });
  };

  const presentDays = Object.keys(counts).filter((k) => k.startsWith(`${cursor.year}-${String(cursor.month + 1).padStart(2, '0')}`)).length;
  const selectedKey = selected ? dayKey(cursor.year, cursor.month, selected) : null;

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <View style={styles.header}>
        <Pressable onPress={() => move(-1)} hitSlop={10}>
          <Ionicons name="chevron-back" size={24} color={c.primary} />
        </Pressable>
        <Text style={styles.monthLabel}>{MONTHS[cursor.month]} {cursor.year}</Text>
        <Pressable onPress={() => move(1)} hitSlop={10}>
          <Ionicons name="chevron-forward" size={24} color={c.primary} />
        </Pressable>
      </View>

      <View style={styles.card}>
        <View style={styles.weekRow}>
          {WEEKDAYS.map((w) => (
            <Text key={w} style={styles.weekday}>{w}</Text>
          ))}
        </View>

        <View style={styles.grid}>
          {cells.map((d, i) => {
            if (d === null) return <View key={`e${i}`} style={styles.cell} />;
            const key = dayKey(cursor.year, cursor.month, d);
            const hasData = !!counts[key];
            const isToday = today.getFullYear() === cursor.year && today.getMonth() === cursor.month && today.getDate() === d;
            const isSelected = selected === d;
            return (
              <Pressable
                key={key}
                style={styles.cell}
                onPress={() => { haptic.light(); setSelected(d); }}
              >
                <View style={[
                  styles.dayCircle,
                  isToday && { borderWidth: 1.5, borderColor: c.primary },
                  isSelected && { backgroundColor: c.primary },
                ]}>
                  <Text style={[styles.dayText, isSelected && { color: '#fff' }]}>{d}</Text>
                </View>
                {hasData && <View style={[styles.dot, isSelected && { backgroundColor: '#fff' }]} />}
              </Pressable>
            );
          })}
        </View>
      </View>

      <Animated.View entering={FadeIn} style={styles.summary}>
        <Ionicons name="checkmark-circle" size={18} color={c.success} />
        <Text style={{ color: c.text }}>
          {selectedKey
            ? (counts[selectedKey]
                ? `Tanggal ${selected}: ${counts[selectedKey]} absensi`
                : `Tanggal ${selected}: tidak ada absensi`)
            : `${presentDays} hari hadir di bulan ini`}
        </Text>
      </Animated.View>
    </ScrollView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14 },
    monthLabel: { fontSize: 17, fontWeight: '600', color: c.text },
    card: { backgroundColor: c.card, borderRadius: 16, padding: 12 },
    weekRow: { flexDirection: 'row', marginBottom: 8 },
    weekday: { flex: 1, textAlign: 'center', fontSize: 12, color: c.textMuted, fontWeight: '500' },
    grid: { flexDirection: 'row', flexWrap: 'wrap' },
    cell: { width: `${100 / 7}%`, alignItems: 'center', paddingVertical: 4 },
    dayCircle: { width: 34, height: 34, borderRadius: 17, alignItems: 'center', justifyContent: 'center' },
    dayText: { fontSize: 14, color: c.text },
    dot: { width: 5, height: 5, borderRadius: 3, backgroundColor: c.success, marginTop: 2 },
    summary: { flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 16, backgroundColor: c.card, borderRadius: 12, padding: 14 },
  });
}
