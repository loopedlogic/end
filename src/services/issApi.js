import { GEOCODE_TIMEOUT_MS, ISS_TIMEOUT_MS, PEOPLE_TIMEOUT_MS, http, withRetry } from './http';
import { isValidCoordinate } from '../utils/geo';
import { safeReadJson, safeWriteJson } from '../utils/storage';

const ISS_URL = 'https://api.wheretheiss.at/v1/satellites/25544';
const PEOPLE_URL = 'https://api.open-notify.org/astros.json';
const REVERSE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
const PEOPLE_CACHE_KEY = 'people-in-space-cache-v2';
const PEOPLE_CACHE_TTL_MS = 12 * 60 * 60 * 1000;
const ISS_ORBIT_PERIOD_SECONDS = 92.68 * 60;
const ISS_INCLINATION_DEGREES = 51.64;
const ISS_ESTIMATED_SPEED_KMH = 27600;

const MOCK_PEOPLE = {
  count: 7,
  people: [
    { id: 'fallback-iss-commander', name: 'ISS crew member 1', craft: 'ISS' },
    { id: 'fallback-iss-flight-engineer-1', name: 'ISS crew member 2', craft: 'ISS' },
    { id: 'fallback-iss-flight-engineer-2', name: 'ISS crew member 3', craft: 'ISS' },
    { id: 'fallback-iss-flight-engineer-3', name: 'ISS crew member 4', craft: 'ISS' },
    { id: 'fallback-iss-flight-engineer-4', name: 'ISS crew member 5', craft: 'ISS' },
    { id: 'fallback-tianggong-1', name: 'Orbital crew member 1', craft: 'Tiangong' },
    { id: 'fallback-tianggong-2', name: 'Orbital crew member 2', craft: 'Tiangong' },
  ],
  source: 'fallback',
  isFallback: true,
  warning: 'Live astronaut API unavailable. Showing safe fallback roster.',
};

const isObject = (value) => value !== null && typeof value === 'object' && !Array.isArray(value);
const normalizeLongitude = (value) => ((((value + 180) % 360) + 360) % 360) - 180;

const normalizeNumber = (value, fieldName) => {
  const number = Number(value);
  if (!Number.isFinite(number)) {
    throw new Error(`Malformed ISS response: ${fieldName} is not numeric.`);
  }
  return number;
};

const normalizePlace = (data) => {
  if (!isObject(data)) {
    return {
      city: 'Unavailable',
      country: 'Unavailable',
      ocean: null,
      region: 'Unavailable',
      label: 'Nearest place unavailable',
    };
  }

  const locality = data.city || data.locality || data.principalSubdivision || '';
  const country = data.countryName || '';
  const ocean = data.localityInfo?.informative?.find((item) => item.description === 'ocean')?.name || '';
  const region = data.principalSubdivision || data.continent || '';

  if (locality || country || ocean || region) {
    return {
      city: locality || 'Remote coordinates',
      country: country || 'International waters',
      ocean: ocean || null,
      region: region || 'Unknown region',
      label: [locality, country].filter(Boolean).join(', ') || ocean || region || 'Unknown location',
    };
  }

  return {
    city: 'Unknown',
    country: 'Unknown',
    ocean: null,
    region: 'Unknown region',
    label: 'Unknown location',
  };
};

const normalizeIssPosition = (data) => {
  if (!isObject(data)) {
    throw new Error('Malformed ISS response: expected an object.');
  }

  const latitude = normalizeNumber(data.latitude, 'latitude');
  const longitude = normalizeNumber(data.longitude, 'longitude');
  const timestamp = normalizeNumber(data.timestamp, 'timestamp');

  if (!isValidCoordinate(latitude, longitude)) {
    throw new Error('Received malformed ISS coordinates.');
  }

  return {
    latitude,
    longitude,
    timestamp,
    altitude: Number(data.altitude || 0),
    velocity: Number(data.velocity || 0),
    source: 'wheretheiss',
  };
};

