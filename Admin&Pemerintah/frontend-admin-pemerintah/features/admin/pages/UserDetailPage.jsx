import { useState } from 'react'
import { useParams } from 'react-router-dom'
import { Header, Page, Card, Badge, Button, Modal, Input, Textarea, AsyncView } from '../../../shared/components'
import { useAsync } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'
import { ROLE_LABEL, STATUS_LABEL, STATUS_TONE } from './UsersPage'

const DOC_LABEL = { nib: 'NIB', npwp: 'NPWP', rekening: 'Rekening Bank' }
const DOC_STATUS_LABEL = { pending: 'Menunggu', verified: 'Terverifikasi', rejected: 'Ditolak' }
const DOC_STATUS_TONE = { pending: 'warning', verified: 'success', rejected: 'danger' }

const Row = ({ label, value }) => (
  <div className="flex justify-between gap-4 py-2.5 text-body">
    <dt className="text-ink-soft">{label}</dt>
    <dd className="text-right font-medium text-ink">{value}</dd>
  </div>
)

export default function UserDetailPage() {
  const { id } = useParams()
  const state = useAsync(() => adminService.getUser(id), [id])
  const [modal, setModal] = useState(null) // 'suspend' | 'edit' | null
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  const [actionError, setActionError] = useState('')
  const [editForm, setEditForm] = useState({ name: '', email: '', phone: '', city: '', businessName: '' })
  const [editErrors, setEditErrors] = useState({})
  const u = state.data

  const change = async (status) => {
    setBusy(true); setActionError('')
    try {
      await adminService.updateUserStatus(id, status, reason)
      setModal(null); setReason(''); state.reload()
    } catch (e) {
      setActionError(e.message)
    } finally { setBusy(false) }
  }

  const openEdit = () => {
    setEditErrors({})
    setEditForm({ name: u.name, email: u.email, phone: u.phone, city: u.city, businessName: u.businessName })
    setModal('edit')
  }

  const saveEdit = async () => {
    const errors = {}
    if (!editForm.name.trim()) errors.name = 'Nama wajib diisi.'
    if (!editForm.email.trim()) errors.email = 'Email wajib diisi.'
    if (Object.keys(errors).length) { setEditErrors(errors); return }
    setBusy(true); setActionError('')
    try {
      await adminService.updateUser(id, editForm)
      setModal(null); state.reload()
    } catch (e) {
      setActionError(e.message)
    } finally { setBusy(false) }
  }

  return (
    <>
      <Header title="Detail Pengguna" back />
      <Page>
        <h2 className="sr-only">Profil dan aktivitas pengguna</h2>
        <AsyncView state={state}>
          {u && (
            <div className="mx-auto w-full max-w-3xl space-y-5">
              <Card className="flex flex-col items-center gap-2 py-6 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-pill bg-primary-light text-h1 text-primary">{u.name[0]}</span>
                <h2 className="max-w-none text-h2">{u.name}</h2>
                <p className="text-body text-ink-soft">{u.businessName}</p>
                <div className="flex flex-wrap justify-center gap-2"><Badge tone="info">{ROLE_LABEL[u.role] ?? u.role}</Badge><Badge tone={STATUS_TONE[u.status]}>{STATUS_LABEL[u.status]}</Badge></div>
              </Card>
              <Card className="space-y-2">
                <h2 className="text-h3">Informasi Pengguna</h2>
                <dl className="divide-y divide-line">
                  <Row label="Kategori Usaha" value={u.category} />
                  <Row label="Kota" value={u.city} />
                  <Row label="WhatsApp" value={u.phone} />
                  <Row label="Email" value={u.email} />
                  <Row label="Bergabung" value={u.joinedAt} />
                  <Row label="Jumlah Produk" value={u.productCount} />
                </dl>
              </Card>
              {!!u.legalDocuments?.length && (
                <Card className="space-y-2">
                  <h2 className="text-h3">Legalitas Usaha</h2>
                  <dl className="divide-y divide-line">
                    {u.legalDocuments.map((doc) => (
                      <div key={doc.type} className="flex items-center justify-between gap-4 py-2.5 text-body">
                        <div className="min-w-0">
                          <dt className="text-ink-soft">{DOC_LABEL[doc.type]}</dt>
                          <dd className="truncate text-caption text-ink-mute">
                            {doc.type === 'rekening' ? `${doc.bankName || '-'} · ${doc.number || '-'} · ${doc.holderName || '-'}` : doc.number || '-'}
                          </dd>
                        </div>
                        <Badge tone={DOC_STATUS_TONE[doc.status]}>{DOC_STATUS_LABEL[doc.status]}</Badge>
                      </div>
                    ))}
                  </dl>
                  <p className="text-caption text-ink-mute">Verifikasi dokumen dilakukan oleh akun Pemerintah.</p>
                </Card>
              )}
              {actionError && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{actionError}</p>}
              <section aria-label="Tindakan akun" className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                <Button variant="outline" onClick={openEdit}>Edit Data</Button>
                {u.status === 'pending' && <Button loading={busy} onClick={() => change('verified')}>Verifikasi Akun</Button>}
                {u.status === 'suspended' && <Button loading={busy} onClick={() => change('verified')}>Aktifkan Kembali</Button>}
                {u.status !== 'suspended' && <Button variant="danger" onClick={() => setModal('suspend')}>Tangguhkan Akun</Button>}
              </section>
              <Modal open={modal === 'edit'} title="Edit Data Pengguna" onClose={() => setModal(null)}>
                <form onSubmit={(event) => { event.preventDefault(); saveEdit() }} className="space-y-3">
                  <Input label="Nama" value={editForm.name} error={editErrors.name} onChange={(e) => setEditForm({ ...editForm, name: e.target.value })} />
                  <Input label="Email" type="email" value={editForm.email} error={editErrors.email} onChange={(e) => setEditForm({ ...editForm, email: e.target.value })} />
                  <Input label="WhatsApp" value={editForm.phone} onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })} />
                  <Input label="Kota" value={editForm.city} onChange={(e) => setEditForm({ ...editForm, city: e.target.value })} />
                  <Input label="Nama Usaha" value={editForm.businessName} onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })} />
                  <div className="grid grid-cols-2 gap-3 pt-1">
                    <Button type="button" variant="outline" disabled={busy} onClick={() => setModal(null)}>Batal</Button>
                    <Button type="submit" loading={busy}>Simpan</Button>
                  </div>
                </form>
              </Modal>
              <Modal open={modal === 'suspend'} title="Tangguhkan Akun?" onClose={() => setModal(null)}>
                <p className="mb-3 text-body text-ink-soft">Pengguna tidak akan bisa masuk sampai diaktifkan kembali.</p>
                <Textarea aria-label="Alasan" placeholder="Alasan penangguhan (opsional)" value={reason} onChange={(e) => setReason(e.target.value)} />
                <div className="mt-4 grid grid-cols-2 gap-3">
                  <Button variant="outline" disabled={busy} onClick={() => setModal(null)}>Batal</Button>
                  <Button variant="danger" loading={busy} onClick={() => change('suspended')}>Ya, Tangguhkan</Button>
                </div>
              </Modal>
            </div>
          )}
        </AsyncView>
      </Page>
    </>
  )
}
