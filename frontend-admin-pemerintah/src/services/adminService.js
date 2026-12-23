// Service layer role Admin & Pemerintah. Semua data UI lewat file ini.
// VITE_USE_MOCK=true -> mock data lokal; false -> panggil API NestJS (lihat README untuk daftar endpoint).
import { http, USE_MOCK } from '../shared/api/http'

const wait = (ms = 350) => new Promise((r) => setTimeout(r, ms))

const CATS = ['Kuliner', 'Fashion', 'Retail', 'Jasa']
// NaviBiz hanya melayani wilayah Bandung Raya.
const CITIES = ['Bandung', 'Cimahi', 'Kabupaten Bandung', 'Kabupaten Bandung Barat']

let serviceInfos = [
  { id: 's1', title: 'Pusat Bantuan NaviBiz', description: 'Panduan penggunaan layanan NaviBiz untuk pengguna.' },
  { id: 's2', title: 'Kontak Layanan', description: 'Hubungi Dinas Koperasi dan UKM untuk informasi lebih lanjut.' },
]

let activityLogs = [
  { id: 'log1', action: 'Admin membuka data pengguna', time: '10 menit lalu' },
  { id: 'log2', action: 'Status UMKM diperbarui', time: '1 jam lalu' },
  { id: 'log3', action: 'Laporan pendaftaran dibuka', time: '3 jam lalu' },
]
const NAMES = ['Rina Wulandari', 'Budi Santoso', 'Sari Dewi', 'Dewi Rahayu', 'Agus Purnomo', 'Andi Pratama', 'Siti Aminah', 'Eko Prasetyo', 'Fajar Nugroho', 'Dewi Lestari', 'Hendra Wijaya', 'Maya Anggraini']
const BIZ = ['Toko Sumber Rejeki', 'Batik Nusantara', 'Katering Sehat Dewi', 'Bengkel Pak Agus', 'Kopi Gula Aren', 'Warung Bu Sari', 'Kriya Lokal', 'Laundry Kilat', 'Snack Mantap', 'Fashion Muslimah', 'Toko Maju Jaya', 'Es Teh Segar']

let users = NAMES.map((name, i) => ({
  id: `u${i + 1}`,
  name,
  role: i % 6 === 5 ? 'investor' : i % 6 === 4 ? 'konsumen' : 'pemasok',
  businessName: BIZ[i],
  category: CATS[i % 4],
  city: CITIES[i % CITIES.length],
  phone: `+62 812-3456-${7000 + i}`,
  email: `${name.split(' ')[0].toLowerCase()}@email.com`,
  status: i % 4 === 0 ? 'pending' : i % 7 === 6 ? 'suspended' : 'verified',
  joinedAt: `2026-${String(12 - (i % 6)).padStart(2, '0')}-${String(3 + i).padStart(2, '0')}`,
  productCount: 4 + i * 3,
}))


const paginate = (arr, page, pageSize) => ({ items: arr.slice((page - 1) * pageSize, page * pageSize), total: arr.length, page, pageSize })

