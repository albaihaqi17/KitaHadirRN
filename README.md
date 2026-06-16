# KitaHadir — React Native (Expo)

Aplikasi absensi **cross-platform** (Android & iOS) yang dibuat dengan **React Native + Expo**.
Versi ini bisa dikembangkan & dijalankan **di Windows (Android)**, dan build iOS-nya bisa
dilakukan **lewat cloud (Expo EAS) tanpa Mac**.

## Teknologi

| Kebutuhan | Library |
|---|---|
| UI & navigasi | React Native, React Navigation (stack + bottom tabs) |
| Penyimpanan lokal | `expo-sqlite` (pengganti Room/SQLite Android) |
| Sesi login | `@react-native-async-storage/async-storage` |
| Kamera selfie | `expo-image-picker` (kamera depan) |
| Lokasi + alamat | `expo-location` (GPS + reverse geocode) |
| Peta | `react-native-maps` |
| Pilih tanggal | `@react-native-community/datetimepicker` |
| Keamanan password | `expo-crypto` (hash SHA-256) |

## Fitur

- **Beranda/Dashboard** — jam digital live, status "sudah absen hari ini?", streak kehadiran, grafik 7 hari terakhir.
- **Login & Register** (akun lokal, password di-hash SHA-256).
- **Absen** — selfie + lokasi GPS otomatis (alamat + peta) + tanggal + keterangan.
- **Geofencing** — absen hanya boleh dalam radius kantor (lihat `src/config.js`). Di luar radius, tombol dinonaktifkan + peta menampilkan lingkaran radius.
- **Riwayat** — ketuk untuk lihat **Detail Absensi** (foto besar + peta), tekan-lama untuk hapus.
- **Akun** — info pengguna, total absensi, logout.
- **Dark mode otomatis** mengikuti tema perangkat (warna sistem khas iOS).
- **Haptic feedback** — getaran halus saat sukses/gagal/aksi penting.

### Mengubah lokasi kantor (geofence)
Edit `src/config.js` → ganti `latitude`, `longitude`, dan `radiusMeters` pada objek `OFFICE`
sesuai lokasi kantor/kampus Anda.

## Persiapan (Windows)

1. Install **Node.js LTS** (https://nodejs.org).
2. Untuk emulator Android: install **Android Studio**, buat satu virtual device (AVD).
   - *Atau* tanpa emulator: install app **Expo Go** dari Play Store di HP Android Anda.

## Menjalankan

> File-file di repo ini adalah kode sumbernya. Cara paling mulus:

```bash
# 1. Buat proyek Expo kosong (sekali saja), lalu salin folder src/ + App.js + app.json ke dalamnya:
npx create-expo-app@latest KitaHadirRN --template blank
cd KitaHadirRN

# 2. Pasang semua dependency native (versi otomatis menyesuaikan SDK):
npx expo install expo-sqlite expo-location expo-image-picker expo-crypto \
  @react-native-async-storage/async-storage react-native-maps \
  @react-native-community/datetimepicker @expo/vector-icons \
  @react-navigation/native @react-navigation/native-stack @react-navigation/bottom-tabs \
  react-native-screens react-native-safe-area-context \
  react-native-reanimated react-native-gesture-handler

# 3. Jalankan:
npx expo start
```

### Menjalankan di emulator Android Studio
1. Buka **Android Studio ▸ Device Manager**, buat & jalankan satu virtual device (mis. Pixel).
2. Di terminal proyek jalankan `npx expo start`, lalu tekan **`a`**.
3. Aplikasi otomatis terpasang & terbuka di emulator → di sini Anda bisa melihat
   **desain + animasi** secara langsung.

### Menjalankan di HP Android asli (untuk uji kamera & GPS)
- Scan QR code dari `npx expo start` dengan app **Expo Go** (dari Play Store).

> Catatan: fitur **kamera & GPS hanya berfungsi di HP asli** (Expo Go), bukan di emulator.
> Tapi **animasi & tampilan tetap terlihat di emulator**. Untuk screenshot/video
> portofolio yang menampilkan kamera & lokasi, gunakan HP asli lewat Expo Go.

## Animasi khas iOS yang sudah ditambahkan

- **Tombol memantul** saat ditekan (efek spring) — `src/components/PressableScale.js`.
- **Fade + slide-in** elemen di layar Login saat dibuka.
- **Staggered fade-in** tiap item di layar Riwayat (muncul beruntun).
- **Transisi antar-layar native** dari React Navigation (geser ala iOS).

## Build iOS TANPA Mac (Expo EAS)

```bash
npm install -g eas-cli
eas login                 # buat akun Expo gratis
eas build --platform ios  # build di cloud Apple milik Expo
```

> Untuk meng-install ke iPhone asli butuh akun Apple Developer. Tapi untuk **bukti bahwa
> kode ini benar-benar iOS-ready**, build EAS sudah cukup menunjukkannya.

## Tips bukti kepemilikan untuk Apple Developer Academy

1. **Git + GitHub** — `git init`, commit bertahap atas nama Anda, push ke GitHub publik.
2. **Video demo** — rekam layar HP saat aplikasi berjalan (login → absen → riwayat).
3. **Pahami kodenya** — siap menjelaskan & memodifikasi saat wawancara.

## Struktur

```
KitaHadirRN/
├── App.js                    # entry: init DB + routing berdasarkan login
├── app.json                  # config Expo + izin kamera/lokasi
├── package.json
└── src/
    ├── theme.js                  # palet warna terang/gelap + hook useColors
    ├── config.js                 # lokasi kantor + radius geofence + hitung jarak
    ├── context/AuthContext.js
    ├── db/database.js            # SQLite (akun + absensi)
    ├── components/PressableScale.js  # tombol beranimasi (spring)
    ├── utils/hash.js             # SHA-256
    ├── utils/haptics.js          # getaran halus
    ├── navigation/AppTabs.js
    └── screens/
        ├── DashboardScreen.js
        ├── LoginScreen.js
        ├── RegisterScreen.js
        ├── AbsenScreen.js
        ├── HistoryScreen.js
        ├── AttendanceDetailScreen.js
        └── AccountScreen.js
```
