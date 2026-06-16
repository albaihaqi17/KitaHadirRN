// Detail satu catatan absensi: foto besar, info lengkap, dan peta lokasi.
import React, { useMemo } from 'react';
import { View, Text, Image, ScrollView, StyleSheet } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import MapView, { Marker } from 'react-native-maps';
import { useColors } from '../theme';

export default function AttendanceDetailScreen({ route }) {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { record } = route.params;
  const coords = { latitude: record.latitude, longitude: record.longitude };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      {record.photo && (
        <Animated.View entering={FadeInDown.duration(450)}>
          <Image source={{ uri: record.photo }} style={styles.photo} />
        </Animated.View>
      )}

      <Animated.View entering={FadeInDown.delay(100).duration(450)} style={styles.card}>
        <Info label="Nama" value={record.nama} c={c} />
        <Info label="Tanggal" value={new Date(record.tanggal).toLocaleString('id-ID')} c={c} />
        <Info label="Keterangan" value={record.keterangan} c={c} />
        <Info label="Lokasi" value={record.lokasi} c={c} last />
      </Animated.View>

      <Animated.View entering={FadeInDown.delay(200).duration(450)}>
        <MapView
          style={styles.map}
          region={{ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
          pointerEvents="none"
        >
          <Marker coordinate={coords} title={record.nama} />
        </MapView>
      </Animated.View>
    </ScrollView>
  );
}

function Info({ label, value, c, last }) {
  return (
    <View style={{ paddingVertical: 10, borderBottomWidth: last ? 0 : StyleSheet.hairlineWidth, borderBottomColor: c.border }}>
      <Text style={{ fontSize: 12, color: c.textMuted, marginBottom: 2 }}>{label}</Text>
      <Text style={{ fontSize: 15, color: c.text }}>{value}</Text>
    </View>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    photo: { width: '100%', height: 280, borderRadius: 16, marginBottom: 16 },
    card: { backgroundColor: c.card, borderRadius: 16, paddingHorizontal: 14, marginBottom: 16 },
    map: { width: '100%', height: 220, borderRadius: 16 },
  });
}
