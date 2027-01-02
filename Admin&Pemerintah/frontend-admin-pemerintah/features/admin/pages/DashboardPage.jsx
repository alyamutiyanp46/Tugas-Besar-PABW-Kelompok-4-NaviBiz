import { Link } from 'react-router-dom'
import { UserCheck, Store, FileBarChart, Megaphone, Info, ScrollText, Users, ShieldCheck } from 'lucide-react'
import { Header, Page, Card, StatCard, BarChart, Badge, AsyncView } from '../../../shared/components'
import { ROLE_LABEL, STATUS_LABEL, STATUS_TONE } from './UsersPage'
import { useAuth } from '../../../shared/auth/AuthContext'
import { useAsync } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'

const QUICK = [
  { to: '/admin/pengguna?status=pending', label: 'Verifikasi', icon: UserCheck },
  { to: '/admin/umkm', label: 'Data UMKM', icon: Store },
  { to: '/admin/laporan', label: 'Statistik Pendaftaran', icon: FileBarChart },
  { to: '/admin/layanan', label: 'Info Layanan', icon: Info },
  { to: '/admin/aktivitas', label: 'Aktivitas', icon: ScrollText },
  { to: '/admin/akun', label: 'Akun', icon: Megaphone },
]

export default function DashboardPage() {
  const { user } = useAuth()
  const state = useAsync(() => adminService.getDashboard())
  const d = state.data

  return (
    <>
      <Header title="Dashboard" subtitle="Panel Admin NaviBiz" date="Data minggu ini" />
      <Page>
        <h2 className="sr-only">Ringkasan administrasi</h2>
        <AsyncView state={state}>
          {d && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-ink">Selamat datang, {user.name}</h1>
                  <p className="mt-1 text-sm text-ink-soft">Pantau aktivitas pengguna dan UMKM NaviBiz.</p>
                </div>
                <Link to="/admin/laporan" className="inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 py-3 text-sm font-bold text-primary-ink shadow-card transition-colors hover:bg-primary-dark md:w-auto">
                  <FileBarChart size={18} /> Lihat Statistik Pendaftaran
                </Link>
              </div>

              <section aria-label="Ringkasan" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                <StatCard icon={Users} label="Total Pengguna" value={d.totalUsers} helper="Semua akun terdaftar" tone="info" />
                <StatCard icon={ShieldCheck} label="Menunggu Verifikasi" value={d.pendingVerification} helper="Perlu ditinjau" tone="warning" />
                <StatCard icon={Store} label="UMKM Terverifikasi" value={d.activeBusinesses} helper="Status saat ini" tone="success" />
                <StatCard icon={Info} label="Info Layanan" value={d.serviceInfoCount} helper="Informasi aktif" tone="info" />
              </section>

              <section aria-label="Aksi cepat" className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                <h2 className="text-lg font-bold text-ink">Aksi Cepat</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
                  {QUICK.map(({ to, label, icon: Icon }) => (
                    <Link key={label} to={to} className="flex min-h-tap items-center gap-2 rounded-control border border-line bg-surface p-4 text-body font-medium text-ink transition-colors hover:border-primary hover:text-primary">
                      <Icon size={20} className="shrink-0 text-ink-soft" />
                      <span className="truncate">{label}</span>
                    </Link>
                  ))}
                </div>
              </section>

              <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
                <Card className="flex min-h-[260px] flex-col gap-4 p-6">
                  <div>
                    <h2 className="text-lg font-bold text-ink">Tren Pendaftaran Pengguna</h2>
                    <p className="mt-1 text-sm text-ink-soft">Jumlah pendaftar per hari minggu ini</p>
                  </div>
                  <div className="flex flex-1 items-end"><BarChart data={d.registrationTrend} height={150} /></div>
                </Card>

                <Card className="flex min-h-[260px] min-w-0 flex-col gap-3 p-6">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-ink">Aktivitas Terbaru</h2>
                      <p className="mt-1 text-sm text-ink-soft">Aktivitas admin dan UMKM terbaru</p>
                    </div>
                    <Link to="/admin/aktivitas" className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline">Lihat semua</Link>
                  </div>
                  <ul className="divide-y divide-line">
                    {d.recentActivity.map((a) => (
                      <li key={a.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-body font-medium text-ink">{a.text}</p>
                        <p className="mt-0.5 text-caption text-ink-mute">{a.time}</p>
                      </li>
                    ))}
                  </ul>
                </Card>
              </div>

              <section aria-label="Pengguna terbaru" className="overflow-hidden rounded-3xl border border-line bg-surface shadow-card">
                <div className="flex items-center justify-between gap-4 border-b border-line p-6">
                  <div>
                    <h2 className="text-lg font-bold text-ink">Pengguna Terbaru</h2>
                    <p className="mt-1 text-sm text-ink-soft">Data terbaru yang masuk ke sistem</p>
                  </div>
                  <Link to="/admin/pengguna" className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline">Lihat semua</Link>
                </div>
                <div className="hidden overflow-x-auto lg:block">
                  <table className="w-full min-w-[720px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line bg-surface-alt">
                        <th className="px-6 py-4 text-xs font-semibold text-ink-soft">Nama</th>
                        <th className="px-6 py-4 text-xs font-semibold text-ink-soft">Peran</th>
                        <th className="px-6 py-4 text-xs font-semibold text-ink-soft">Status</th>
                        <th className="px-6 py-4 text-right text-xs font-semibold text-ink-soft">Aksi</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {d.latestUsers.map((item) => (
                        <tr key={item.id} className="transition-colors hover:bg-surface-alt">
                          <td className="px-6 py-4 text-sm font-semibold text-ink">{item.name}</td>
                          <td className="px-6 py-4"><Badge tone="info">{ROLE_LABEL[item.role] ?? item.role}</Badge></td>
                          <td className="px-6 py-4"><Badge tone={STATUS_TONE[item.status]}>{STATUS_LABEL[item.status]}</Badge></td>
                          <td className="px-6 py-4 text-right"><Link to={`/admin/pengguna/${item.id}`} className="whitespace-nowrap text-sm font-semibold text-primary hover:underline">Detail</Link></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <ul className="divide-y divide-line lg:hidden">
                  {d.latestUsers.map((item) => (
                    <li key={item.id} className="flex items-center justify-between gap-3 px-6 py-4">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-semibold text-ink">{item.name}</p>
                        <p className="mt-0.5 text-caption text-ink-soft">{ROLE_LABEL[item.role] ?? item.role}</p>
                      </div>
                      <Link to={`/admin/pengguna/${item.id}`} className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline">Detail</Link>
                    </li>
                  ))}
                </ul>
              </section>
            </div>
          )}
        </AsyncView>
      </Page>
    </>
  )
}
