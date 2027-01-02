import { AlertCircle, Inbox, Loader2 } from 'lucide-react'
import { Button } from './ui'

export function LoadingState({ text = 'Memuat data...' }) {
  return (
    <div role="status" className="flex flex-col items-center gap-2 py-12 text-ink-soft">
      <Loader2 className="animate-spin motion-reduce:animate-none" size={28} />
      <p className="text-body">{text}</p>
    </div>
  )
}

export function ErrorState({ message = 'Terjadi kesalahan.', onRetry }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 py-12 text-center">
      <AlertCircle size={32} className="text-danger" />
      <p className="text-body text-ink-soft">{message}</p>
      {onRetry && <Button variant="outline" full={false} onClick={onRetry}>Coba Lagi</Button>}
    </div>
  )
}

export function EmptyState({ title = 'Belum ada data', text }) {
  return (
    <div className="flex flex-col items-center gap-2 py-12 text-center">
      <Inbox size={32} className="text-ink-mute" />
      <p className="text-h3">{title}</p>
      {text && <p className="text-body text-ink-soft">{text}</p>}
    </div>
  )
}

/** Membungkus state loading/error/empty untuk halaman yang memuat data. */
export function AsyncView({ state, isEmpty, emptyProps, children }) {
  if (state.loading) return <LoadingState />
  if (state.error) return <ErrorState message={state.error.message} onRetry={state.reload} />
  if (isEmpty) return <EmptyState {...emptyProps} />
  return children
}
