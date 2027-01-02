import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { calonPemilikService } from '../../services/calonPemilikService.js';
import { getAccessToken, setAccessToken } from '../../services/apiClient.js';
import {
  clearPortalHandoff,
  isSessionInvalidated,
  markSignedOut,
  redirectToPortalLogin,
} from './session.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    if (isSessionInvalidated()) {
      setAccessToken('');
      setInitializing(false);
      return;
    }

    const token = getAccessToken();
    if (!token) {
      setInitializing(false);
      return;
    }

    calonPemilikService
      .getProfile()
      .then((profile) => {
        if (profile && profile.id) {
          setUser(profile);
          setIsAuthenticated(true);
        } else {
          setUser(null);
          setIsAuthenticated(false);
        }
      })
      .catch(() => {
        setUser(null);
        setIsAuthenticated(false);
      })
      .finally(() => setInitializing(false));
  }, []);

  const login = useCallback(async (credentials) => {
    const session = await calonPemilikService.login(credentials);
    setUser(session.user);
    setIsAuthenticated(true);
    return session;
  }, []);

  const register = useCallback(async (payload) => {
    const session = await calonPemilikService.register(payload);
    if (session?.user) {
      setUser(session.user);
      setIsAuthenticated(true);
    }
    return session;
  }, []);

  const clearSession = useCallback(async () => {
    try {
      await calonPemilikService.logout();
    } catch {
      setAccessToken('');
    } finally {
      setAccessToken('');
      setUser(null);
      setIsAuthenticated(false);
    }
  }, []);

  const logout = useCallback(async () => {
    await clearSession();
    clearPortalHandoff();
    markSignedOut();
    redirectToPortalLogin();
  }, [clearSession]);

  const refreshProfile = useCallback(async () => {
    const profile = await calonPemilikService.getProfile();
    setUser(profile);
    return profile;
  }, []);

  return (
    <AuthContext.Provider
      value={{
        user,
        role: user?.role || null,
        isAuthenticated,
        initializing,
        login,
        register,
        logout,
        clearSession,
        refreshProfile,
        setUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error('useAuth harus dipakai di dalam <AuthProvider>.');
  }
  return ctx;
}
