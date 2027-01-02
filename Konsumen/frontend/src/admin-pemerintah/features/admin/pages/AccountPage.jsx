import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Megaphone, LogOut, ChevronRight, HelpCircle, ShieldCheck } from 'lucide-react'
import { Header, Page, Card, Toggle, Button, Input, Textarea, BottomSheet, FileUpload, AsyncView } from '../../../shared/components'
import { useAuth } from '../../../shared/auth/AuthContext'
import { useAsync } from '../../../shared/hooks/useAsync'
import { adminService } from '../../../services/adminService'

const SETTINGS = [
  ['notifyVerification', 'Notifikasi Verifikasi Baru'],
  ['notifyReports', 'Notifikasi Laporan Pengguna'],
  ['notifyEmail', 'Notifikasi Email'],
  ['twoFactor', 'Verifikasi Dua Faktor'],
]

export default function AccountPage() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const state = useAsync(() => adminService.getSettings())
  const [overrides, setOverrides] = useState({})
  const [sheet, setSheet] = useState(false)
  const [form, setForm] = useState({ title: '', body: '', image: null })
  const [errors, setErrors] = useState({})
  const [settingError, setSettingError] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  const values = { ...state.data, ...overrides }

  const toggle = async (key, v) => {
    const next = { ...overrides, [key]: v }
    setSettingError('')
    setOverrides(next)
    try {
      await adminService.saveSettings({ ...state.data, ...next })
    } catch {
      setOverrides(overrides)
      setSettingError('Pengaturan gagal disimpan. Periksa koneksi lalu coba lagi.')
    }
  }

  const publish = async (event) => {
    event?.preventDefault()
    setBusy(true); setErrors({})
    try {
      await adminService.createAnnouncement(form)
      setSheet(false); setForm({ title: '', body: '', image: null }); setSent(true)
    } catch (e) { setErrors(e.fieldErrors ?? { form: e.message }) } finally { setBusy(false) }
  }

  return (
    <>
      <Header title="Akun & Pengaturan" />
      <Page>
        <h2 className="sr-only">Profil dan pengaturan akun</h2>
        <div className="mx-auto w-full max-w-4xl space-y-6">
          <Card className="flex items-center gap-4 p-5">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-pill bg-primary text-h2 text-primary-ink">{user.name[0]}</span>
            <div className="min-w-0 flex-1">
              <p className="text-h3">{user.name}</p>
              <p className="truncate text-caption text-ink-soft">{user.email}</p>
              <p className="text-caption font-medium capitalize text-primary">{user.role === 'pemerintah' ? 'Pemerintah' : 'Admin'}</p>
            </div>
            <span className="shrink-0 rounded-pill bg-success-light px-3 py-1 text-caption font-medium text-success">Akun aktif</span>
          </Card>

          <div className="grid gap-5 lg:grid-cols-2 lg:items-start">
            <section aria-label="Pengaturan akun" className="space-y-3">
              <div>
                <h2 className="text-h3">Notifikasi & keamanan</h2>
                <p className="mt-1 text-caption text-ink-mute">Atur pemberitahuan dan keamanan akun.</p>
              </div>
              <AsyncView state={state}>
                {state.data && (
                  <Card className="divide-y divide-line py-1">
                    {SETTINGS.map(([key, label]) => (
                      <div key={key} className="flex min-h-tap items-center justify-between gap-4 px-4 py-3">
                        <span className="text-body">{label}</span>
                        <Toggle label={label} checked={!!values[key]} onChange={(v) => toggle(key, v)} />
                      </div>
                    ))}
                  </Card>
                )}
              </AsyncView>
              {settingError && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{settingError}</p>}
            </section>

            <div className="space-y-5">
              <section aria-label="Aksi akun" className="space-y-3">
                <div>
                  <h2 className="text-h3">Aksi akun</h2>
                  <p className="mt-1 text-caption text-ink-mute">Tindakan yang dapat dilakukan Admin.</p>
                </div>
                <button type="button" onClick={() => { setSent(false); setSheet(true) }} className="flex min-h-tap w-full items-center gap-3 rounded-control border border-primary bg-primary-light px-4 text-left text-body font-medium text-primary transition-colors hover:bg-surface-alt">
                  <Megaphone size={18} className="shrink-0" />
                  <span className="flex-1 whitespace-nowrap">Buat Pengumuman</span>
                  <ChevronRight size={18} className="shrink-0" />
                </button>
                <p className="text-caption text-ink-mute">Kirim informasi kepada pengguna NaviBiz.</p>
                {sent && <p role="status" className="rounded-control bg-success-light px-3 py-2 text-body text-success">Pengumuman berhasil dibuat.</p>}
              </section>

              <section aria-label="Bantuan dan privasi" className="space-y-3">
                <div>
                  <h2 className="text-h3">Bantuan & privasi</h2>
                  <p className="mt-1 text-caption text-ink-mute">Informasi untuk penggunaan akun.</p>
                </div>
                <Card className="divide-y divide-line py-1">
                  {[[HelpCircle, 'Bantuan & FAQ'], [ShieldCheck, 'Kebijakan Privasi']].map(([Icon, label]) => (
                    <button key={label} type="button" className="flex min-h-tap w-full items-center gap-3 px-4 py-3 text-left text-body transition-colors hover:bg-surface-alt"><Icon size={18} className="shrink-0 text-ink-soft" /><span className="flex-1">{label}</span><ChevronRight size={16} className="shrink-0 text-ink-mute" /></button>
                  ))}
                </Card>
              </section>
            </div>
          </div>

          <div className="border-t border-line pt-4">
            <Button variant="danger" full={false} onClick={() => { logout(); navigate('/login') }}><LogOut size={18} />Keluar Akun</Button>
          </div>
        </div>
        <BottomSheet open={sheet} title="Buat Pengumuman" onClose={() => setSheet(false)}>
          <form onSubmit={publish} className="space-y-4">
            <p className="text-body text-ink-soft">Tulis informasi singkat yang ingin disampaikan kepada pengguna NaviBiz.</p>
            <FileUpload label="Gambar (opsional)" onSelect={(image) => setForm((f) => ({ ...f, image }))} />
            <Input label="Judul pengumuman" placeholder="Contoh: Jadwal pelatihan UMKM" value={form.title} error={errors.title} required onChange={(e) => setForm({ ...form, title: e.target.value })} />
            <Textarea label="Isi pengumuman" placeholder="Tulis informasi untuk pengguna..." value={form.body} error={errors.body} required onChange={(e) => setForm({ ...form, body: e.target.value })} />
            {errors.form && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{errors.form}</p>}
            <div className="grid grid-cols-2 gap-3 pt-1">
              <Button type="button" variant="outline" disabled={busy} onClick={() => setSheet(false)}>Batal</Button>
              <Button type="submit" loading={busy}>Kirim</Button>
            </div>
          </form>
        </BottomSheet>
      </Page>
    </>
  )
}
