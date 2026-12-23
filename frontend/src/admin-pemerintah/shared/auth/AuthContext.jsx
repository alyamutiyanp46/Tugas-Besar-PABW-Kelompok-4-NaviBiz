import { createContext, useContext, useState } from 'react'
import { setAuthToken } from '../api/http'

/**
 * PLACEHOLDER auth. Nanti diganti Supabase Auth / JWT:
 *   login()  -> supabase.auth.signInWithPassword / POST /auth/login (NestJS)
 *   logout() -> supabase.auth.signOut
 *   role     -> dibaca dari klaim JWT / tabel profiles
 */
const AuthContext = createContext(null)
const KEY = 'novbiz_session'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
  })
  if (session?.token) setAuthToken(session.token)

  const login = async ({ email, password, role }) => {
    if (!email || !password) throw new Error('Email dan password wajib diisi.')
    const s = { token: 'mock-jwt', user: { id: 'staff-1', name: role === 'pemerintah' ? 'Dinas Koperasi & UKM' : 'Admin NaviBiz', email, role } }
    localStorage.setItem(KEY, JSON.stringify(s))
    setAuthToken(s.token)
    setSession(s)
  }
  const logout = () => {
    localStorage.removeItem(KEY)
    setAuthToken(null)
    setSession(null)
  }

  return <AuthContext.Provider value={{ user: session?.user ?? null, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
