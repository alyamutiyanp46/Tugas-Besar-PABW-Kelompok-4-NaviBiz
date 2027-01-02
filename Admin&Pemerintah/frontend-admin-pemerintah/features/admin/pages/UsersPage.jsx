import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { ChevronRight } from 'lucide-react'
import { Header, Page, Card, Chip, SearchBar, Badge, Pagination, AsyncView } from '../../../shared/components'
import { useAsync, useDebounce } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'

export const STATUS_TONE = { verified: 'success', pending: 'warning', suspended: 'danger' }
export const STATUS_LABEL = { verified: 'Terverifikasi', pending: 'Menunggu', suspended: 'Ditangguhkan' }
// Label peran mengikuti aktor pada SRS: Pemilik UMKM, Calon Pemilik UMKM, Konsumen.
export const ROLE_LABEL = { pemasok: 'Pemilik UMKM', konsumen: 'Konsumen', investor: 'Calon Pemilik UMKM' }
const ROLES = [['all', 'Semua'], ['pemasok', 'Pemilik UMKM'], ['konsumen', 'Konsumen'], ['investor', 'Calon Pemilik UMKM']]
const STATUSES = [['all', 'Semua Status'], ['pending', 'Menunggu'], ['verified', 'Terverifikasi'], ['suspended', 'Ditangguhkan']]

export default function UsersPage() {
  const [params] = useSearchParams()
  const [role, setRole] = useState('all')
  const [status, setStatus] = useState(params.get('status') ?? 'all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const q = useDebounce(search)

  useEffect(() => setPage(1), [role, status, q])
  const state = useAsync(() => adminService.listUsers({ role, status, search: q, page }), [role, status, q, page])
  const d = state.data

  return (
    <>
      <Header title="Pengguna" subtitle="Kelola dan verifikasi akun" />
      <Page>
        <section aria-label="Pencarian dan filter pengguna" className="space-y-3">
          <div className="lg:max-w-md">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari nama atau usaha..." />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-medium text-ink-mute">Peran</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter peran">
              {ROLES.map(([v, l]) => <Chip key={v} active={role === v} onClick={() => setRole(v)}>{l}</Chip>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-medium text-ink-mute">Status</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status">
              {STATUSES.map(([v, l]) => <Chip key={v} active={status === v} onClick={() => setStatus(v)}>{l}</Chip>)}
            </div>
          </div>
        </section>

        <AsyncView state={state} isEmpty={d && d.items.length === 0} emptyProps={{ title: 'Pengguna tidak ditemukan', text: 'Coba ubah kata kunci atau filter.' }}>
          {d && (
            <>
              <div className="grid gap-2 lg:hidden">
                {d.items.map((u) => (
                  <Link key={u.id} to={`/admin/pengguna/${u.id}`} className="block min-w-0 rounded-card focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary">
                    <Card className="flex min-h-tap min-w-0 items-center gap-3 p-3 transition-colors hover:bg-surface-alt">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-primary-light text-h3 text-primary">{u.name[0]}</span>
                      <div className="min-w-0 flex-1 space-y-1">
                        <p className="truncate text-body font-medium text-ink">{u.name}</p>
                        <p className="truncate text-caption text-ink-soft">{u.businessName}</p>
                        <p className="truncate text-caption text-ink-mute">{u.city}</p>
                        <div className="flex flex-wrap gap-1.5"><Badge tone="info">{ROLE_LABEL[u.role] ?? u.role}</Badge><Badge tone={STATUS_TONE[u.status]}>{STATUS_LABEL[u.status]}</Badge></div>
                      </div>
                      <ChevronRight size={18} className="shrink-0 text-ink-mute" />
                    </Card>
                  </Link>
                ))}
              </div>
              <div className="hidden overflow-hidden rounded-card bg-surface shadow-card lg:block">
                <table className="w-full text-left text-body">
                  <thead className="border-b border-line bg-surface-alt text-caption text-ink-soft">
                    <tr>
                      <th className="px-4 py-3 font-medium">Pengguna</th>
                      <th className="px-4 py-3 font-medium">Peran</th>
                      <th className="px-4 py-3 font-medium">Kota</th>
                      <th className="px-4 py-3 font-medium">Status</th>
                      <th className="px-4 py-3 font-medium">Bergabung</th>
                      <th className="px-4 py-3 text-right font-medium">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-line">
                    {d.items.map((u) => (
                      <tr key={u.id} className="transition-colors hover:bg-surface-alt">
                        <td className="px-4 py-3">
                          <p className="font-medium text-ink">{u.name}</p>
                          <p className="text-caption text-ink-soft">{u.businessName}</p>
                        </td>
                        <td className="px-4 py-3"><Badge tone="info">{ROLE_LABEL[u.role] ?? u.role}</Badge></td>
                        <td className="px-4 py-3">{u.city}</td>
                        <td className="px-4 py-3"><Badge tone={STATUS_TONE[u.status]}>{STATUS_LABEL[u.status]}</Badge></td>
                        <td className="whitespace-nowrap px-4 py-3 tabular-nums text-ink-soft">{u.joinedAt}</td>
                        <td className="px-4 py-3 text-right"><Link className="whitespace-nowrap font-medium text-primary hover:underline" to={`/admin/pengguna/${u.id}`}>Lihat detail</Link></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <Pagination page={d.page} pageCount={Math.ceil(d.total / d.pageSize)} onChange={setPage} />
            </>
          )}
        </AsyncView>
      </Page>
    </>
  )
}
