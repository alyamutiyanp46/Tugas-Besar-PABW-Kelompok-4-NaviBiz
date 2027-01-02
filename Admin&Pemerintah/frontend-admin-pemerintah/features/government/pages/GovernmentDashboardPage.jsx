import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Building2, ClipboardList, Eye, FileCheck2, GraduationCap, Megaphone, ShieldCheck } from 'lucide-react'
import { Card, Header, Page, StatCard, ProgressRow, AsyncView } from '../../../shared/components'
import { governmentService } from '../../../services/governmentService'

const ACTIONS = [
  ['/pemerintah/pelatihan', 'Pelatihan', GraduationCap],
  ['/pemerintah/pembinaan', 'Pembinaan', ClipboardList],
  ['/pemerintah/pengumuman', 'Pengumuman', Megaphone],
  ['/pemerintah/monitoring', 'Monitoring', Eye],
]

export default function GovernmentDashboardPage() {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    governmentService.getDashboard()
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [])

  return (
    <>
      <Header title="Dashboard" subtitle="Panel Pemerintah NaviBiz" date="Data saat ini" />
      <Page>
        <h2 className="sr-only">Ringkasan data UMKM pemerintah</h2>
        <AsyncView state={state}>
          {state.data && (
            <div className="space-y-6">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-ink">Ringkasan Pemerintah</h1>
                  <p className="mt-1 text-sm text-ink-soft">Pantau perkembangan UMKM dan program pembinaan.</p>
                </div>
                <Link to="/pemerintah/monitoring" className="inline-flex w-full items-center justify-center gap-2 rounded-pill bg-primary px-6 py-3 text-sm font-bold text-primary-ink shadow-card transition-colors hover:bg-primary-dark md:w-auto">
                  <Eye size={18} /> Lihat Monitoring
                </Link>
              </div>

              <section aria-label="Ringkasan UMKM" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-6">
                <StatCard icon={Building2} label="Total UMKM" value={state.data.totalBusinesses} tone="success" helper="Data terdaftar" />
                <StatCard icon={ShieldCheck} label="Terverifikasi" value={state.data.verifiedBusinesses} tone="info" helper="Status saat ini" />
                <StatCard icon={FileCheck2} label="Dokumen Menunggu" value={state.data.pendingDocuments ?? 0} tone="warning" helper="NIB, NPWP, rekening" />
                <StatCard icon={FileCheck2} label="Dokumen Ditolak" value={state.data.rejectedDocuments ?? 0} tone="danger" helper="Perlu diperbaiki pemilik" />
                <StatCard icon={GraduationCap} label="Pelatihan Aktif" value={state.data.activeTrainings} tone="warning" helper="Program berjalan" />
                <StatCard icon={Eye} label="Total Akses Pembinaan" value={state.data.totalAccesses} tone="success" helper="Akses UMKM" />
              </section>

              <section aria-label="Aksi Pemerintah" className="rounded-3xl border border-line bg-surface p-6 shadow-card">
                <h2 className="text-lg font-bold text-ink">Aksi Pemerintah</h2>
                <div className="mt-4 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {ACTIONS.map(([to, label, Icon]) => (
                    <Link key={to} to={to} className="flex min-h-tap items-center gap-2 rounded-control border border-line bg-surface p-4 text-body font-medium text-ink transition-colors hover:border-primary hover:text-primary">
                      <Icon size={20} className="shrink-0 text-ink-soft" />
                      <span className="truncate">{label}</span>
                    </Link>
                  ))}
                </div>
              </section>

              <div className="grid gap-4 md:gap-6 lg:grid-cols-2">
                <Card className="flex min-w-0 flex-col gap-3 p-6">
                  <div className="flex items-end justify-between gap-3">
                    <div>
                      <h2 className="text-lg font-bold text-ink">Aktivitas Terbaru</h2>
                      <p className="mt-1 text-sm text-ink-soft">Kegiatan Pemerintah dan akses UMKM</p>
                    </div>
                    <Link to="/pemerintah/monitoring" className="shrink-0 whitespace-nowrap text-sm font-semibold text-primary hover:underline">Lihat semua</Link>
                  </div>
                  <ul className="divide-y divide-line">
                    {state.data.recentActivity.map((item) => (
                      <li key={item.id} className="py-3 first:pt-0 last:pb-0">
                        <p className="text-body font-medium text-ink">{item.text}</p>
                        <p className="mt-0.5 text-caption text-ink-mute">{item.time}</p>
                      </li>
                    ))}
                  </ul>
                </Card>

                <Card className="flex flex-col gap-4 p-6">
                  <div>
                    <h2 className="text-lg font-bold text-ink">UMKM per Kategori</h2>
                    <p className="mt-1 text-sm text-ink-soft">Ringkasan kategori usaha saat ini</p>
                  </div>
                  <div className="space-y-4">
                    {state.data.businessesByCategory.map((item) => (
                      <ProgressRow key={item.label} {...item} total={state.data.totalBusinesses} />
                    ))}
                  </div>
                </Card>
              </div>
            </div>
          )}
        </AsyncView>
      </Page>
    </>
  )
}
