import { createContext, useContext, useState } from 'react'
import { NavLink, useNavigate } from 'react-router-dom'
import { ChevronLeft, LogOut, Menu, X } from 'lucide-react'
import { useAuth } from '../auth/AuthContext'

const SidebarContext = createContext({ setOpen: () => {} })
const useSidebar = () => useContext(SidebarContext)

/** Container luar aplikasi. Shell role menentukan lebar dan navigasinya. */
export function MobileContainer({ children }) {
  return <div className="min-h-full">{children}</div>
}

export function AdminDesktopShell({ children, items, user, panelLabel = 'Panel Admin', groups = [] }) {
  const { logout } = useAuth()
  const [open, setOpen] = useState(false)

  return (
    <SidebarContext.Provider value={{ setOpen }}>
      <div className="flex h-[100dvh] overflow-hidden bg-surface-canvas">
        {open && <div className="fixed inset-0 z-40 bg-scrim lg:hidden" onClick={() => setOpen(false)} aria-hidden="true" />}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[280px] shrink-0 flex-col overflow-hidden border-r border-line bg-surface transition-transform duration-300 lg:translate-x-0 ${open ? 'translate-x-0' : '-translate-x-full'}`}
        >
          <div className="flex h-[90px] shrink-0 items-center justify-between gap-3 border-b border-line px-5">
            <div className="flex min-w-0 items-center gap-3">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control bg-primary text-lg font-bold text-primary-ink">N</span>
              <div className="min-w-0">
                <p className="text-xl font-bold leading-tight text-ink">NaviBiz</p>
                <p className="truncate text-caption text-ink-soft">{panelLabel}</p>
              </div>
            </div>
            <button type="button" aria-label="Tutup menu" onClick={() => setOpen(false)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line text-ink-soft transition-colors hover:border-primary hover:text-primary lg:hidden">
              <X size={20} />
            </button>
          </div>

          <nav aria-label={panelLabel} className="flex-1 space-y-6 overflow-y-auto p-5">
            {groups.map((group) => (
              <div key={group} className="space-y-3">
                <p className="px-2 text-sm font-medium text-ink-soft">{group}</p>
                <div className="flex flex-col gap-1">
                  {items.filter((item) => item.group === group).map(({ to, label, icon: Icon, end }) => (
                    <NavLink
                      key={to}
                      to={to}
                      end={end}
                      onClick={() => setOpen(false)}
                      className={({ isActive }) => `flex min-h-tap items-center gap-3 rounded-control p-4 text-body transition-colors ${isActive ? 'bg-surface-alt font-semibold text-ink' : 'font-medium text-ink-soft hover:bg-surface-alt hover:text-ink'}`}
                    >
                      <Icon size={22} className="shrink-0" />
                      {label}
                    </NavLink>
                  ))}
                </div>
              </div>
            ))}
          </nav>

          <div className="shrink-0 border-t border-line p-4">
            <div className="flex items-center justify-between gap-3 rounded-2xl border border-line bg-surface p-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary-light text-sm font-bold text-primary">{user?.name?.[0] ?? 'N'}</span>
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{user?.name ?? 'Pengguna'}</p>
                  <p className="truncate text-caption text-ink-soft">{panelLabel}</p>
                </div>
              </div>
              <button type="button" aria-label="Keluar" onClick={logout} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-control text-ink-soft transition-colors hover:bg-danger-light hover:text-danger">
                <LogOut size={18} />
              </button>
            </div>
          </div>
        </aside>

        <div className="flex min-w-0 flex-1 flex-col lg:ml-[280px]">{children}</div>
      </div>
    </SidebarContext.Provider>
  )
}

export function Header({ title, subtitle, back, right, date }) {
  const navigate = useNavigate()
  const { setOpen } = useSidebar()
  return (
    <header className="flex min-h-[90px] shrink-0 items-center gap-3 border-b border-line bg-surface px-5 py-3 md:px-8">
      {back ? (
        <button type="button" aria-label="Kembali" onClick={() => navigate(-1)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line text-ink transition-colors hover:border-primary hover:text-primary">
          <ChevronLeft size={22} />
        </button>
      ) : (
        <button type="button" aria-label="Buka menu" onClick={() => setOpen(true)} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-control border border-line text-ink transition-colors hover:border-primary hover:text-primary lg:hidden">
          <Menu size={22} />
        </button>
      )}
      <div className="min-w-0 flex-1">
        <h1 className="max-w-none text-h1">{title}</h1>
        {subtitle && <p className="text-caption text-ink-soft">{subtitle}</p>}
      </div>
      {date && <span className="hidden shrink-0 text-caption text-ink-mute lg:block">{date}</span>}
      {right}
    </header>
  )
}

export function Page({ children }) {
  return (
    <main className="flex-1 overflow-y-auto overscroll-contain">
      <div className="space-y-6 p-5 md:p-8">{children}</div>
    </main>
  )
}
