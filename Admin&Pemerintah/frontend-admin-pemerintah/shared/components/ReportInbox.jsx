import { useEffect, useState } from 'react'
import { Inbox, Mail, MessageSquareWarning } from 'lucide-react'
import { Header, Page, Card, Chip, SearchBar, Badge, Pagination, AsyncView, Modal, Button, Textarea, StatCard } from './index'
import { useAsync, useDebounce } from '../hooks/useAsync'
import { adminService } from '../../services/adminService'
import { governmentService } from '../../services/governmentService'

export const REPORT_ROLE_LABEL = { pemilik_umkm: 'Pemilik UMKM', calon_pemilik_umkm: 'Calon Pemilik UMKM', konsumen: 'Konsumen' }
export const REPORT_CATEGORY_LABEL = { bug: 'Bug', complaint: 'Keluhan', suggestion: 'Saran', other: 'Lainnya' }
export const REPORT_STATUS_LABEL = { new: 'Baru', in_review: 'Ditinjau', resolved: 'Selesai', rejected: 'Ditolak' }
export const REPORT_STATUS_TONE = { new: 'warning', in_review: 'info', resolved: 'success', rejected: 'danger' }

const STATUSES = [['all', 'Semua'], ['new', 'Baru'], ['in_review', 'Ditinjau'], ['resolved', 'Selesai'], ['rejected', 'Ditolak']]
const CATEGORIES = [['all', 'Semua'], ['bug', 'Bug'], ['complaint', 'Keluhan'], ['suggestion', 'Saran'], ['other', 'Lainnya']]
const ROLES = [['all', 'Semua'], ['pemilik_umkm', 'Pemilik UMKM'], ['calon_pemilik_umkm', 'Calon Pemilik'], ['konsumen', 'Konsumen']]

const formatDate = (value) => {
  try {
    return new Intl.DateTimeFormat('id-ID', { dateStyle: 'medium', timeStyle: 'short', timeZone: 'Asia/Jakarta' }).format(new Date(value))
  } catch {
    return value
  }
}

/**
 * Kotak masuk laporan bug/keluhan. Dipakai Admin (semua role) dan
 * Pemerintah (hanya pelapor Pemilik UMKM).
 */
