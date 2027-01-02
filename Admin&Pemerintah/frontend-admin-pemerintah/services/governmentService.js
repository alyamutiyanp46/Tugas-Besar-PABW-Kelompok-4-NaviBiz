import { USE_MOCK, http } from '../shared/api/http'
import { adminService } from './adminService'

const wait = (ms = 250) => new Promise((resolve) => setTimeout(resolve, ms))

let trainings = [
  { id: 't1', title: 'Foto Produk untuk UMKM', description: 'Belajar membuat foto produk yang lebih menarik.', date: '20 Desember 2026', accessCount: 18 },
  { id: 't2', title: 'Pemasaran Digital Dasar', description: 'Mengenal cara memasarkan produk melalui media digital.', date: '27 Desember 2026', accessCount: 11 },
]

let programs = [
  { id: 'p1', title: 'Legalitas Usaha untuk UMKM', description: 'Pendampingan dasar untuk menyiapkan legalitas usaha.', date: '18 Desember 2026', accessCount: 9 },
]

let announcements = [
  { id: 'a1', title: 'Program Pembinaan UMKM Desember', description: 'Pendaftaran program pembinaan dibuka sampai 28 Desember 2026.', date: '18 Desember 2026' },
]

export const LEGAL_DOC_TYPES = ['nib', 'npwp', 'rekening']
export const LEGAL_DOC_LABEL = { nib: 'NIB', npwp: 'NPWP', rekening: 'Rekening Bank' }
export const LEGAL_STATUS_LABEL = { pending: 'Menunggu', verified: 'Terverifikasi', rejected: 'Ditolak' }
export const LEGAL_STATUS_TONE = { pending: 'warning', verified: 'success', rejected: 'danger' }

let legalDocsByUser = null
const BANKS = ['BCA', 'Mandiri', 'BRI', 'BNI']
const NIB_STATUS = ['pending', 'verified', 'verified', 'rejected']
const NPWP_STATUS = ['pending', 'verified', 'pending', 'verified']
const REK_STATUS = ['pending', 'verified', 'rejected', 'verified']

function ensureLegalDocs(users) {
  if (legalDocsByUser) return legalDocsByUser
  legalDocsByUser = {}
  users.forEach((user, i) => {
    const make = (type, number, status, extra = {}) => ({
      id: `${user.id}-${type}`, type, number, status,
      note: status === 'rejected' ? (type === 'nib' ? 'Nomor NIB tidak terbaca pada dokumen.' : 'Nama pemilik rekening tidak sesuai.') : null,
      reviewedAt: status === 'pending' ? null : `2026-12-${String(20 + (i % 8)).padStart(2, '0')}T09:00:00.000Z`,
      fileName: type === 'nib' ? 'sertifikat-nib.pdf' : type === 'npwp' ? 'kartu-npwp.pdf' : 'buku-tabungan.pdf',
      fileUrl: null,
      ...extra,
    })
    legalDocsByUser[user.id] = [
      make('nib', `8120${String(10000000 + i).padStart(9, '0')}`, NIB_STATUS[i % NIB_STATUS.length]),
      make('npwp', `09.123.456.${i}-${String(100 + i).padStart(3, '0')}.000`, NPWP_STATUS[i % NPWP_STATUS.length]),
      make('rekening', `123${String(4000000 + i * 137).padStart(8, '0')}`, REK_STATUS[i % REK_STATUS.length], {
        bankName: BANKS[i % BANKS.length], holderName: user.name,
      }),
    ]
  })
  return legalDocsByUser
}

async function mockOwners() {
  const result = await adminService.listUsers({ role: 'pemasok', page: 1, pageSize: 100 })
  return result.items
}

function legalSummary(docs = []) {
  const legalStatus = { nib: null, npwp: null, rekening: null }
  docs.forEach((doc) => { legalStatus[doc.type] = doc.status })
  return { legalStatus, pendingDocs: docs.filter((doc) => doc.status === 'pending').length }
}

