import { useEffect, useState } from 'react'
import { CalendarDays, Plus } from 'lucide-react'
import { Button, Card, Header, Input, Modal, Page, Textarea, AsyncView } from '../../../shared/components'
import { governmentService } from '../../../services/governmentService'

const MONTHS = { Januari: '01', Februari: '02', Maret: '03', April: '04', Mei: '05', Juni: '06', Juli: '07', Agustus: '08', September: '09', Oktober: '10', November: '11', Desember: '12' }
const toDateInput = (date) => {
  if (/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
  const [day, month, year] = date.split(' ')
  return `${year}-${MONTHS[month]}-${day.padStart(2, '0')}`
}
const showDate = (date) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return date
  return new Intl.DateTimeFormat('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }).format(new Date(`${date}T00:00:00`))
}

export default function TrainingPage() {
  const [state, setState] = useState({ loading: true, data: null, error: null })
  const [form, setForm] = useState({ title: '', description: '', date: '' })
  const [showForm, setShowForm] = useState(false)
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    governmentService.getTrainings()
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [])

  const saveTraining = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim() || !form.date) return
    if (editingId) {
      const item = await governmentService.updateTraining(editingId, form)
      setState((current) => ({ ...current, data: current.data.map((training) => training.id === item.id ? item : training) }))
      setMessage('Pelatihan berhasil diperbarui.')
    } else {
      const item = await governmentService.addTraining(form)
      setState((current) => ({ ...current, data: [...(current.data ?? []), item] }))
      setMessage('Pelatihan berhasil ditambahkan.')
    }
    setForm({ title: '', description: '', date: '' })
    setEditingId(null)
    setShowForm(false)
  }

  const editTraining = (training) => {
    setEditingId(training.id)
    setForm({ title: training.title, description: training.description, date: toDateInput(training.date) })
    setShowForm(true)
  }

  const deleteTraining = async (id) => {
    if (!deleting || deleting.id !== id) { setDeleting({ id }); return }
    await governmentService.deleteTraining(id)
    setDeleting(null)
    setState((current) => ({ ...current, data: current.data.filter((training) => training.id !== id) }))
    setMessage('Pelatihan berhasil dihapus.')
  }

  return (
    <>
      <Header title="Pelatihan" subtitle="Program pembinaan UMKM" />
      <Page>
        <div>
          <Button type="button" full={false} className="w-full sm:w-auto" onClick={() => { setEditingId(null); setForm({ title: '', description: '', date: '' }); setShowForm((value) => !value) }}><Plus size={18} />Tambah Pelatihan</Button>
        </div>
        {showForm && (
          <form onSubmit={(event) => { event.preventDefault(); saveTraining(event) }} className="space-y-4 rounded-card bg-surface p-5 shadow-card">
            <h2 className="text-h3">{editingId ? 'Edit Pelatihan' : 'Tambah Pelatihan'}</h2>
            <Input label="Judul pelatihan" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} required />
            <Textarea label="Deskripsi" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} required />
            <Input label="Tanggal" type="date" value={form.date} onChange={(event) => setForm({ ...form, date: event.target.value })} required />
            <div className="grid grid-cols-2 gap-3">
              <Button type="button" variant="outline" onClick={() => { setShowForm(false); setEditingId(null) }}>Batal</Button>
              <Button type="submit">Simpan</Button>
            </div>
          </form>
        )}
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}
        <AsyncView state={state} isEmpty={state.data && !state.data.length} emptyProps={{ title: 'Belum ada pelatihan', text: 'Tambahkan pelatihan pertama untuk UMKM.' }}>
          <div className="grid gap-4 lg:grid-cols-2">
            {state.data?.map((training) => (
              <Card key={training.id} className="flex flex-col gap-3">
                <div className="flex items-start justify-between gap-3">
                  <h2 className="text-h3">{training.title}</h2>
                  <span className="shrink-0 rounded-pill bg-success-light px-2.5 py-0.5 text-caption font-medium text-success">Aktif</span>
                </div>
                <p className="text-body text-ink-soft">{training.description}</p>
                <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-caption text-ink-mute">
                  <p className="flex items-center gap-1.5"><CalendarDays size={15} className="shrink-0" />{showDate(training.date)}</p>
                  <p className="tabular-nums">{training.accessCount} UMKM mengakses</p>
                </div>
                <div className="mt-auto flex gap-2 pt-1">
                  <Button type="button" variant="outline" full={false} onClick={() => editTraining(training)}>Edit</Button>
                  <Button type="button" variant="danger" full={false} onClick={() => deleteTraining(training.id)}>Hapus</Button>
                </div>
              </Card>
            ))}
          </div>
        </AsyncView>
        <Modal open={!!deleting} title="Hapus Pelatihan?" onClose={() => setDeleting(null)}>
          <p className="mb-4 text-body text-ink-soft">Pelatihan ini akan dihapus dari daftar dan tidak bisa dikembalikan.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
            <Button type="button" variant="danger" onClick={() => deleteTraining(deleting.id)}>Ya, Hapus</Button>
          </div>
        </Modal>
      </Page>
    </>
  )
}
