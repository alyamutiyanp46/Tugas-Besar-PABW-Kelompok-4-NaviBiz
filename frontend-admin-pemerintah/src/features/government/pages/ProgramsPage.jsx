import { useEffect, useState } from 'react'
import { Button, Card, Header, Input, Modal, Page, Textarea, AsyncView } from '../../../shared/components'
import { useAsync } from '../../../shared/hooks/useAsync'
import { governmentService } from '../../../services/governmentService'

export default function ProgramsPage() {
  const state = useAsync(() => governmentService.getPrograms())
  const [programs, setPrograms] = useState(null)
  const [form, setForm] = useState({ title: '', description: '' })
  const [message, setMessage] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [deleting, setDeleting] = useState(null)

  useEffect(() => {
    if (state.data) setPrograms(state.data)
  }, [state.data])

  const saveProgram = async (event) => {
    event.preventDefault()
    if (!form.title.trim() || !form.description.trim()) return
    const values = { ...form, date: 'Hari ini' }
    if (editingId) {
      const item = await governmentService.updateProgram(editingId, values)
      setPrograms((current) => current.map((program) => program.id === item.id ? item : program))
      setMessage('Program pembinaan berhasil diperbarui.')
    } else {
      const item = await governmentService.addProgram(values)
      setPrograms((current) => [...current, item])
      setMessage('Program pembinaan berhasil dibuat.')
    }
    setForm({ title: '', description: '' })
    setEditingId(null)
  }

  const editProgram = (program) => {
    setEditingId(program.id)
    setForm({ title: program.title, description: program.description })
  }

  const deleteProgram = async (id) => {
    if (!deleting || deleting.id !== id) { setDeleting({ id }); return }
    await governmentService.deleteProgram(id)
    setDeleting(null)
    setPrograms((current) => current.filter((program) => program.id !== id))
    setMessage('Program pembinaan berhasil dihapus.')
  }

  return (
    <>
      <Header title="Pembinaan UMKM" subtitle="Program dari Pemerintah Daerah" />
      <Page>
        <form onSubmit={saveProgram} className="space-y-4 rounded-card bg-surface p-5 shadow-card">
          <h2 className="text-h3">{editingId ? 'Edit Program' : 'Tambah Program'}</h2>
          <Input label="Nama program" value={form.title} onChange={(event) => setForm({ ...form, title: event.target.value })} placeholder="Contoh: Pembinaan Legalitas Usaha" required />
          <Textarea label="Deskripsi program" value={form.description} onChange={(event) => setForm({ ...form, description: event.target.value })} placeholder="Jelaskan program untuk UMKM" required />
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Batal</Button>
            <Button type="submit">Simpan</Button>
          </div>
        </form>
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}
        <AsyncView state={state} isEmpty={programs && !programs.length} emptyProps={{ title: 'Belum ada program', text: 'Tambahkan program pembinaan pertama untuk UMKM.' }}>
          <div className="grid gap-4 lg:grid-cols-2">
            {programs?.map((program) => (
              <Card key={program.id} className="flex flex-col gap-2">
                <h2 className="text-h3">{program.title}</h2>
                <p className="text-body text-ink-soft">{program.description}</p>
                <p className="text-caption text-ink-mute">Dibuat: {program.date}</p>
                <div className="mt-auto flex gap-2 pt-1">
                  <Button type="button" variant="outline" full={false} onClick={() => editProgram(program)}>Edit</Button>
                  <Button type="button" variant="danger" full={false} onClick={() => deleteProgram(program.id)}>Hapus</Button>
                </div>
              </Card>
            ))}
          </div>
        </AsyncView>
        <Modal open={!!deleting} title="Hapus Program?" onClose={() => setDeleting(null)}>
          <p className="mb-4 text-body text-ink-soft">Program pembinaan ini akan dihapus dari daftar.</p>
          <div className="grid grid-cols-2 gap-3">
            <Button type="button" variant="outline" onClick={() => setDeleting(null)}>Batal</Button>
            <Button type="button" variant="danger" onClick={() => deleteProgram(deleting.id)}>Ya, Hapus</Button>
          </div>
        </Modal>
      </Page>
    </>
  )
}