export const governmentService = {
  async getDashboard() {
    if (!USE_MOCK) return http('/government/dashboard')
    await wait()
    const report = await adminService.getReport('monthly')
    const owners = await mockOwners()
    const docs = Object.values(ensureLegalDocs(owners)).flat()
    return {
      totalBusinesses: report.registeredBusinesses,
      verifiedBusinesses: report.verifiedBusinesses,
      businessOwners: report.registeredBusinesses,
      activeTrainings: trainings.length,
      activePrograms: programs.length,
      pendingDocuments: docs.filter((doc) => doc.status === 'pending').length,
      rejectedDocuments: docs.filter((doc) => doc.status === 'rejected').length,
      totalAccesses: [...trainings, ...programs].reduce((total, item) => total + item.accessCount, 0),
      businessesByCategory: report.businessesByCategory,
      recentActivity: [
        { id: 'g1', text: 'Pelatihan Foto Produk diakses 18 UMKM', time: 'Hari ini' },
        { id: 'g2', text: 'Program pembinaan UMKM Desember tersedia', time: 'Kemarin' },
        { id: 'g3', text: 'Data UMKM Bandung diperbarui', time: '2 hari lalu' },
      ],
    }
  },

  async getBusinesses() {
    if (!USE_MOCK) return http('/government/businesses')
    await wait()
    const owners = await mockOwners()
    const store = ensureLegalDocs(owners)
    return owners.map((user) => ({
      id: user.id,
      businessName: user.businessName,
      ownerName: user.name,
      category: user.category,
      city: user.city,
      status: user.status,
      ...legalSummary(store[user.id]),
    }))
  },

  async getBusinessDetail(id) {
    if (!USE_MOCK) return http(`/government/businesses/${id}`)
    await wait()
    const owners = await mockOwners()
    const store = ensureLegalDocs(owners)
    const user = owners.find((item) => item.id === id)
    if (!user) throw new Error('Data UMKM tidak ditemukan.')
    return {
      id: user.id,
      businessName: user.businessName,
      ownerName: user.name,
      name: user.name,
      email: user.email,
      phone: user.phone,
      category: user.category,
      city: user.city,
      status: user.status,
      joinedAt: user.joinedAt,
      legalDocuments: store[user.id] ?? [],
    }
  },

  async verifyBusinessDocument(id, type, { decision, note }) {
    if (!USE_MOCK) {
      return http(`/government/businesses/${id}/documents/${type}/verify`, {
        method: 'PATCH',
        body: { decision, note },
      })
    }
    await wait()
    if (decision === 'rejected' && !note?.trim()) {
      const error = new Error('Alasan penolakan wajib diisi.')
      error.fieldErrors = { note: 'Alasan penolakan wajib diisi.' }
      throw error
    }
    const owners = await mockOwners()
    const store = ensureLegalDocs(owners)
    const docs = store[id]
    const doc = docs?.find((item) => item.type === type)
    if (!doc) throw new Error('Dokumen tidak ditemukan.')
    const updated = { ...doc, status: decision, note: note?.trim() || null, reviewedAt: new Date().toISOString() }
    store[id] = docs.map((item) => (item.type === type ? updated : item))
    if (type === 'nib' && decision === 'verified') {
      const user = owners.find((item) => item.id === id)
      if (user?.status === 'pending') await adminService.updateUserStatus(id, 'verified')
    }
    return updated
  },

  async getTrainings() {
    if (!USE_MOCK) return http('/government/trainings')
    await wait()
    return trainings
  },

  async addTraining(training) {
    if (!USE_MOCK) return http('/government/trainings', { method: 'POST', body: training })
    await wait()
    const newTraining = { id: `t${trainings.length + 1}`, ...training, accessCount: 0 }
    trainings = [...trainings, newTraining]
    return newTraining
  },
  async updateTraining(id, values) {
    if (!USE_MOCK) return http(`/government/trainings/${id}`, { method: 'PATCH', body: values })
    await wait()
    trainings = trainings.map((item) => item.id === id ? { ...item, ...values } : item)
    return trainings.find((item) => item.id === id)
  },
  async deleteTraining(id) {
    if (!USE_MOCK) return http(`/government/trainings/${id}`, { method: 'DELETE' })
    await wait()
    trainings = trainings.filter((item) => item.id !== id)
  },

  async getPrograms() {
    if (!USE_MOCK) return http('/government/programs')
    await wait()
    return programs
  },

  async addProgram(program) {
    if (!USE_MOCK) return http('/government/programs', { method: 'POST', body: program })
    await wait()
    const newProgram = { id: `p${programs.length + 1}`, ...program, accessCount: 0 }
    programs = [...programs, newProgram]
    return newProgram
  },
  async updateProgram(id, values) {
    if (!USE_MOCK) return http(`/government/programs/${id}`, { method: 'PATCH', body: values })
    await wait()
    programs = programs.map((item) => item.id === id ? { ...item, ...values } : item)
    return programs.find((item) => item.id === id)
  },
  async deleteProgram(id) {
    if (!USE_MOCK) return http(`/government/programs/${id}`, { method: 'DELETE' })
    await wait()
    programs = programs.filter((item) => item.id !== id)
  },

  async getAnnouncements() {
    if (!USE_MOCK) return http('/government/announcements')
    await wait()
    return announcements
  },
  async addAnnouncement(announcement) {
    if (!USE_MOCK) return http('/government/announcements', { method: 'POST', body: announcement })
    await wait()
    const item = { id: `a${announcements.length + 1}`, ...announcement }
    announcements = [...announcements, item]
    return item
  },
  async updateAnnouncement(id, values) {
    if (!USE_MOCK) return http(`/government/announcements/${id}`, { method: 'PATCH', body: values })
    await wait()
    announcements = announcements.map((item) => item.id === id ? { ...item, ...values } : item)
    return announcements.find((item) => item.id === id)
  },
  async deleteAnnouncement(id) {
    if (!USE_MOCK) return http(`/government/announcements/${id}`, { method: 'DELETE' })
    await wait()
    announcements = announcements.filter((item) => item.id !== id)
  },

  async getAccessSummary() {
    if (!USE_MOCK) return http('/government/programs/access-summary')
    await wait()
    const trainingItems = trainings.map(({ id, title, accessCount }) => ({ id, title, accessCount, type: 'Pelatihan' }))
    const programItems = programs.map(({ id, title, accessCount }) => ({ id, title, accessCount, type: 'Pembinaan' }))
    return [...trainingItems, ...programItems]
  },

  /** GET /government/reports/inbox — hanya laporan dari pelapor pemilik_umkm. */
  async listReportsInbox(params = {}) {
    if (!USE_MOCK) return http('/government/reports/inbox', { params })
    await wait()
    const all = await adminService.listReportsInbox({ page: 1, pageSize: 100 })
    const filtered = all.items.filter((item) => item.reporterRole === 'pemilik_umkm')
    return filterGovernmentReports(filtered, params)
  },

  /** PATCH /government/reports/inbox/:id — hanya laporan pemilik_umkm. */
  async updateReportInbox(id, values) {
    if (!USE_MOCK) return http(`/government/reports/inbox/${id}`, { method: 'PATCH', body: values })
    await wait()
    const all = await adminService.listReportsInbox({ page: 1, pageSize: 100 })
    const item = all.items.find((report) => report.id === id)
    if (!item || item.reporterRole !== 'pemilik_umkm') throw new Error('Laporan tidak ditemukan.')
    return adminService.updateReportInbox(id, values)
  },
}

function filterGovernmentReports(items, { status = 'all', category = 'all', search = '', page = 1, pageSize = 6 } = {}) {
  const q = search.trim().toLowerCase()
  const filtered = items.filter((item) =>
    (status === 'all' || item.status === status) &&
    (category === 'all' || item.category === category) &&
    (!q || item.subject.toLowerCase().includes(q) || item.message.toLowerCase().includes(q) || item.reporterName.toLowerCase().includes(q)),
  )
  const summary = { new: 0, in_review: 0, resolved: 0, rejected: 0, total: 0 }
  items.forEach((item) => { summary[item.status] = (summary[item.status] ?? 0) + 1; summary.total += 1 })
  return { items: filtered.slice((page - 1) * pageSize, page * pageSize), total: filtered.length, page, pageSize, summary }
}
