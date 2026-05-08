import axios from 'axios';

export const DEFAULT_TIMEOUT_MS = 18000;
export const ISS_TIMEOUT_MS = 15000;
export const PEOPLE_TIMEOUT_MS = 16000;
export const GEOCODE_TIMEOUT_MS = 12000;

export const http = axios.create({
  timeout: DEFAULT_TIMEOUT_MS,
});

const sleep = (delayMs) => new Promise((resolve) => setTimeout(resolve, delayMs));

const shouldRetry = (error) => {
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') return false;
  if (error.code === 'ECONNABORTED' || error.code === 'ERR_NETWORK') return true;
  const status = error.response?.status;
  return status === 408 || status === 409 || status === 425 || status === 429 || (status >= 500 && status <= 599);
};

export const toUserFacingError = (error, fallbackMessage = 'Network request failed.') => {
  if (axios.isCancel(error) || error.code === 'ERR_CANCELED') {
    return new Error('Request was cancelled.');
  }
  if (error.code === 'ECONNABORTED') {
    return new Error('Request timed out. Please try again.');
  }
  if (error.response?.status === 429) {
    return new Error('Rate limit reached. Please wait before retrying.');
  }
  if (error.response?.status >= 500) {
    return new Error('Remote service is temporarily unavailable.');
  }
  if (error.message) {
    return new Error(error.message);
  }
  return new Error(fallbackMessage);
};

export const withRetry = async (request, options = {}) => {
  const { retries = 2, baseDelayMs = 700, fallbackMessage } = options;
  let lastError;
  for (let attempt = 0; attempt <= retries; attempt += 1) {
    try {
      return await request();
    } catch (error) {
      lastError = error;
      if (attempt < retries && shouldRetry(error)) {
        await sleep(baseDelayMs * 2 ** attempt);
      } else {
        break;
      }
    }
  }
  throw toUserFacingError(lastError, fallbackMessage);
};
