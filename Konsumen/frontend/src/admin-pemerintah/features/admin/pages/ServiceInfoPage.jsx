import { useEffect, useState } from 'react'
import { Button, Card, Header, Input, Page, Textarea, AsyncView } from '../../../shared/components'
import { useAsync } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'

export default function ServiceInfoPage() {
  const state = useAsync(() => adminService.listServiceInfo())
  const [items, setItems] = useState(null)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (state.data) setItems(state.data)
  }, [state.data])

  const changeItem = (id, field, value) => {
    setItems((current) => current.map((item) => item.id === id ? { ...item, [field]: value } : item))
  }

  const saveItem = async (item) => {
    await adminService.updateServiceInfo(item.id, item)
    setMessage('Informasi layanan berhasil disimpan.')
  }

  return (
    <>
      <Header title="Informasi Layanan" subtitle="Kelola informasi yang tampil di NaviBiz" />
      <Page>
        <h2 className="sr-only">Daftar informasi layanan</h2>
        {message && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">{message}</p>}
        <AsyncView state={state} isEmpty={items && !items.length} emptyProps={{ title: 'Belum ada informasi layanan', text: 'Informasi yang ditambahkan akan tampil di sini.' }}>
          <div className="grid gap-4 lg:grid-cols-2">
            {items?.map((item) => (
              <Card key={item.id} className="flex flex-col gap-3">
                <Input label="Judul layanan" value={item.title} onChange={(event) => changeItem(item.id, 'title', event.target.value)} />
                <Textarea label="Deskripsi layanan" value={item.description} onChange={(event) => changeItem(item.id, 'description', event.target.value)} />
                <div className="mt-auto pt-1">
                  <Button type="button" full={false} onClick={() => saveItem(item)}>Simpan</Button>
                </div>
              </Card>
            ))}
          </div>
        </AsyncView>
      </Page>
    </>
  )
}
