import { useState } from 'react'
import { Header, Page, Card, Tabs, BarChart, ProgressRow, StatCard, AsyncView } from '../../../shared/components'
import { useAsync } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'

const PERIODS = {
  daily: { label: 'Harian', userLabel: 'Pengguna Baru Hari Ini', chartLabel: 'jam' },
  weekly: { label: 'Mingguan', userLabel: 'Pengguna Baru Minggu Ini', chartLabel: 'hari' },
  monthly: { label: 'Bulanan', userLabel: 'Pengguna Baru Bulan Ini', chartLabel: 'minggu' },
}

export default function ReportsPage() {
  const [period, setPeriod] = useState('weekly')
  const periodInfo = PERIODS[period]
  const state = useAsync(() => adminService.getReport(period), [period])
  const d = state.data
  const sum = (arr) => arr.reduce((a, b) => a + b.value, 0)

  return (
    <>
      <Header title="Statistik Pendaftaran" subtitle="Pendaftaran dan verifikasi akun" />
      <Page>
        <h2 className="sr-only">Ringkasan laporan</h2>
        <div className="space-y-5">
          <div className="space-y-2">
            <div className="max-w-sm">
              <Tabs value={period} onChange={setPeriod} items={Object.entries(PERIODS).map(([value, info]) => ({ value, label: info.label }))} />
            </div>
            <p className="text-caption text-ink-mute">Periode mengatur jumlah pengguna baru dan grafik pendaftaran.</p>
          </div>
          <AsyncView state={state}>
            {d && (
              <div className="space-y-5">
                <section aria-label="Ringkasan pendaftaran UMKM" className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:gap-6 lg:grid-cols-4">
                  <StatCard label={periodInfo.userLabel} value={d.newUsers} tone="info" />
                  <StatCard label="Total UMKM Terdaftar" value={d.registeredBusinesses} tone="success" />
                  <StatCard label="Menunggu Verifikasi" value={d.pendingVerification} tone="warning" />
                  <StatCard label="UMKM Terverifikasi" value={d.verifiedBusinesses} tone="success" />
                </section>
                <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
                  <Card className="space-y-4">
                    <div>
                      <h2 className="text-h3">Pendaftaran Pengguna</h2>
                      <p className="mt-1 text-caption text-ink-mute">Jumlah pendaftar per {periodInfo.chartLabel}.</p>
                    </div>
                    <BarChart data={d.userTrend} height={140} />
                  </Card>
                  <Card className="space-y-3">
                    <h2 className="text-h3">UMKM per Kategori (Saat Ini)</h2>
                    <div className="space-y-3">
                      {d.businessesByCategory.map((c) => <ProgressRow key={c.label} {...c} total={sum(d.businessesByCategory)} />)}
                    </div>
                  </Card>
                </div>
              </div>
            )}
          </AsyncView>
        </div>
      </Page>
    </>
  )
}
