import { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { calonPemilikService } from '../../services/calonPemilikService.js';
import { getAccessToken } from '../../services/apiClient.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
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

  const logout = useCallback(async () => {
    await calonPemilikService.logout();
    setUser(null);
    setIsAuthenticated(false);
  }, []);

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
