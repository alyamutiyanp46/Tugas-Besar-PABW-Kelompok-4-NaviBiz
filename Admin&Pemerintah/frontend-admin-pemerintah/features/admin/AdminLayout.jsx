import { Outlet, Navigate, useLocation } from 'react-router-dom'
import { Home, Users, BarChart3, User, GraduationCap, Store, ScrollText, Info, Megaphone, ClipboardList, Eye, Inbox } from 'lucide-react'
import { AdminDesktopShell } from '../../shared/components'
import { useAuth } from '../../shared/auth/AuthContext'

const ADMIN_NAV = [
  { to: '/admin', label: 'Dashboard', icon: Home, end: true, group: 'Utama' },
  { to: '/admin/pengguna', label: 'Pengguna', icon: Users, group: 'Utama' },
  { to: '/admin/umkm', label: 'Data UMKM', icon: Store, group: 'Utama' },
  { to: '/admin/laporan', label: 'Statistik Pendaftaran', icon: BarChart3, group: 'Laporan' },
  { to: '/admin/laporan-masuk', label: 'Laporan Masalah', icon: Inbox, group: 'Laporan' },
  { to: '/admin/aktivitas', label: 'Aktivitas', icon: ScrollText, group: 'Laporan' },
  { to: '/admin/layanan', label: 'Info Layanan', icon: Info, group: 'Pengaturan' },
  { to: '/admin/akun', label: 'Akun', icon: User, group: 'Pengaturan' },
]

const GOVERNMENT_NAV = [
  { to: '/pemerintah', label: 'Dashboard', icon: Home, end: true, group: 'Utama' },
  { to: '/pemerintah/umkm', label: 'Data UMKM', icon: Users, group: 'Utama' },
  { to: '/pemerintah/pelatihan', label: 'Pelatihan', icon: GraduationCap, group: 'Program UMKM' },
  { to: '/pemerintah/pembinaan', label: 'Pembinaan', icon: ClipboardList, group: 'Program UMKM' },
  { to: '/pemerintah/pengumuman', label: 'Pengumuman', icon: Megaphone, group: 'Program UMKM' },
  { to: '/pemerintah/monitoring', label: 'Monitoring', icon: Eye, group: 'Program UMKM' },
  { to: '/pemerintah/laporan-masuk', label: 'Laporan Masalah UMKM', icon: Inbox, group: 'Laporan' },
  { to: '/pemerintah/akun', label: 'Akun', icon: User, group: 'Pengaturan' },
]

export default function AdminLayout({ government = false }) {
  const { user } = useAuth()
  const location = useLocation()
  const isGovernment = government || user?.role === 'pemerintah'
  const menu = isGovernment ? GOVERNMENT_NAV : ADMIN_NAV
  const groups = [...new Set(menu.map((item) => item.group))]
  const homePath = isGovernment ? '/pemerintah' : '/admin'

  if (isGovernment && !location.pathname.startsWith('/pemerintah')) return <Navigate to={homePath} replace />
  if (!isGovernment && !location.pathname.startsWith('/admin')) return <Navigate to={homePath} replace />

  return (
    <AdminDesktopShell
      items={menu}
      user={user}
      panelLabel={isGovernment ? 'Panel Pemerintah' : 'Panel Admin'}
      groups={groups}
    >
      <Outlet />
    </AdminDesktopShell>
  )
}
