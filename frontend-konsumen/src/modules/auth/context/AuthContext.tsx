import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { ReactNode } from 'react';
import { authService } from '../services/authService';
import type { AuthSession, LoginInput, OtpChallenge, RegisterInput, Role, User } from '../../../shared/types/entities';

const STORAGE_KEY = 'navibiz.session';

interface AuthContextValue {
  user: User | null;
  loading: boolean;
  isAuthenticated: boolean;
  login: (input: LoginInput) => Promise<User>;
  register: (input: RegisterInput) => Promise<OtpChallenge>;
  verifyRegisterOtp: (phone: string, code: string) => Promise<User>;
  loginWithGoogle: () => Promise<User>;
  logout: () => Promise<void>;
  refreshUser: () => Promise<void>;
  setUser: (user: User) => void;
  hasRole: (role: Role) => boolean;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function readStoredSession(): AuthSession | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as AuthSession;
    if (!parsed?.user?.id) return null;
    return parsed;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<User | null>(() => readStoredSession()?.user ?? null);
  const [loading, setLoading] = useState(false);

  const persist = useCallback((session: AuthSession | null) => {
    if (session) window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
    else window.localStorage.removeItem(STORAGE_KEY);
    setUserState(session?.user ?? null);
  }, []);

  useEffect(() => {
    const stored = readStoredSession();
    if (!stored) return;
    // Sinkronkan ulang profil dengan server saat aplikasi dibuka.
    setLoading(true);
    authService
      .getCurrentUser()
      .then((fresh) => {
        persist({ ...stored, user: fresh });
      })
      .catch(() => {
        // Mock service mewajibkan sesi in-memory; biarkan sesi lokal tetap dipakai.
      })
      .finally(() => setLoading(false));
  }, [persist]);

  const login = useCallback(
    async (input: LoginInput) => {
      const session = await authService.login(input);
      persist(session);
      return session.user;
    },
    [persist],
  );

  const register = useCallback((input: RegisterInput) => authService.register(input), []);

  const verifyRegisterOtp = useCallback(
    async (phone: string, code: string) => {
      const session = await authService.verifyRegisterOtp(phone, code);
      persist(session);
      return session.user;
    },
    [persist],
  );

  const loginWithGoogle = useCallback(async () => {
    const session = await authService.loginWithGoogle();
    persist(session);
    return session.user;
  }, [persist]);

  const logout = useCallback(async () => {
    try {
      await authService.logout();
    } finally {
      persist(null);
    }
  }, [persist]);

  const refreshUser = useCallback(async () => {
    const fresh = await authService.getCurrentUser();
    setUserState(fresh);
  }, []);

  const setUser = useCallback((next: User) => {
    setUserState(next);
    const stored = readStoredSession();
    if (stored) persist({ ...stored, user: next });
  }, [persist]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user),
      login,
      register,
      verifyRegisterOtp,
      loginWithGoogle,
      logout,
      refreshUser,
      setUser,
      hasRole: (role) => user?.role === role,
    }),
    [user, loading, login, register, verifyRegisterOtp, loginWithGoogle, logout, refreshUser, setUser],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth harus dipakai di dalam AuthProvider');
  return ctx;
}
