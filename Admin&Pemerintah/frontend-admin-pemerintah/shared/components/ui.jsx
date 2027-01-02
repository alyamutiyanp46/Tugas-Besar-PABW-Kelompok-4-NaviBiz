import { useEffect, useId, useRef } from 'react'
import { Search, X } from 'lucide-react'

const cx = (...c) => c.filter(Boolean).join(' ')

export function Button({ variant = 'primary', full = true, loading, className, children, ...rest }) {
  const styles = {
    primary: 'bg-primary text-primary-ink shadow-card hover:bg-primary-dark',
    secondary: 'bg-primary-light text-primary hover:bg-primary hover:text-primary-ink',
    outline: 'border border-line bg-surface text-ink hover:border-primary hover:text-primary',
    danger: 'bg-danger text-primary-ink hover:bg-danger-ink',
    ghost: 'text-primary hover:bg-primary-light',
  }
  return (
    <button
      type="button"
      className={cx(
        'inline-flex min-h-tap items-center justify-center gap-2 whitespace-nowrap rounded-pill px-5 text-body font-bold transition-colors',
        'disabled:cursor-not-allowed disabled:opacity-55',
        full && 'w-full',
        styles[variant],
        className,
      )}
      disabled={rest.disabled || loading}
      {...rest}
    >
      {loading ? 'Memproses...' : children}
    </button>
  )
}

export function Card({ className, children, ...rest }) {
  return (
    <div className={cx('rounded-card border border-line bg-surface p-5 shadow-card', className)} {...rest}>
      {children}
    </div>
  )
}

export function Input({ label, error, hint, className, ...rest }) {
  const id = useId()
  const messageId = `${id}-message`
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-caption font-medium text-ink-soft">
          {label}
        </label>
      )}
      <input
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error || hint ? messageId : undefined}
        className={cx(
          'min-h-tap w-full rounded-control border bg-surface px-3 text-body text-ink placeholder:text-ink-mute transition-colors',
          'disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-ink-mute',
          error ? 'border-danger' : 'border-field',
        )}
        {...rest}
      />
      {error ? <p id={messageId} className="mt-1 text-caption text-danger">{error}</p> : hint && <p id={messageId} className="mt-1 text-caption text-ink-mute">{hint}</p>}
    </div>
  )
}

export function Textarea({ label, error, className, ...rest }) {
  const id = useId()
  const errorId = `${id}-error`
  return (
    <div className={className}>
      {label && (
        <label htmlFor={id} className="mb-1.5 block text-caption font-medium text-ink-soft">
          {label}
        </label>
      )}
      <textarea
        id={id}
        aria-invalid={error ? 'true' : undefined}
        aria-describedby={error ? errorId : undefined}
        className={cx(
          'w-full rounded-control border bg-surface p-3 text-body text-ink placeholder:text-ink-mute transition-colors',
          'disabled:cursor-not-allowed disabled:bg-surface-alt disabled:text-ink-mute',
          error ? 'border-danger' : 'border-field',
        )}
        rows={3}
        {...rest}
      />
      {error && <p id={errorId} className="mt-1 text-caption text-danger">{error}</p>}
    </div>
  )
}

const BADGE = {
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-primary-light text-primary',
  neutral: 'bg-surface-alt text-ink-soft',
}
export function Badge({ tone = 'neutral', children }) {
  return <span className={cx('inline-flex items-center justify-center whitespace-nowrap rounded-pill px-3 py-1 text-caption font-bold', BADGE[tone])}>{children}</span>
}

export function Chip({ active, children, ...rest }) {
  return (
    <button
      type="button"
      className={cx(
        'min-h-tap shrink-0 whitespace-nowrap rounded-pill border px-4 text-body font-medium transition-colors',
        active ? 'border-primary bg-primary text-primary-ink' : 'border-line bg-surface text-ink-soft hover:border-primary hover:text-ink',
      )}
      {...rest}
    >
      {children}
    </button>
  )
}