export const adminService = {
  /** GET /admin/dashboard */
  async getDashboard() {
    if (!USE_MOCK) return http('/admin/dashboard')
    await wait()
    return {
      totalUsers: users.length,
      pendingVerification: users.filter((u) => u.status === 'pending').length,
      activeBusinesses: users.filter((u) => u.role === 'pemasok' && u.status === 'verified').length,
      pendingBusinesses: users.filter((u) => u.role === 'pemasok' && u.status === 'pending').length,
      serviceInfoCount: serviceInfos.length,
      registrationTrend: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((label, i) => ({ label, value: [12, 18, 9, 24, 30, 16, 21][i] })),
      recentActivity: [
        { id: 'a1', text: 'Toko Sumber Rejeki mengajukan verifikasi', time: '10 menit lalu' },
        { id: 'a2', text: 'Pengguna baru: Maya Anggraini (Calon Pemilik UMKM)', time: '3 jam lalu' },
        { id: 'a3', text: 'Snack Mantap menunggu verifikasi', time: '5 jam lalu' },
      ],
      latestUsers: users.slice(-5).reverse().map((user) => ({ id: user.id, name: user.name, role: user.role, status: user.status })),
    }
  },

  /** GET /admin/users?role=&status=&search=&page=&pageSize= */
  async listUsers({ role = 'all', status = 'all', search = '', page = 1, pageSize = 6 } = {}) {
    if (!USE_MOCK) return http('/admin/users', { params: { role, status, search, page, pageSize } })
    await wait()
    const q = search.trim().toLowerCase()
    const filtered = users.filter(
      (u) => (role === 'all' || u.role === role) && (status === 'all' || u.status === status) &&
        (!q || u.name.toLowerCase().includes(q) || u.businessName.toLowerCase().includes(q)),
    )
    return paginate(filtered, page, pageSize)
  },

  /** GET /admin/users/:id */
  async getUser(id) {
    if (!USE_MOCK) return http(`/admin/users/${id}`)
    await wait()
    const u = users.find((x) => x.id === id)
    if (!u) throw new Error('Pengguna tidak ditemukan.')
    return u
  },

  /** PATCH /admin/users/:id/status  body: { status, reason? } */
  async updateUserStatus(id, status, reason) {
    if (!USE_MOCK) return http(`/admin/users/${id}/status`, { method: 'PATCH', body: { status, reason } })
    await wait()
    users = users.map((u) => (u.id === id ? { ...u, status } : u))
    return users.find((u) => u.id === id)
  },

  /** PATCH /admin/users/:id  body: { name, email, phone, city, businessName } */
  async updateUser(id, values) {
    if (!USE_MOCK) return http(`/admin/users/${id}`, { method: 'PATCH', body: values })
    await wait()
    users = users.map((u) => (u.id === id ? { ...u, ...values } : u))
    return users.find((u) => u.id === id)
  },

  /** GET /admin/reports: jumlah pengguna baru dan status UMKM, tanpa data transaksi atau pendapatan. */
  async getReport(period = 'weekly') {
    if (!USE_MOCK) return http('/admin/reports', { params: { period } })
    await wait()
    const trendByPeriod = {
      daily: ['08', '10', '12', '14', '16', '18'].map((label, i) => ({ label, value: [1, 2, 1, 3, 2, 1][i] })),
      weekly: ['Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab', 'Min'].map((label, i) => ({ label, value: [2, 1, 2, 1, 3, 2, 1][i] })),
      monthly: ['M1', 'M2', 'M3', 'M4'].map((label, i) => ({ label, value: [8, 10, 9, 9][i] })),
    }
    const businessUsers = users.filter((user) => user.role === 'pemasok')
    const userTrend = trendByPeriod[period]
    return {
      period,
      newUsers: userTrend.reduce((total, point) => total + point.value, 0),
      registeredBusinesses: businessUsers.length,
      pendingVerification: businessUsers.filter((user) => user.status === 'pending').length,
      verifiedBusinesses: businessUsers.filter((user) => user.status === 'verified').length,
      userTrend,
      businessesByCategory: CATS.map((category) => ({
        label: category,
        value: businessUsers.filter((user) => user.category === category).length,
      })),
    }
  },

  /** GET /admin/businesses */
  async listBusinesses({ search = '', category = 'all', city = 'all' } = {}) {
    if (!USE_MOCK) return http('/admin/businesses', { params: { search, category, city } })
    await wait()
    const keyword = search.trim().toLowerCase()
    return users.filter((user) => user.role === 'pemasok')
      .filter((user) => category === 'all' || user.category === category)
      .filter((user) => city === 'all' || user.city === city)
      .filter((user) => !keyword || user.businessName.toLowerCase().includes(keyword) || user.name.toLowerCase().includes(keyword))
  },

  async updateBusiness(id, values) {
    if (!USE_MOCK) return http(`/admin/businesses/${id}`, { method: 'PATCH', body: values })
    await wait()
    users = users.map((user) => user.id === id ? { ...user, ...values } : user)
    return users.find((user) => user.id === id)
  },

  /** GET /admin/service-info  |  PATCH /admin/service-info/:id */
  async listServiceInfo() {
    if (!USE_MOCK) return http('/admin/service-info')
    await wait(150)
    return serviceInfos
  },
  async updateServiceInfo(id, values) {
    if (!USE_MOCK) return http(`/admin/service-info/${id}`, { method: 'PATCH', body: values })
    await wait(150)
    serviceInfos = serviceInfos.map((item) => item.id === id ? { ...item, ...values } : item)
    return serviceInfos.find((item) => item.id === id)
  },

  /** GET /admin/activity-logs */
  async listActivityLogs() {
    if (!USE_MOCK) return http('/admin/activity-logs')
    await wait(150)
    return activityLogs
  },

  /** GET /admin/settings  |  PATCH /admin/settings */
  async getSettings() {
    if (!USE_MOCK) return http('/admin/settings')
    await wait(150)
    return { notifyVerification: true, notifyReports: true, notifyEmail: false, twoFactor: false }
  },
  async saveSettings(values) {
    if (!USE_MOCK) return http('/admin/settings', { method: 'PATCH', body: values })
    await wait(150)
    return values
  },

  /** POST /admin/announcements  (multipart: image -> Supabase Storage) */
  async createAnnouncement({ title, body, image }) {
    if (!USE_MOCK) {
      // TODO: upload image ke Supabase Storage, kirim URL ke endpoint
      return http('/admin/announcements', { method: 'POST', body: { title, body } })
    }
    await wait()
    if (!title.trim()) { const e = new Error('Validasi gagal'); e.fieldErrors = { title: 'Judul wajib diisi.' }; throw e }
    return { id: 'n1', title, body, imageName: image?.name ?? null }
  },
}

