import { createContext, useContext, useState } from 'react'
import { http, setAuthToken, USE_MOCK } from '../api/http'

const AuthContext = createContext(null)
const KEY = 'novbiz_session'

export function AuthProvider({ children }) {
  const [session, setSession] = useState(() => {
    try { return JSON.parse(localStorage.getItem(KEY)) } catch { return null }
  })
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