export function Tabs({ items, value, onChange }) {
  return (
    <div role="tablist" className="flex gap-1 rounded-control bg-surface-alt p-1">
      {items.map((it) => (
        <button
          key={it.value}
          type="button"
          role="tab"
          aria-selected={value === it.value}
          onClick={() => onChange(it.value)}
          className={cx(
            'min-h-tap flex-1 whitespace-nowrap rounded-[10px] px-2 text-body font-semibold transition-colors',
            value === it.value ? 'bg-surface text-ink shadow-card' : 'text-ink-soft hover:text-ink',
          )}
        >
          {it.label}
        </button>
      ))}
    </div>
  )
}

export function Toggle({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cx('relative inline-flex h-7 w-12 min-h-0 shrink-0 items-center rounded-pill p-0.5 transition-colors', checked ? 'bg-primary' : 'bg-field')}
    >
      <span className={cx('block h-6 w-6 rounded-pill bg-surface shadow-card transition-transform', checked ? 'translate-x-5' : 'translate-x-0')} />
    </button>
  )
}

export function SearchBar({ value, onChange, placeholder = 'Cari...' }) {
  return (
    <div className="relative">
      <Search size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-ink-mute" />
      <input
        aria-label={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="min-h-tap w-full rounded-control border border-field bg-surface pl-10 pr-10 text-body text-ink placeholder:text-ink-mute transition-colors"
      />
      {value && (
        <button type="button" aria-label="Hapus pencarian" onClick={() => onChange('')} className="absolute right-0 top-1/2 flex h-tap w-tap -translate-y-1/2 items-center justify-center rounded-control text-ink-mute hover:text-ink">
          <X size={16} />
        </button>
      )}
    </div>
  )
}

export function Modal({ open, title, children, onClose }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        const rect = event.currentTarget.querySelector('section').getBoundingClientRect()
        if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) onClose()
      }}
      className="app-dialog fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-transparent p-4"
    >
      <section className="w-full max-w-[420px] rounded-card bg-surface p-5 shadow-card">
        <h2 id={titleId} className="mb-3 max-w-none text-h2">{title}</h2>
        {children}
      </section>
    </dialog>
  )
}

export function BottomSheet({ open, title, children, onClose }) {
  const dialogRef = useRef(null)
  const titleId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    else if (!open && dialog.open) dialog.close()
  }, [open])

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(event) => {
        const rect = event.currentTarget.querySelector('section').getBoundingClientRect()
        if (event.target === event.currentTarget && (event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom)) onClose()
      }}
      className="app-dialog fixed inset-0 m-0 h-full max-h-none w-full max-w-none items-end justify-center border-0 bg-transparent p-0"
    >
      <section className="max-h-[calc(100dvh-1rem)] w-full max-w-[430px] overflow-y-auto overscroll-contain rounded-t-[24px] bg-surface p-5 pb-[calc(1.25rem+env(safe-area-inset-bottom))]">
        <div className="mb-4 flex items-center justify-between">
          <h2 id={titleId} className="max-w-none text-h2">{title}</h2>
          <button type="button" aria-label="Tutup" onClick={onClose} className="flex h-tap w-tap items-center justify-center rounded-control text-ink-soft hover:bg-surface-alt">
            <X size={20} />
          </button>
        </div>
        {children}
      </section>
    </dialog>
  )
}

export function Pagination({ page, pageCount, onChange }) {
  if (pageCount <= 1) return null
  return (
    <div className="flex items-center justify-between gap-2 pt-2">
      <Button variant="outline" full={false} disabled={page <= 1} onClick={() => onChange(page - 1)}>Sebelumnya</Button>
      <span className="whitespace-nowrap text-caption text-ink-soft">Hal {page} dari {pageCount}</span>
      <Button variant="outline" full={false} disabled={page >= pageCount} onClick={() => onChange(page + 1)}>Berikutnya</Button>
    </div>
  )
}
