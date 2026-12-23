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

export const governmentService = {
  async getDashboard() {
    if (!USE_MOCK) return http('/government/dashboard')
    await wait()
    const report = await adminService.getReport('monthly')
    return {
      totalBusinesses: report.registeredBusinesses,
      verifiedBusinesses: report.verifiedBusinesses,
      businessOwners: report.registeredBusinesses,
      activeTrainings: trainings.length,
      activePrograms: programs.length,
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
    const result = await adminService.listUsers({ role: 'pemasok', page: 1, pageSize: 100 })
    return result.items.map((user) => ({
      id: user.id,
      businessName: user.businessName,
      ownerName: user.name,
      category: user.category,
      city: user.city,
      status: user.status,
    }))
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
}
