// Layar inti: selfie + lokasi otomatis (peta) + geofence radius kantor + tanggal + keterangan.
// Pengganti AbsenActivity.kt.
import React, { useEffect, useState, useMemo } from 'react';
import {
  View, Text, TextInput, StyleSheet, Image, ScrollView, Alert, Platform,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import MapView, { Marker, Circle } from 'react-native-maps';
import * as Location from 'expo-location';
import * as ImagePicker from 'expo-image-picker';
import DateTimePicker from '@react-native-community/datetimepicker';
import { useColors } from '../theme';
import { insertAttendance } from '../db/database';
import { haptic } from '../utils/haptics';
import { useAuth } from '../context/AuthContext';
import { OFFICE, distanceMeters } from '../config';
import PressableScale from '../components/PressableScale';

export default function AbsenScreen() {
  const c = useColors();
  const styles = useMemo(() => makeStyles(c), [c]);
  const { username } = useAuth();

  const [jenis, setJenis] = useState('Masuk'); // Masuk / Pulang
  const [nama, setNama] = useState(username || '');
  const [tanggal, setTanggal] = useState(new Date());
  const [showPicker, setShowPicker] = useState(false);
  const [keterangan, setKeterangan] = useState('');
  const [photo, setPhoto] = useState(null);
  const [coords, setCoords] = useState(null);
  const [alamat, setAlamat] = useState('');
  const [loadingLoc, setLoadingLoc] = useState(false);

  useEffect(() => { detectLocation(); }, []);

  // Jarak ke kantor & status di dalam/di luar radius.
  const distance = coords ? distanceMeters(coords, OFFICE) : null;
  const insideRadius = distance != null && distance <= OFFICE.radiusMeters;

  const detectLocation = async () => {
    setLoadingLoc(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      if (status !== 'granted') {
        Alert.alert('Izin ditolak', 'Aktifkan izin lokasi untuk absen.');
        return;
      }

      // Coba lokasi terkini; kalau gagal/timeout, pakai lokasi terakhir yang diketahui.
      let loc = null;
      try {
        loc = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      } catch (e) {
        loc = await Location.getLastKnownPositionAsync();
      }
      if (!loc) {
        Alert.alert(
          'Lokasi belum tersedia',
          'Di emulator: buka Extended Controls (⋯) → Location → isi koordinat → SET LOCATION, lalu ketuk "Deteksi lokasi saya" lagi.'
        );
        return;
      }

      setCoords({ latitude: loc.coords.latitude, longitude: loc.coords.longitude });

      // Ubah koordinat ke alamat. Kalau gagal (sering di emulator), tampilkan koordinat saja.
      try {
        const places = await Location.reverseGeocodeAsync(loc.coords);
        if (places.length > 0) {
          const p = places[0];
          setAlamat([p.name, p.district, p.city, p.region, p.country].filter(Boolean).join(', '));
        } else {
          setAlamat(`${loc.coords.latitude.toFixed(5)}, ${loc.coords.longitude.toFixed(5)}`);
        }
      } catch (geoErr) {
        setAlamat(`${loc.coords.latitude.toFixed(5)}, ${loc.coords.longitude.toFixed(5)}`);
      }
    } catch (e) {
      Alert.alert('Gagal', 'Tidak bisa mendapatkan lokasi. Periksa GPS/koneksi.');
    } finally {
      setLoadingLoc(false);
    }
  };

  const takeSelfie = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Izin ditolak', 'Aktifkan izin kamera.');
      return;
    }
    const result = await ImagePicker.launchCameraAsync({
      cameraType: ImagePicker.CameraType.front,
      quality: 0.5,
      base64: true,
    });
    if (!result.canceled) {
      haptic.light();
      const asset = result.assets[0];
      setPhoto({ uri: asset.uri, base64: asset.base64 });
    }
  };

  const save = async () => {
    if (!photo || !nama.trim() || !keterangan.trim() || !coords) {
      haptic.error();
      Alert.alert('Belum lengkap', 'Foto, nama, keterangan, dan lokasi wajib diisi.');
      return;
    }
    if (!insideRadius) {
      haptic.error();
      Alert.alert('Di luar lokasi', `Anda berada ${distance} m dari ${OFFICE.name}. Absen hanya dalam radius ${OFFICE.radiusMeters} m.`);
      return;
    }
    await insertAttendance({
      owner: username,
      nama: nama.trim(),
      photo: photo.base64 ? `data:image/jpeg;base64,${photo.base64}` : null,
      tanggal: tanggal.toISOString(),
      lokasi: alamat,
      latitude: coords.latitude,
      longitude: coords.longitude,
      keterangan: keterangan.trim(),
      jenis,
    });
    haptic.success();
    Alert.alert('Berhasil', `Absen ${jenis} berhasil. Tunggu info selanjutnya ya!`);
    setPhoto(null);
    setKeterangan('');
    setTanggal(new Date());
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={{ padding: 16 }}>
      <Text style={styles.label}>JENIS ABSEN</Text>
      <View style={styles.segment}>
        {['Masuk', 'Pulang'].map((j) => {
          const active = jenis === j;
          return (
            <PressableScale
              key={j}
              style={[styles.segmentItem, active && { backgroundColor: c.primary }]}
              onPress={() => { haptic.light(); setJenis(j); }}
            >
              <Ionicons
                name={j === 'Masuk' ? 'log-in-outline' : 'log-out-outline'}
                size={18}
                color={active ? '#fff' : c.text}
              />
              <Text style={[styles.segmentText, { color: active ? '#fff' : c.text }]}>Absen {j}</Text>
            </PressableScale>
          );
        })}
      </View>

      <Text style={styles.label}>FOTO SELFIE</Text>
      <PressableScale style={styles.photoBox} onPress={takeSelfie}>
        {photo ? (
          <Image source={{ uri: photo.uri }} style={styles.photo} />
        ) : (
          <View style={{ alignItems: 'center' }}>
            <Ionicons name="camera" size={32} color={c.primary} />
            <Text style={{ color: c.primary, marginTop: 6 }}>Ketuk untuk ambil foto</Text>
          </View>
        )}
      </PressableScale>

      <Text style={styles.label}>DATA</Text>
      <TextInput style={styles.input} placeholder="Nama" placeholderTextColor={c.textMuted} value={nama} onChangeText={setNama} />

      <PressableScale style={styles.input} onPress={() => setShowPicker(true)}>
        <Text style={{ color: c.text }}>{tanggal.toLocaleString('id-ID')}</Text>
      </PressableScale>
      {showPicker && (
        <DateTimePicker
          value={tanggal}
          mode="datetime"
          onChange={(e, d) => { setShowPicker(Platform.OS === 'ios'); if (d) setTanggal(d); }}
        />
      )}

      <TextInput
        style={[styles.input, { height: 70 }]}
        placeholder="Keterangan"
        placeholderTextColor={c.textMuted}
        multiline
        value={keterangan}
        onChangeText={setKeterangan}
      />

      <Text style={styles.label}>LOKASI</Text>
      <View style={styles.card}>
        <Text style={{ marginBottom: 8, color: c.text }}>
          <Ionicons name="location" size={14} color={c.primary} />{' '}
          {loadingLoc ? 'Mendeteksi lokasi…' : (alamat || 'Lokasi belum terdeteksi')}
        </Text>

        {distance != null && (
          <View style={[styles.badge, { backgroundColor: insideRadius ? c.success : c.danger }]}>
            <Ionicons name={insideRadius ? 'checkmark-circle' : 'alert-circle'} size={14} color="#fff" />
            <Text style={styles.badgeText}>
              {insideRadius
                ? `Dalam radius ${OFFICE.name} (${distance} m)`
                : `Di luar radius — ${distance} m dari ${OFFICE.name}`}
            </Text>
          </View>
        )}

        {coords && (
          <MapView
            style={styles.map}
            region={{ ...coords, latitudeDelta: 0.01, longitudeDelta: 0.01 }}
            pointerEvents="none"
          >
            <Marker coordinate={coords} title="Lokasi Anda" />
            <Marker coordinate={OFFICE} title={OFFICE.name} pinColor="blue" />
            <Circle
              center={OFFICE}
              radius={OFFICE.radiusMeters}
              strokeColor={c.primary}
              fillColor="rgba(37,99,235,0.15)"
            />
          </MapView>
        )}
        {!coords && !loadingLoc && (
          <PressableScale onPress={detectLocation}>
            <Text style={{ color: c.primary }}>Deteksi lokasi saya</Text>
          </PressableScale>
        )}
      </View>

      <PressableScale
        style={[styles.button, (!insideRadius) && { backgroundColor: c.textMuted }]}
        onPress={save}
      >
        <Text style={styles.buttonText}>
          {insideRadius ? `Kirim Absen ${jenis}` : 'Absen tidak tersedia di sini'}
        </Text>
      </PressableScale>
    </ScrollView>
  );
}

