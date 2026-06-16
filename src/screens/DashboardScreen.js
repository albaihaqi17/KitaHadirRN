// Home: live clock, today's check-in status, attendance streak, and last-7-days chart.
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { View, Text, ScrollView, StyleSheet } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme';
import { getAttendanceByOwner } from '../db/database';
import { useAuth } from '../context/AuthContext';

const dayKey = (d) => new Date(d).toISOString().slice(0, 10);
const DAY_LABELS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function DashboardScreen() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { username } = useAuth();
  const [records, setRecords] = useState([]);
  const [now, setNow] = useState(new Date());

  // Live digital clock.
  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  useFocusEffect(useCallback(() => {
    (async () => setRecords(await getAttendanceByOwner(username)))();
  }, [username]));

  // Compute statistics from the data.
  const stats = useMemo(() => {
    const days = new Set(records.map((r) => dayKey(r.tanggal)));
    const today = dayKey(new Date());
    const checkedInToday = days.has(today);

    // Streak: count backwards from today while consecutive days have attendance.
    let streak = 0;
    const cursor = new Date();
    while (days.has(dayKey(cursor))) {
      streak += 1;
      cursor.setDate(cursor.getDate() - 1);
    }

    // Last 7 days chart.
    const week = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const key = dayKey(d);
      week.push({
        label: DAY_LABELS[d.getDay()],
        count: records.filter((r) => dayKey(r.tanggal) === key).length,
      });
    }
    const maxCount = Math.max(1, ...week.map((w) => w.count));

    // Today's check-in & check-out times (for the check-in / check-out feature).
    const todayRecords = records.filter((r) => dayKey(r.tanggal) === today);
    const inList = todayRecords.filter((r) => r.jenis === 'Check In').map((r) => new Date(r.tanggal));
    const outList = todayRecords.filter((r) => r.jenis === 'Check Out').map((r) => new Date(r.tanggal));
    const checkInTime = inList.length ? new Date(Math.min(...inList)) : null;
    const checkOutTime = outList.length ? new Date(Math.max(...outList)) : null;
    let duration = null;
    if (checkInTime && checkOutTime && checkOutTime > checkInTime) {
      const mins = Math.round((checkOutTime - checkInTime) / 60000);
      duration = `${Math.floor(mins / 60)}h ${mins % 60}m`;
    }

    return { checkedInToday, streak, week, maxCount, total: records.length, checkInTime, checkOutTime, duration };
  }, [records]);

  const timeFmt = (d) => d ? d.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }) : '--:--';

  const clock = now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Animated.View entering={FadeInDown.duration(450)} style={styles.clockCard}>
        <Text style={styles.hello}>Hello, {username} 👋</Text>
        <Text style={styles.clock}>{clock}</Text>
        <Text style={styles.date}>{dateStr}</Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(100).duration(450)}
        style={[styles.statusCard, { backgroundColor: stats.checkedInToday ? c.success : c.card }]}>
        <Ionicons
          name={stats.checkedInToday ? 'checkmark-circle' : 'alert-circle-outline'}
          size={28}
          color={stats.checkedInToday ? '#fff' : c.textMuted}
        />
        <Text style={[styles.statusText, { color: stats.checkedInToday ? '#fff' : c.text }]}>
          {stats.checkedInToday ? "You've checked in today" : "You haven't checked in today"}
        </Text>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(130).duration(450)} style={styles.checkCard}>
        <View style={styles.checkItem}>
          <Ionicons name="log-in-outline" size={22} color={c.success} />
          <Text style={styles.checkLabel}>Check In</Text>
          <Text style={styles.checkTime}>{timeFmt(stats.checkInTime)}</Text>
        </View>
        <View style={styles.checkDivider} />
        <View style={styles.checkItem}>
          <Ionicons name="log-out-outline" size={22} color={c.danger} />
          <Text style={styles.checkLabel}>Check Out</Text>
          <Text style={styles.checkTime}>{timeFmt(stats.checkOutTime)}</Text>
        </View>
        <View style={styles.checkDivider} />
        <View style={styles.checkItem}>
          <Ionicons name="time-outline" size={22} color={c.primary} />
          <Text style={styles.checkLabel}>Duration</Text>
          <Text style={styles.checkTime}>{stats.duration || '--'}</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(150).duration(450)} style={styles.statRow}>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stats.streak}</Text>
          <Text style={styles.statLabel}>Day streak</Text>
        </View>
        <View style={styles.statBox}>
          <Text style={styles.statNum}>{stats.total}</Text>
          <Text style={styles.statLabel}>Total records</Text>
        </View>
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(450)} style={styles.chartCard}>
        <Text style={styles.chartTitle}>Last 7 days</Text>
        <View style={styles.chart}>
          {stats.week.map((w, i) => (
            <View key={i} style={styles.barCol}>
              <View style={styles.barTrack}>
                <View style={[styles.bar, { height: `${(w.count / stats.maxCount) * 100}%` }]} />
              </View>
              <Text style={styles.barLabel}>{w.label}</Text>
            </View>
          ))}
        </View>
      </Animated.View>
    </ScrollView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    clockCard: { backgroundColor: c.card, borderRadius: 16, padding: 20, alignItems: 'center', marginBottom: 14 },
    hello: { fontSize: 15, color: c.textMuted, marginBottom: 6 },
    clock: { fontSize: 40, fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] },
    date: { fontSize: 13, color: c.textMuted, marginTop: 4 },
    statusCard: { borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 },
    statusText: { fontSize: 16, fontWeight: '600' },
    checkCard: { backgroundColor: c.card, borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', marginBottom: 14 },
    checkItem: { flex: 1, alignItems: 'center', gap: 2 },
    checkLabel: { fontSize: 12, color: c.textMuted },
    checkTime: { fontSize: 16, fontWeight: '700', color: c.text, fontVariant: ['tabular-nums'] },
    checkDivider: { width: StyleSheet.hairlineWidth, height: 40, backgroundColor: c.border },
    statRow: { flexDirection: 'row', gap: 12, marginBottom: 14 },
    statBox: { flex: 1, backgroundColor: c.card, borderRadius: 16, padding: 16, alignItems: 'center' },
    statNum: { fontSize: 30, fontWeight: '700', color: c.primary },
    statLabel: { fontSize: 12, color: c.textMuted, marginTop: 4 },
    chartCard: { backgroundColor: c.card, borderRadius: 16, padding: 16 },
    chartTitle: { fontSize: 14, fontWeight: '600', color: c.text, marginBottom: 12 },
    chart: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-end', height: 120 },
    barCol: { flex: 1, alignItems: 'center' },
    barTrack: { width: 18, height: 100, backgroundColor: c.track, borderRadius: 6, justifyContent: 'flex-end', overflow: 'hidden' },
    bar: { width: '100%', backgroundColor: c.primary, borderRadius: 6 },
    barLabel: { fontSize: 11, color: c.textMuted, marginTop: 6 },
  });
}
