import { createContext, useContext, useState } from 'react'
import { http, setAuthToken, USE_MOCK } from '../api/http'
import { AUTH_TIME_KEY, clearPortalHandoff, isSessionInvalidated, markSignedOut, redirectToPortalLogin } from './portalHandoff'

const AuthContext = createContext(null)
const KEY = 'novbiz_session'

function readStoredSession() {
  try {
    const session = JSON.parse(localStorage.getItem(KEY))
    if (!session?.token) return null
    if (isSessionInvalidated()) {
      localStorage.removeItem(KEY)
      localStorage.removeItem(AUTH_TIME_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

export function AuthProvider({ children }) {
  const [session, setSession] = useState(readStoredSession)
  if (session?.token) setAuthToken(session.token)

  const login = async ({ email, password, role }) => {
    if (!email || !password) throw new Error('Email dan password wajib diisi.')
    let s
    if (USE_MOCK) {
      s = { token: 'mock-jwt', user: { id: 'staff-1', name: role === 'pemerintah' ? 'Dinas Koperasi & UKM' : 'Admin NaviBiz', email, role } }
    } else {
      const res = await http('/auth/login', { method: 'POST', body: { email, password } })
      if (res.user?.role !== role) {
        const label = { admin: 'Admin', pemerintah: 'Pemerintah' }
        throw new Error(`Akun ini bukan akun ${label[role] ?? role}. Pilih tab yang sesuai.`)
      }
      s = { token: res.token, user: res.user }
    }
    localStorage.setItem(KEY, JSON.stringify(s))
    localStorage.setItem(AUTH_TIME_KEY, String(Date.now()))
    setAuthToken(s.token)
    setSession(s)
  }
  const logout = () => {
    localStorage.removeItem(KEY)
    localStorage.removeItem(AUTH_TIME_KEY)
    setAuthToken(null)
    setSession(null)
    clearPortalHandoff()
    markSignedOut()
    redirectToPortalLogin()
  }

  return <AuthContext.Provider value={{ user: session?.user ?? null, login, logout }}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
