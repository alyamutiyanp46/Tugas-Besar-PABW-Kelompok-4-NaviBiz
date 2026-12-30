import { useNavigate } from 'react-router-dom'
import { LogOut } from 'lucide-react'
import { Badge, Button, Card, Header, Page } from '../../../shared/components'
import { useAuth } from '../../../shared/auth/AuthContext'

export default function GovernmentAccountPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()

  const leave = () => {
    logout()
    navigate('/login')
  }

  return (
    <>
      <Header title="Akun Pemerintah" subtitle="Profil instansi dan sesi akun" />
      <Page>
        <h2 className="sr-only">Profil dan informasi akun pemerintah</h2>
        <div className="mx-auto w-full max-w-3xl space-y-6">
          <Card className="flex items-center gap-4 p-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-pill bg-primary text-h2 text-primary-ink">{user?.name?.[0] ?? 'P'}</span>
            <div className="min-w-0 flex-1">
              <p className="text-h3">{user?.name ?? 'Pemerintah'}</p>
              <p className="truncate text-caption text-ink-soft">{user?.email}</p>
              <p className="text-caption font-medium text-primary">Pemerintah Daerah</p>
            </div>
            <span className="shrink-0 rounded-pill bg-success-light px-3 py-1 text-caption font-medium text-success">Akun aktif</span>
          </Card>

          <section aria-label="Informasi instansi" className="space-y-3">
            <div>
              <h2 className="text-h3">Informasi instansi</h2>
              <p className="mt-1 text-caption text-ink-mute">Informasi akun yang sedang digunakan.</p>
            </div>
            <Card className="divide-y divide-line py-1">
              <div className="flex min-h-tap items-center justify-between gap-4 px-4 py-3">
                <span className="text-body text-ink-soft">Status akun</span>
                <Badge tone="success">Terverifikasi</Badge>
              </div>
              <div className="flex min-h-tap items-center justify-between gap-4 px-4 py-3">
                <span className="text-body text-ink-soft">Peran</span>
                <span className="text-body font-medium">Pemerintah</span>
              </div>
              <div className="flex min-h-tap items-center justify-between gap-4 px-4 py-3">
                <span className="text-body text-ink-soft">Email</span>
                <span className="truncate text-body text-ink-soft">{user?.email}</span>
              </div>
            </Card>
          </section>

          <div className="border-t border-line pt-4">
            <Button variant="danger" full={false} onClick={leave}><LogOut size={18} />Keluar Akun</Button>
          </div>
        </div>
      </Page>
    </>
  )
}
