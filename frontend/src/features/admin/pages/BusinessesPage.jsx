import { useEffect, useState } from 'react'
import { Badge, Button, Card, Header, Input, Modal, Page, SearchBar, AsyncView } from '../../../shared/components'
import { adminService } from '../../../services/adminService'

const CATEGORIES = ['all', 'Kuliner', 'Fashion', 'Retail', 'Jasa']
const CITIES = ['all', 'Bandung', 'Cimahi', 'Kabupaten Bandung', 'Kabupaten Bandung Barat']
const STATUS_LABEL = { pending: 'Menunggu', verified: 'Terverifikasi', suspended: 'Ditangguhkan' }
const STATUS_TONE = { pending: 'warning', verified: 'success', suspended: 'danger' }

export default function BusinessesPage() {
  const [state, setState] = useState({ loading: true, data: null, error: null })
  const [search, setSearch] = useState('')
  const [category, setCategory] = useState('all')
  const [city, setCity] = useState('all')
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ businessName: '', category: '', city: '' })
  const [errors, setErrors] = useState({})
  const [saving, setSaving] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    adminService.listBusinesses({ search, category, city })
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [search, category, city])

  const openEdit = (business) => {
    setErrors({})
    setMessage('')
    setForm({ businessName: business.businessName, category: business.category, city: business.city })
    setEditing(business)
  }

  const saveBusiness = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (!form.businessName.trim()) nextErrors.businessName = 'Nama usaha wajib diisi.'
    if (Object.keys(nextErrors).length) { setErrors(nextErrors); return }
    setSaving(true)
    try {
      const updated = await adminService.updateBusiness(editing.id, form)
      setState((current) => ({ ...current, data: current.data.map((item) => item.id === updated.id ? updated : item) }))
      setEditing(null)
      setMessage('Data UMKM berhasil diperbarui.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <>
      <Header title="Data UMKM" subtitle="Kelola data usaha yang terdaftar" />
      <Page>
        <h2 className="sr-only">Daftar data UMKM</h2>
        <section className="grid gap-3 lg:grid-cols-[1fr_180px_180px]" aria-label="Filter data UMKM">
          <SearchBar value={search} onChange={setSearch} placeholder="Cari nama usaha atau pemilik..." />
          <select className="min-h-tap rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter kategori">
            {CATEGORIES.map((item) => <option key={item} value={item}>{item === 'all' ? 'Semua kategori' : item}</option>)}
          </select>
          <select className="min-h-tap rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={city} onChange={(event) => setCity(event.target.value)} aria-label="Filter kota">
            {CITIES.map((item) => <option key={item} value={item}>{item === 'all' ? 'Semua kota' : item}</option>)}
          </select>
        </section>
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}
        <AsyncView state={state} isEmpty={state.data && !state.data.length} emptyProps={{ title: 'Data UMKM tidak ditemukan', text: 'Coba ubah pencarian atau filter.' }}>
          {state.data && (
            <div className="grid gap-3 lg:grid-cols-3">
              {state.data.map((business) => (
                <Card key={business.id} className="flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="truncate text-h3">{business.businessName}</h3>
                      <p className="mt-0.5 truncate text-caption text-ink-soft">Pemilik: {business.name}</p>
                    </div>
                    <Badge tone={STATUS_TONE[business.status]}>{STATUS_LABEL[business.status]}</Badge>
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-caption text-ink-soft">
                    <Badge tone="info">{business.category}</Badge>
                    <Badge>{business.city}</Badge>
                    <span className="tabular-nums">{business.productCount} produk</span>
                  </div>
                  <div className="mt-auto pt-1">
                    <Button type="button" variant="outline" full={false} onClick={() => openEdit(business)}>Edit</Button>
                  </div>
                </Card>
              ))}
            </div>
          )}
        </AsyncView>
        <Modal open={!!editing} title="Edit Data UMKM" onClose={() => setEditing(null)}>
          <form onSubmit={saveBusiness} className="space-y-3">
            <Input label="Nama Usaha" value={form.businessName} error={errors.businessName} onChange={(event) => setForm({ ...form, businessName: event.target.value })} />
            <div>
              <label htmlFor="edit-kategori" className="mb-1.5 block text-caption font-medium text-ink-soft">Kategori</label>
              <select id="edit-kategori" className="min-h-tap w-full rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={form.category} onChange={(event) => setForm({ ...form, category: event.target.value })}>
                {CATEGORIES.filter((item) => item !== 'all').map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div>
              <label htmlFor="edit-kota" className="mb-1.5 block text-caption font-medium text-ink-soft">Kota</label>
              <select id="edit-kota" className="min-h-tap w-full rounded-control border border-field bg-surface px-3 text-body text-ink transition-colors" value={form.city} onChange={(event) => setForm({ ...form, city: event.target.value })}>
                {CITIES.filter((item) => item !== 'all').map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button type="button" variant="outline" disabled={saving} onClick={() => setEditing(null)}>Batal</Button>
              <Button type="submit" loading={saving}>Simpan</Button>
            </div>
          </form>
        </Modal>
      </Page>
    </>
  )
}
