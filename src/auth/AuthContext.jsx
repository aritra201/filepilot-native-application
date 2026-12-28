import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { useQueryClient } from '@tanstack/react-query';
import { cancelAllDownloads } from '../services/downloadManager';
import { cancelAllUploads } from '../services/uploadManager';
import { useUiStore } from '../store/uiStore';
import { clearAllPersistedDownloads } from '../utils/downloadPersistence';
import { clearAllPersistedUploads } from '../utils/uploadPersistence';
import { clearAllDownloadStorage } from '../utils/downloadStorage';
import { clearAllUploadFiles } from '../utils/uploadStorage';
import { authApi } from '../api/auth';
import { getAccessToken, refreshAccessToken, setAccessToken, setRefreshToken } from '../api/client';
import { signOutGoogle } from './googleSignIn';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const queryClient = useQueryClient();
  const userIdRef = useRef(null);
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  /**
   * P2 #14: account switching is an explicit lifecycle operation — cancel
   * transfers/queries and wipe caches + persisted transfer data so the
   * next account never sees the previous account's servers/files/tray.
   */
  const clearAccountState = useCallback(async () => {
    cancelAllDownloads();
    cancelAllUploads();
    await queryClient.cancelQueries().catch(() => {});
    queryClient.clear();
    useUiStore.getState().resetAccountState();
    await Promise.allSettled([
      clearAllPersistedDownloads(),
      clearAllPersistedUploads(),
      clearAllDownloadStorage(),
      clearAllUploadFiles(),
    ]);
  }, [queryClient]);

  const applySession = useCallback(
    async (session) => {
      const nextUserId = session?.user?.id ?? null;
      if (nextUserId && userIdRef.current && nextUserId !== userIdRef.current) {
        await clearAccountState();
      }
      if (session?.accessToken) await setAccessToken(session.accessToken);
      if (session?.refreshToken) await setRefreshToken(session.refreshToken);
      if (session?.user) {
        userIdRef.current = nextUserId;
        setUser(session.user);
      }
      return session;
    },
    [clearAccountState]
  );

  const bootstrap = useCallback(async () => {
    try {
      if (!(await getAccessToken())) {
        const token = await Promise.race([
          refreshAccessToken(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('refresh-timeout')), 2500)),
        ]).catch(() => null);
        if (!token) return;
      }
      const profile = await authApi.getUser();
      userIdRef.current = profile?.id ?? null;
      setUser(profile);
    } catch {
      await setAccessToken(null);
      await setRefreshToken(null);
      setUser(null);
    } finally {
      setReady(true);
    }
  }, []);

  useEffect(() => {
    bootstrap();
  }, [bootstrap]);

  const login = useCallback(
    async (email, password) => applySession(await authApi.login(email, password)),
    [applySession]
  );

  const register = useCallback((payload) => authApi.register(payload), []);

  const verifyRegistrationOtp = useCallback(
    async (email, otp) => applySession(await authApi.verifyRegistrationOtp(email, otp)),
    [applySession]
  );

  const googleLogin = useCallback(
    async (idToken) => applySession(await authApi.google(idToken)),
    [applySession]
  );

  const logout = useCallback(async () => {
    try {
      await authApi.logout();
    } finally {
      await signOutGoogle();
      await clearAccountState();
      await setAccessToken(null);
      await setRefreshToken(null);
      userIdRef.current = null;
      setUser(null);
    }
  }, [clearAccountState]);

  const value = useMemo(
    () => ({
      user,
      ready,
      isAuthenticated: Boolean(user),
      login,
      register,
      verifyRegistrationOtp,
      googleLogin,
      logout,
      applySession,
      setUser,
    }),
    [user, ready, login, register, verifyRegistrationOtp, googleLogin, logout, applySession]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
