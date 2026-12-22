import { useEffect, useState } from 'react'
import { CheckCircle2 } from 'lucide-react'
import { Badge, Card, Header, Page, Tabs, AsyncView } from '../../../shared/components'
import { governmentService } from '../../../services/governmentService'

const FILTERS = [
  { value: 'all', label: 'Semua' },
  { value: 'Pelatihan', label: 'Pelatihan' },
  { value: 'Pembinaan', label: 'Pembinaan' },
]

export default function ProgramMonitoringPage() {
  const [state, setState] = useState({ loading: true, data: null, error: null })
  const [filter, setFilter] = useState('all')

  useEffect(() => {
    governmentService.getAccessSummary()
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [])

  const items = state.data?.filter((item) => filter === 'all' || item.type === filter) ?? []

  return (
    <>
      <Header title="Monitoring Pembinaan" subtitle="Jumlah UMKM yang mengakses informasi" />
      <Page>
        <h2 className="sr-only">Monitoring akses informasi pembinaan</h2>
        <div className="max-w-sm">
          <Tabs items={FILTERS} value={filter} onChange={setFilter} />
        </div>
        <AsyncView state={state}>
          <div className="grid gap-3 lg:grid-cols-2">
            {items.map((item) => (
              <Card key={item.id} className="flex items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-pill bg-success-light text-success"><CheckCircle2 size={20} /></span>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-h3">{item.title}</h2>
                    <Badge tone="info">{item.type}</Badge>
                  </div>
                  <p className="mt-0.5 text-body tabular-nums text-ink-soft">{item.accessCount} UMKM telah mengakses</p>
                </div>
              </Card>
            ))}
          </div>
          {state.data && !items.length && <p className="py-6 text-center text-body text-ink-mute">Belum ada informasi yang dipantau.</p>}
        </AsyncView>
      </Page>
    </>
  )
}