export const createFallbackIssPosition = (timestamp = Math.floor(Date.now() / 1000), reason = 'Live ISS telemetry is connecting.') => {
  const phase = ((timestamp % ISS_ORBIT_PERIOD_SECONDS) / ISS_ORBIT_PERIOD_SECONDS) * Math.PI * 2;
  const latitude = Number((Math.sin(phase) * ISS_INCLINATION_DEGREES).toFixed(4));
  const longitude = Number(normalizeLongitude(((phase * 180) / Math.PI) * 2.08 - (timestamp / 240) * 15).toFixed(4));

  return {
    latitude,
    longitude,
    timestamp,
    altitude: 420,
    velocity: ISS_ESTIMATED_SPEED_KMH,
    speedKmh: ISS_ESTIMATED_SPEED_KMH,
    source: 'orbital-estimate',
    isFallback: true,
    warning: reason,
    place: {
      city: 'Orbital estimate',
      country: 'Unavailable offline',
      ocean: null,
      region: 'Low Earth orbit',
      label: 'Orbital estimate while live telemetry recovers',
    },
  };
};

export const createFallbackIssTrajectory = (count = 10) => {
  const now = Math.floor(Date.now() / 1000);
  return Array.from({ length: count }, (_, index) => {
    const timestamp = now - (count - index - 1) * 15;
    return createFallbackIssPosition(timestamp);
  });
};

export const fetchIssPosition = async ({ signal } = {}) => {
  const { data } = await withRetry(
    () =>
      http.get(ISS_URL, {
        signal,
        timeout: ISS_TIMEOUT_MS,
        headers: { Accept: 'application/json' },
      }),
    { retries: 1, baseDelayMs: 800, fallbackMessage: 'Unable to refresh ISS telemetry.' },
  );

  return normalizeIssPosition(data);
};

export const reverseGeocode = async ({ latitude, longitude }, { signal } = {}) => {
  if (!isValidCoordinate(latitude, longitude)) {
    throw new Error('Cannot geocode invalid coordinates.');
  }

  const { data } = await withRetry(
    () =>
      http.get(REVERSE_URL, {
        signal,
        timeout: GEOCODE_TIMEOUT_MS,
        params: {
          latitude,
          longitude,
          localityLanguage: 'en',
        },
      }),
    { retries: 1, baseDelayMs: 500, fallbackMessage: 'Unable to reverse geocode ISS coordinates.' },
  );

  return normalizePlace(data);
};

const normalizePeople = (data) => {
  if (!isObject(data) || !Array.isArray(data.people) || !Number.isFinite(Number(data.number))) {
    throw new Error('Received malformed astronaut data.');
  }

  return {
    count: Number(data.number),
    people: data.people.map((person, index) => ({
      id: `${person.name}-${person.craft}-${index}`,
      name: person.name || 'Unknown astronaut',
      craft: person.craft || 'Unknown craft',
    })),
    source: 'open-notify',
    isFallback: false,
    warning: null,
    updatedAt: Date.now(),
  };
};

const readPeopleFallback = () => {
  const cached = safeReadJson(PEOPLE_CACHE_KEY, null);
  if (cached?.updatedAt && Date.now() - cached.updatedAt < PEOPLE_CACHE_TTL_MS && Array.isArray(cached.people)) {
    return {
      ...cached,
      source: 'cache',
      isFallback: true,
      warning: 'Live astronaut API unavailable. Showing the most recent cached roster.',
    };
  }

  return {
    ...MOCK_PEOPLE,
    updatedAt: Date.now(),
    warning: 'Live astronaut API unavailable. Showing a safe fallback roster.',
  };
};

export const getFallbackPeopleInSpace = (warning = 'Live astronaut API unavailable. Showing safe fallback roster.') => ({
  ...MOCK_PEOPLE,
  updatedAt: Date.now(),
  warning,
});

export const fetchPeopleInSpace = async ({ signal } = {}) => {
  try {
    const { data } = await withRetry(
      () =>
        http.get(PEOPLE_URL, {
          signal,
          timeout: PEOPLE_TIMEOUT_MS,
          headers: { Accept: 'application/json' },
        }),
      { retries: 2, baseDelayMs: 900, fallbackMessage: 'Unable to load live astronaut data.' },
    );
    const normalized = normalizePeople(data);
    safeWriteJson(PEOPLE_CACHE_KEY, normalized);
    return normalized;
  } catch (error) {
    if (error.message === 'Request was cancelled.') {
      throw error;
    }
    return readPeopleFallback();
  }
};
