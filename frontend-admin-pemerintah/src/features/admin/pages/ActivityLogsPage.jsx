import { useEffect, useState } from 'react'
import { Activity } from 'lucide-react'
import { Card, Header, Page, AsyncView } from '../../../shared/components'
import { adminService } from '../../../services/adminService'

export default function ActivityLogsPage() {
  const [state, setState] = useState({ loading: true, data: null, error: null })

  useEffect(() => {
    adminService.listActivityLogs()
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [])

  return (
    <>
      <Header title="Log Aktivitas" subtitle="Riwayat aktivitas Admin" />
      <Page>
        <h2 className="sr-only">Riwayat aktivitas Admin</h2>
        <AsyncView state={state}>
          <Card className="p-0">
            <ol className="divide-y divide-line">
              {state.data?.map((item) => (
                <li key={item.id} className="flex items-start gap-3 px-4 py-3">
                  <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-pill bg-primary-light text-primary"><Activity size={16} /></span>
                  <div className="min-w-0">
                    <p className="text-body text-ink">{item.action}</p>
                    <p className="mt-0.5 text-caption text-ink-mute">{item.time}</p>
                  </div>
                </li>
              ))}
            </ol>
          </Card>
        </AsyncView>
      </Page>
    </>
  )
}