function makeStyles(c) {
  return StyleSheet.create({
    container: { flex: 1, backgroundColor: c.bg },
    label: { fontSize: 12, color: c.textMuted, marginBottom: 6, marginTop: 8 },
    segment: { flexDirection: 'row', backgroundColor: c.card, borderRadius: 12, padding: 4, gap: 4, marginBottom: 6 },
    segmentItem: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 11, borderRadius: 9 },
    segmentText: { fontSize: 14, fontWeight: '500' },
    photoBox: { backgroundColor: c.card, borderRadius: 12, height: 160, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
    photo: { width: '100%', height: '100%' },
    input: { backgroundColor: c.card, color: c.text, borderRadius: 10, padding: 14, fontSize: 15, marginBottom: 10, justifyContent: 'center' },
    card: { backgroundColor: c.card, borderRadius: 12, padding: 12 },
    map: { width: '100%', height: 160, borderRadius: 8 },
    badge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingVertical: 6, paddingHorizontal: 10, borderRadius: 8, marginBottom: 10, alignSelf: 'flex-start' },
    badgeText: { color: '#fff', fontSize: 12, fontWeight: '600' },
    button: { backgroundColor: c.primary, borderRadius: 10, padding: 15, alignItems: 'center', marginTop: 18 },
    buttonText: { color: '#fff', fontSize: 16, fontWeight: '600' },
  });
}
