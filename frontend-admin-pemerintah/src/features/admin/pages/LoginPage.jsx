import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Building2 } from 'lucide-react'
import { Button, Input, Tabs } from '../../../shared/components'
import { useAuth } from '../../../shared/auth/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const [role, setRole] = useState('admin')
  const [form, setForm] = useState({ email: '', password: '' })
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    const errs = {}
    if (!/^\S+@\S+\.\S+$/.test(form.email)) errs.email = 'Format email tidak valid.'
    if (form.password.length < 8) errs.password = 'Password minimal 8 karakter.'
    setErrors(errs)
    if (Object.keys(errs).length) return
    setLoading(true)
    try {
      await login({ ...form, role })
      navigate(role === 'pemerintah' ? '/pemerintah' : '/admin', { replace: true })
    } catch (err) {
      setErrors({ form: err.message, ...(err.fieldErrors ?? {}) }) // error dari server
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="flex min-h-[100dvh] flex-1 items-center justify-center bg-surface-canvas px-5 py-8">
      <div className="w-full max-w-[400px] rounded-card bg-surface p-6 shadow-card sm:p-8">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-control bg-primary text-primary-ink"><Building2 size={28} /></span>
          <h1 className="max-w-none text-h1">Masuk ke Akun</h1>
          <p className="text-body text-ink-soft">Panel Admin dan Pemerintah NaviBiz</p>
        </div>
        <form onSubmit={submit} noValidate className="space-y-4">
          <Tabs items={[{ value: 'admin', label: 'Admin' }, { value: 'pemerintah', label: 'Pemerintah' }]} value={role} onChange={setRole} />
          <Input label="Alamat Email" type="email" autoComplete="username" placeholder="alamat@email.com" value={form.email} error={errors.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
          <Input label="Password" type="password" autoComplete="current-password" placeholder="Minimal 8 karakter" value={form.password} error={errors.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
          {errors.form && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{errors.form}</p>}
          <Button type="submit" loading={loading}>Masuk</Button>
        </form>
      </div>
    </main>
  )
}
