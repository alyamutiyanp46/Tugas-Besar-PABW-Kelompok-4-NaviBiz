export function StatCard({ icon: Icon, label, value, tone = 'info', helper }) {
  const tones = {
    info: 'bg-primary-light text-primary',
    success: 'bg-success-light text-success',
    warning: 'bg-warning-light text-warning',
    danger: 'bg-danger-light text-danger',
  }
  return (
    <div className="flex min-w-0 flex-col gap-3 rounded-card border border-line bg-surface p-6 shadow-card">
      <div className="flex items-center gap-3">
        {Icon && (
          <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-control ${tones[tone]}`}>
            <Icon size={22} />
          </span>
        )}
        <p className="min-w-0 text-sm font-medium leading-snug text-ink-soft">{label}</p>
      </div>
      <p className="text-[32px] font-bold leading-10 tabular-nums text-ink">{value}</p>
      {helper && <p className="truncate text-caption text-ink-mute">{helper}</p>}
    </div>
  )
}

/** Bar chart sederhana (data: [{ label, value }]). */
export function BarChart({ data, height = 120 }) {
  const max = Math.max(...data.map((d) => d.value), 1)
  return (
    <div role="img" aria-label={`Grafik batang: ${data.map((d) => `${d.label} ${d.value}`).join(', ')}`} className="flex w-full items-end justify-between gap-2 pt-5" style={{ height }}>
      {data.map((d) => (
        <div key={d.label} className="flex h-full min-w-0 flex-1 flex-col items-center justify-end gap-1">
          <div className="relative flex w-full flex-1 items-end">
            <div className="relative w-full rounded-t-lg bg-primary" style={{ height: `${(d.value / max) * 100}%`, minHeight: 4 }} title={`${d.label}: ${d.value}`}>
              <span className="absolute -top-5 left-1/2 -translate-x-1/2 text-caption font-semibold tabular-nums text-ink-soft">{d.value}</span>
            </div>
          </div>
          <span className="text-caption text-ink-mute">{d.label}</span>
        </div>
      ))}
    </div>
  )
}

/** Progress horizontal untuk sebaran per kategori. */
export function ProgressRow({ label, value, total }) {
  const pct = total ? Math.round((value / total) * 100) : 0
  return (
    <div>
      <div className="mb-1.5 flex justify-between gap-3 text-body">
        <span className="font-medium text-ink">{label}</span>
        <span className="whitespace-nowrap tabular-nums text-ink-soft">{value} ({pct}%)</span>
      </div>
      <div className="h-2 rounded-pill bg-surface-alt">
        <div className="h-2 rounded-pill bg-primary" style={{ width: `${pct}%` }} />
      </div>
    </div>
  )
}
