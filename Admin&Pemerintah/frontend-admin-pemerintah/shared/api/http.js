// Client HTTP tipis. Token JWT (Supabase Auth) diambil dari AuthContext lewat setAuthToken.
// Frontend TIDAK menyimpan secret / service key apa pun; hanya access token user.
export const API_URL = import.meta.env.VITE_API_URL
// Panel admin/pemerintah pakai flag sendiri supaya mode API tidak memengaruhi frontend role lain.
export const USE_MOCK = import.meta.env.VITE_ADMIN_USE_MOCK !== 'false'

let token = null
export const setAuthToken = (t) => { token = t }

export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message)
    this.status = status
    this.fieldErrors = fieldErrors // { field: 'pesan' } dari validasi server (DTO NestJS)
  }
}

export async function http(path, { method = 'GET', body, params } = {}) {
  const qs = params ? '?' + new URLSearchParams(Object.entries(params).filter(([, v]) => v !== '' && v != null)) : ''
  const res = await fetch(`${API_URL}${path}${qs}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
    body: body ? JSON.stringify(body) : undefined,
  })
  const data = await res.json().catch(() => ({}))
  if (!res.ok) throw new ApiError(data.message || 'Terjadi kesalahan pada server.', res.status, data.errors)
  return data
}
