// Geofence configuration (office radius).
// Replace the coordinates below with your office/campus location.
export const OFFICE = {
  name: 'Hotel Indonesia Kempinski',
  latitude: -6.1968,     // matches the point set in the emulator
  longitude: 106.8255,
  radiusMeters: 300,     // check-in is only allowed within this radius
};

// Compute the distance (meters) between two coordinates using the Haversine formula.
export function distanceMeters(a, b) {
  const R = 6371000; // earth radius (meters)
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
