import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { authService } from '../services/authService';
import { ApiError } from '../../../shared/services/api';
import { resetLocationPrompt } from '../../../shared/hooks/useLocationPrompt';
import {
    AUTH_TIME_KEY,
    clearPortalHandoff,
    isSessionInvalidated,
    markSignedOut,
    redirectToPortalLogin,
} from '../portalHandoff';
const STORAGE_KEY = 'navibiz.session';
const AuthContext = createContext(null);
function readStoredSession() {
    try {
        const raw = window.localStorage.getItem(STORAGE_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (!parsed?.user?.id)
            return null;
        if (isSessionInvalidated()) {
            window.localStorage.removeItem(STORAGE_KEY);
            window.localStorage.removeItem(AUTH_TIME_KEY);
            return null;
        }
        return parsed;
    }
    catch {
        return null;
    }
}
export function AuthProvider({ children }) {
    const [user, setUserState] = useState(() => readStoredSession()?.user ?? null);
    const [loading, setLoading] = useState(false);
    const persist = useCallback((session) => {
        if (session)
            window.localStorage.setItem(STORAGE_KEY, JSON.stringify(session));
        else {
            window.localStorage.removeItem(STORAGE_KEY);
            window.localStorage.removeItem(AUTH_TIME_KEY);
        }
        setUserState(session?.user ?? null);
    }, []);
    useEffect(() => {
        const stored = readStoredSession();
        if (!stored)
            return;
        // Sinkronkan ulang profil dengan server saat aplikasi dibuka.
        setLoading(true);
        authService
            .getCurrentUser()
            .then((fresh) => {
            persist({ ...stored, user: fresh });
        })
            .catch((error) => {
            // Token kedaluwarsa/tidak valid: hapus sesi lokal agar pengguna masuk ulang.
            if (error instanceof ApiError && error.status === 401)
                persist(null);
        })
            .finally(() => setLoading(false));
    }, [persist]);
    const login = useCallback(async (input) => {
        const session = await authService.login(input);
        persist(session);
        window.localStorage.setItem(AUTH_TIME_KEY, String(Date.now()));
        resetLocationPrompt();
        return session.user;
    }, [persist]);
    const register = useCallback(async (input) => {
        const session = await authService.register(input);
        persist(session);
        window.localStorage.setItem(AUTH_TIME_KEY, String(Date.now()));
        resetLocationPrompt();
        return session.user;
    }, [persist]);
    const logout = useCallback(async () => {
        try {
            await Promise.race([
                authService.logout().catch(() => { }),
                new Promise((resolve) => window.setTimeout(resolve, 1200)),
            ]);
        }
        finally {
            persist(null);
            clearPortalHandoff();
            markSignedOut();
            redirectToPortalLogin();
        }
    }, [persist]);
    const refreshUser = useCallback(async () => {
        try {
            const fresh = await authService.getCurrentUser();
            const stored = readStoredSession();
            if (stored)
                persist({ ...stored, user: fresh });
            else
                setUserState(fresh);
        }
        catch (error) {
            if (error instanceof ApiError && error.status === 401)
                persist(null);
            throw error;
        }
    }, [persist]);
    const setUser = useCallback((next) => {
        setUserState(next);
        const stored = readStoredSession();
        if (stored)
            persist({ ...stored, user: next });
    }, [persist]);
    const value = useMemo(() => ({
        user,
        loading,
        isAuthenticated: Boolean(user),
        login,
        register,
        logout,
        refreshUser,
        setUser,
        hasRole: (role) => user?.role === role,
    }), [user, loading, login, register, logout, refreshUser, setUser]);
    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
export function useAuth() {
    const ctx = useContext(AuthContext);
    if (!ctx)
        throw new Error('useAuth harus dipakai di dalam AuthProvider');
    return ctx;
}
