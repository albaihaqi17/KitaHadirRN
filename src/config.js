// Konfigurasi geofence (radius kantor).
// Ganti koordinat di bawah dengan lokasi kantor/kampus Anda.
export const OFFICE = {
  name: 'Hotel Indonesia Kempinski',
  latitude: -6.1968,     // sama dengan titik yang di-set di emulator
  longitude: 106.8255,
  radiusMeters: 300,     // absen hanya boleh dalam radius ini
};

// Menghitung jarak (meter) antara dua koordinat dengan rumus Haversine.
export function distanceMeters(a, b) {
  const R = 6371000; // radius bumi (meter)
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLon = toRad(b.longitude - a.longitude);
  const lat1 = toRad(a.latitude);
  const lat2 = toRad(b.latitude);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLon / 2) ** 2;
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
