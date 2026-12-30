import { useEffect, useState } from 'react'
import { Button, Card, Header, Input, Modal, Page, Textarea, AsyncView } from '../../../shared/components'
import { useAsync } from '../../../shared/hooks/useAsync'
import { governmentService } from '../../../services/governmentService'

export default function AnnouncementsPage() {
  const state = useAsync(() => governmentService.getAnnouncements())
  const [items, setItems] = useState(null)
  const [form, setForm] = useState({ title: '', description: '' })
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    if (state.data) setItems(state.data)
  }, [state.data])

  const saveAnnouncement = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim()) return
    const values = { ...form, date: 'Hari ini' }
    if (editingId) {
      const item = await governmentService.updateAnnouncement(editingId, values)
      setItems((current) => current.map((announcement) => announcement.id === item.id ? item : announcement))
      setMessage('Pengumuman berhasil diperbarui.')
    } else {
      const item = await governmentService.addAnnouncement(values)
      setItems((current) => [...current, item])
      setMessage('Pengumuman berhasil diterbitkan.')
    }
    setForm({ title: '', description: '' })
    setEditingId(null)
  }

  const editAnnouncement = (item) => {
    setEditingId(item.id)
    setForm({ title: item.title, description: item.description })
  }

  const deleteAnnouncement = async (id) => {
    if (!deleting || deleting.id !== id) { setDeleting({ id }); return }
    await governmentService.deleteAnnouncement(id)
    setDeleting(null)
    setItems((current) => current.filter((item) => item.id !== id))
    setMessage('Pengumuman berhasil dihapus.')
  }

  return (
    <>
      <Header title="Pengumuman" subtitle="Informasi untuk UMKM" />
      <Page>
        <form onSubmit={saveAnnouncement} className="space-y-4 rounded-card bg-surface p-5 shadow-card">
          <h2 className="text-h3">{editingId ? 'Edit Pengumuman' : 'Buat Pengumuman'}</h2>
          <Input label="Judul pengumuman" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Judul informasi" required />
          <Textarea label="Isi pengumuman" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Tulis informasi untuk UMKM" required />
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Batal</Button>
            <Button type="submit">Terbitkan</Button>
          </div>
        </form>
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}
        <AsyncView state={state} isEmpty={items && !items.length} emptyProps={{ title: 'Belum ada pengumuman', text: 'Tulis pengumuman pertama untuk UMKM.' }}>
          <div className="grid gap-4 lg:grid-cols-2">
            {items?.map((item) => (
              <Card key={item.id} className="flex flex-col gap-2">
                <h2 className="text-h3">{item.title}</h2>
                <p className="text-body text-ink-soft">{item.description}</p>
                <p className="text-caption text-ink-mute">Diterbitkan: {item.date}</p>
                <div className="mt-auto flex gap-2 pt-1">
                  <Button type="button" variant="outline" full={false} onClick={() => editAnnouncement(item)}>Edit</Button>
                  <Button type="button" variant="danger" full={false} onClick={() => deleteAnnouncement(item.id)}>Hapus</Button>
                </div>
              </Card>
            ))}
          </div>
        </AsyncView>
        <Modal open={!!deleting} title="Hapus Pengumuman?" onClose={() => setDeleting(null)}>
          <p className="mb-4 text-body text-ink-soft">Pengumuman ini akan dihapus dari daftar.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
            <Button type="button" variant="danger" onClick={() => deleteAnnouncement(deleting.id)}>Ya, Hapus</Button>
          </div>
        </Modal>
      </Page>
    </>
  )
}
