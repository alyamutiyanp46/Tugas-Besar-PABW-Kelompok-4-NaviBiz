import { Icon } from './Icon';
import { Button } from './Button';

export function LoadingState({ label = 'Memuat data...', rows = 3 }: { label?: string; rows?: number }) {
  return (
    <div className="skeleton-list" aria-busy="true" aria-label={label}>
      {Array.from({ length: rows }).map((_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton" style={{ width: 72, height: 72, flexShrink: 0 }} />
          <div className="stack grow" style={{ gap: 8 }}>
            <div className="skeleton" style={{ height: 16, width: '70%' }} />
            <div className="skeleton" style={{ height: 12, width: '45%' }} />
            <div className="skeleton" style={{ height: 12, width: '90%' }} />
          </div>
        </div>
      ))}
    </div>
  );
}

export function ErrorState({
  message = 'Gagal memuat data.',
  onRetry,
  retryLabel = 'Coba Lagi',
}: {
  message?: string;
  onRetry?: () => void;
  retryLabel?: string;
}) {
  return (
    <div className="state" role="alert">
      <span className="state__icon state__icon--error">
        <Icon name="cloud_off" size={30} />
      </span>
      <p className="state__title">Terjadi kendala</p>
      <p className="state__desc">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" icon="refresh" onClick={onRetry}>
          {retryLabel}
        </Button>
      )}
    </div>
  );
}

export function EmptyState({
  icon = 'inbox',
  title = 'Belum ada data',
  description,
  actionLabel,
  onAction,
}: {
  icon?: string;
  title?: string;
  description?: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="state">
      <span className="state__icon">
        <Icon name={icon} size={30} />
      </span>
      <p className="state__title">{title}</p>
      {description && <p className="state__desc">{description}</p>}
      {actionLabel && onAction && (
        <Button variant="primary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
