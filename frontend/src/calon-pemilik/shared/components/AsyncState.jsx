import { AlertCircle, Inbox, RefreshCw } from 'lucide-react';
import { Button } from './Button.jsx';

export function LoadingState({ message = 'Memuat data...', rows = 3 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }} role="status" aria-label={message}>
      <div className="nb-skeleton" style={{ height: 88, width: '100%' }} />
      {Array.from({ length: rows }).map((_, idx) => (
        <div key={idx} className="nb-skeleton" style={{ height: 56, width: '100%' }} />
      ))}
      <p style={{ margin: 0, textAlign: 'center', fontSize: 'var(--text-xs)', color: 'var(--color-text-tertiary)' }}>
        {message}
      </p>
    </div>
  );
}

export function ErrorState({
  title = 'Gagal memuat data',
  description = 'Periksa koneksi internetmu lalu coba lagi.',
  onRetry,
}) {
  return (
    <div className="nb-state-box" role="alert">
      <div className="nb-state-box__icon nb-state-box__icon--error">
        <AlertCircle size={26} />
      </div>
      <h3 className="nb-state-box__title">{title}</h3>
      <p className="nb-state-box__desc">{description}</p>
      {onRetry && (
        <Button variant="outline" size="sm" leftIcon={<RefreshCw size={14} />} onClick={onRetry}>
          Coba Lagi
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  icon,
  title = 'Belum ada data',
  description = 'Data yang kamu tambahkan akan muncul di sini.',
  actionLabel,
  onAction,
}) {
  return (
    <div className="nb-state-box">
      <div className="nb-state-box__icon">{icon || <Inbox size={26} />}</div>
      <h3 className="nb-state-box__title">{title}</h3>
      <p className="nb-state-box__desc">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" pill onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
