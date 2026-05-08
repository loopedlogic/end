const EARTH_RADIUS_KM = 6371;

export const isValidCoordinate = (lat, lon) =>
  Number.isFinite(lat) && Number.isFinite(lon) && lat >= -90 && lat <= 90 && lon >= -180 && lon <= 180;

export const haversineDistanceKm = (from, to) => {
  if (!from || !to) return 0;
  const lat1 = (from.latitude * Math.PI) / 180;
  const lat2 = (to.latitude * Math.PI) / 180;
  const deltaLat = ((to.latitude - from.latitude) * Math.PI) / 180;
  const deltaLon = ((to.longitude - from.longitude) * Math.PI) / 180;
  const a =
    Math.sin(deltaLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(deltaLon / 2) ** 2;
  return EARTH_RADIUS_KM * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
};

export const calculateSpeedKmh = (previous, current) => {
  if (!previous || !current || previous.timestamp === current.timestamp) return 0;
  const distance = haversineDistanceKm(previous, current);
  const hours = Math.abs(current.timestamp - previous.timestamp) / 3600;
  return hours > 0 ? Math.round(distance / hours) : 0;
};

export const formatCoordinate = (value, axis) => {
  const direction = axis === 'lat' ? (value >= 0 ? 'N' : 'S') : value >= 0 ? 'E' : 'W';
  return `${Math.abs(value).toFixed(3)}° ${direction}`;
};