export default function ReportInbox({ scope = 'admin' }) {
  const isGov = scope === 'government'
  const service = isGov ? governmentService : adminService
  const [status, setStatus] = useState('all')
  const [category, setCategory] = useState('all')
  const [role, setRole] = useState('all')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [selected, setSelected] = useState(null)
  const [form, setForm] = useState({ status: 'new', adminNote: '' })
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')
  const q = useDebounce(search)

  useEffect(() => setPage(1), [status, category, role, q])
  const state = useAsync(
    () => service.listReportsInbox({ status, category, role: isGov ? 'all' : role, search: q, page }),
    [scope, status, category, role, q, page],
  )
  const d = state.data

  const openDetail = (item) => {
    setSelected(item)
    setForm({ status: item.status, adminNote: item.adminNote ?? '' })
    setMessage('')
  }

  const save = async () => {
    if (!selected) return
    setSaving(true)
    setMessage('')
    try {
      await service.updateReportInbox(selected.id, { status: form.status, adminNote: form.adminNote })
      setSelected(null)
      setMessage('Laporan berhasil diperbarui.')
      state.reload()
    } catch (err) {
      setMessage(err.message || 'Gagal menyimpan laporan.')
    } finally {
      setSaving(false)
    }
  }

  const summary = d?.summary ?? { new: 0, in_review: 0, resolved: 0, rejected: 0, total: 0 }

  return (
    <>
      <Header
        title={isGov ? 'Laporan Masalah UMKM' : 'Laporan Masalah'}
        subtitle={isGov ? 'Keluhan dan bug dari Pemilik UMKM' : 'Keluhan, bug, dan saran dari 3 role'}
      />
      <Page>
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}

        <section aria-label="Ringkasan laporan" className="grid grid-cols-2 gap-4 lg:grid-cols-4">
          <StatCard icon={Inbox} label="Laporan Baru" value={summary.new} tone="warning" />
          <StatCard icon={MessageSquareWarning} label="Sedang Ditinjau" value={summary.in_review} tone="info" />
          <StatCard icon={Mail} label="Selesai" value={summary.resolved} tone="success" />
          <StatCard icon={Inbox} label="Total Laporan" value={summary.total} tone="info" />
        </section>

        <section aria-label="Pencarian dan filter laporan" className="space-y-3">
          <div className="lg:max-w-md">
            <SearchBar value={search} onChange={setSearch} placeholder="Cari judul, pesan, nama, atau email..." />
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-medium text-ink-mute">Status</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter status laporan">
              {STATUSES.map(([v, l]) => <Chip key={v} active={status === v} onClick={() => setStatus(v)}>{l}</Chip>)}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-caption font-medium text-ink-mute">Kategori</span>
            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter kategori laporan">
              {CATEGORIES.map(([v, l]) => <Chip key={v} active={category === v} onClick={() => setCategory(v)}>{l}</Chip>)}
            </div>
          </div>
          {!isGov && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-caption font-medium text-ink-mute">Pelapor</span>
              <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter pelapor">
                {ROLES.map(([v, l]) => <Chip key={v} active={role === v} onClick={() => setRole(v)}>{l}</Chip>)}
              </div>
            </div>
          )}
        </section>

        <AsyncView
          state={state}
          isEmpty={d && d.items.length === 0}
          emptyProps={{ title: 'Belum ada laporan', text: 'Laporan yang dikirim dari aplikasi role akan muncul di sini.' }}
        >
          {d && (
            <>
              <div className="grid gap-3">
                {d.items.map((item) => (
                  <Card key={item.id} className="space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <Badge tone={REPORT_STATUS_TONE[item.status]}>{REPORT_STATUS_LABEL[item.status] ?? item.status}</Badge>
                          <Badge tone="info">{REPORT_CATEGORY_LABEL[item.category] ?? item.category}</Badge>
                          <Badge tone="neutral">{REPORT_ROLE_LABEL[item.reporterRole] ?? item.reporterRole}</Badge>
                        </div>
                        <h2 className="text-h3 break-words">{item.subject}</h2>
                        <p className="text-caption text-ink-soft">
                          {item.reporterName} · {item.reporterEmail}{item.reporterPhone ? ` · ${item.reporterPhone}` : ''}
                        </p>
                      </div>
                      <span className="shrink-0 whitespace-nowrap text-caption tabular-nums text-ink-mute">{formatDate(item.createdAt)}</span>
                    </div>
                    <p className="line-clamp-3 whitespace-pre-line text-body text-ink-soft">{item.message}</p>
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="text-caption text-ink-mute">
                        Email: {item.emailStatus === 'sent' ? 'terkirim' : item.emailStatus === 'failed' ? 'gagal' : 'menunggu'}
                        {item.pageUrl ? ` · ${item.pageUrl}` : ''}
                      </span>
                      <Button type="button" variant="outline" full={false} onClick={() => openDetail(item)}>Lihat & Tindak Lanjuti</Button>
                    </div>
                  </Card>
                ))}
              </div>
              <Pagination page={d.page} pageCount={Math.ceil(d.total / d.pageSize)} onChange={setPage} />
            </>
          )}
        </AsyncView>

        <Modal open={!!selected} title="Detail Laporan" onClose={() => setSelected(null)}>
          {selected && (
            <div className="space-y-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone={REPORT_STATUS_TONE[selected.status]}>{REPORT_STATUS_LABEL[selected.status] ?? selected.status}</Badge>
                <Badge tone="info">{REPORT_CATEGORY_LABEL[selected.category] ?? selected.category}</Badge>
                <Badge tone="neutral">{REPORT_ROLE_LABEL[selected.reporterRole] ?? selected.reporterRole}</Badge>
              </div>
              <div>
                <h3 className="break-words text-h3">{selected.subject}</h3>
                <p className="mt-1 text-caption text-ink-soft">
                  {selected.reporterName} · {selected.reporterEmail}{selected.reporterPhone ? ` · ${selected.reporterPhone}` : ''}
                </p>
                <p className="text-caption text-ink-mute">{formatDate(selected.createdAt)}{selected.pageUrl ? ` · ${selected.pageUrl}` : ''}</p>
              </div>
              <p className="max-h-48 overflow-y-auto whitespace-pre-line rounded-control bg-surface-alt p-3 text-body text-ink">{selected.message}</p>
              <div>
                <p className="mb-1.5 text-caption font-medium text-ink-soft">Status laporan</p>
                <div className="flex flex-wrap gap-1.5" role="group" aria-label="Ubah status laporan">
                  {STATUSES.filter(([v]) => v !== 'all').map(([v, l]) => (
                    <Chip key={v} active={form.status === v} onClick={() => setForm((f) => ({ ...f, status: v }))}>{l}</Chip>
                  ))}
                </div>
              </div>
              <Textarea
                label="Catatan tindak lanjut"
                value={form.adminNote}
                onChange={(event) => setForm((f) => ({ ...f, adminNote: event.target.value }))}
                placeholder="Tulis catatan penanganan laporan..."
                rows={3}
              />
              <div className="grid grid-cols-2 gap-3">
                <Button type="button" variant="outline" onClick={() => setSelected(null)}>Batal</Button>
                <Button type="button" loading={saving} onClick={save}>Simpan</Button>
              </div>
            </div>
          )}
        </Modal>
      </Page>
    </>
  )
}
