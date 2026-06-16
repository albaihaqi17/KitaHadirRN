// User's attendance history list. Ported from HistoryActivity.kt + HistoryAdapter.kt.
import React, { useCallback, useState, useMemo } from 'react';
import {
  View, Text, FlatList, Image, TouchableOpacity, StyleSheet, Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import Animated, { FadeInDown, Layout } from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { useColors } from '../theme';
import { getAttendanceByOwner, deleteAttendance } from '../db/database';
import { haptic } from '../utils/haptics';
import { useAuth } from '../context/AuthContext';

export default function HistoryScreen({ navigation }) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { username } = useAuth();
  const [records, setRecords] = useState([]);

  const load = useCallback(async () => {
    setRecords(await getAttendanceByOwner(username));
  }, [username]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const confirmDelete = (id) => {
    Alert.alert('Delete record?', 'This action cannot be undone.', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => { haptic.medium(); await deleteAttendance(id); load(); },
      },
    ]);
  };

  if (records.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="time-outline" size={48} color={c.textMuted} />
        <Text style={{ color: c.textMuted, marginTop: 8 }}>No attendance yet</Text>
      </View>
    );
  }

  return (
    <FlatList
      style={{ backgroundColor: c.bg }}
      contentContainerStyle={{ padding: 16 }}
      data={records}
      keyExtractor={(item) => String(item.id)}
      renderItem={({ item, index }) => (
        <Animated.View
          entering={FadeInDown.delay(index * 60).duration(400)}
          layout={Layout.springify()}
        >
          <TouchableOpacity
            style={styles.row}
            onPress={() => navigation.navigate('Detail', { record: item })}
            onLongPress={() => confirmDelete(item.id)}
          >
            {item.photo ? (
              <Image source={{ uri: item.photo }} style={styles.thumb} />
            ) : (
              <View style={[styles.thumb, styles.thumbPlaceholder]}>
                <Ionicons name="person" size={24} color={c.textMuted} />
              </View>
            )}
            <View style={{ flex: 1 }}>
              <Text style={styles.name}>{item.nama}</Text>
              <Text style={styles.meta}>
                {item.jenis ? `${item.jenis} · ` : ''}{new Date(item.tanggal).toLocaleString('en-US')}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>{item.lokasi}</Text>
            </View>
            <Ionicons name="chevron-forward" size={18} color={c.textMuted} />
          </TouchableOpacity>
        </Animated.View>
      )}
    />
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    empty: { flex: 1, backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' },
    row: { backgroundColor: c.card, borderRadius: 12, padding: 10, flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 },
    thumb: { width: 50, height: 50, borderRadius: 8 },
    thumbPlaceholder: { backgroundColor: c.bg, alignItems: 'center', justifyContent: 'center' },
    name: { fontSize: 15, fontWeight: '600', color: c.text },
    meta: { fontSize: 12, color: c.textMuted },
  });
}
