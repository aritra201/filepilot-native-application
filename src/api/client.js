import axios from 'axios';
import * as SecureStore from 'expo-secure-store';
import { useUiStore } from '../store/uiStore';

export const API_BASE = process.env.EXPO_PUBLIC_API_URL || 'https://file-pilot-backend.aritra.online/api/v1';

const TOKEN_KEY = 'fp_access_token';
const REFRESH_KEY = 'fp_refresh_token';

export async function getAccessToken() {
  return SecureStore.getItemAsync(TOKEN_KEY);
}

export async function setAccessToken(token) {
  if (token) await SecureStore.setItemAsync(TOKEN_KEY, token);
  else await SecureStore.deleteItemAsync(TOKEN_KEY);
}

export async function getRefreshToken() {
  return SecureStore.getItemAsync(REFRESH_KEY);
}

export async function setRefreshToken(token) {
  if (token) await SecureStore.setItemAsync(REFRESH_KEY, token);
  else await SecureStore.deleteItemAsync(REFRESH_KEY);
}

function parseRefreshFromSetCookie(setCookie) {
  if (!setCookie) return null;
  const parts = Array.isArray(setCookie) ? setCookie : [setCookie];
  for (const raw of parts) {
    const match = raw.match(/(?:^|;\s*)refreshToken=([^;]+)/i);
    if (match?.[1]) return decodeURIComponent(match[1]);
  }
  return null;
}

export async function persistSessionFromResponse(res) {
  const data = res?.data?.data;
  if (data?.accessToken) await setAccessToken(data.accessToken);
  if (data?.refreshToken) await setRefreshToken(data.refreshToken);
  const fromCookie = parseRefreshFromSetCookie(res?.headers?.['set-cookie']);
  if (fromCookie) await setRefreshToken(fromCookie);
}

export const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
  headers: { 'X-Client-Platform': 'mobile' },
});

api.interceptors.request.use(async (config) => {
  const token = await getAccessToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

let refreshPromise = null;

export async function refreshAccessToken() {
  if (!refreshPromise) {
    refreshPromise = (async () => {
      const refreshToken = await getRefreshToken();
      if (!refreshToken) throw new Error('No refresh token');
      const res = await axios.post(
        `${API_BASE}/auth/refresh-token`,
        { refreshToken },
        { timeout: 8000 }
      );
      await persistSessionFromResponse(res);
      return res.data?.data?.accessToken;
    })().finally(() => {
      refreshPromise = null;
    });
  }
  return refreshPromise;
}

api.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    const status = error.response?.status;
    const code = error.response?.data?.code;

    if (status === 401 && code === 'TOKEN_EXPIRED' && original && !original._retry) {
      original._retry = true;
      try {
        const token = await refreshAccessToken();
        if (token) {
          original.headers.Authorization = `Bearer ${token}`;
          return api(original);
        }
      } catch {
        await setAccessToken(null);
        await setRefreshToken(null);
      }
    }

    if (status === 409 && code === 'NOT_CONNECTED') {
      const url = `${original?.baseURL || ''}${original?.url || ''}`;
      const match = url.match(/\/servers\/([0-9a-fA-F-]{36})/);
      if (match?.[1]) {
        useUiStore.getState().promptReconnect(match[1]);
      }
    }

    return Promise.reject(error);
  }
);

export function apiErrorMessage(err, fallback = 'Something went wrong') {
  return err?.response?.data?.message || err?.message || fallback;
}

export function transferTimeoutMs(totalBytes, { minMs = 120_000, perMbMs = 30_000, maxMs = 3_600_000 } = {}) {
  const mb = totalBytes / (1024 * 1024);
  const estimated = Math.ceil(Math.max(mb, 1)) * perMbMs;
  return Math.min(Math.max(minMs, estimated), maxMs);
}

export function unwrap(res) {
  return res.data?.data;
}
