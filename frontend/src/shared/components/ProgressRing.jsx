export function ProgressRing({
  percentage = 0,
  size = 96,
  strokeWidth = 9,
  label,
  sublabel,
  color = 'var(--color-ai-500)',
  trackColor = 'var(--color-primary-100)',
}) {
  const clamped = Math.max(0, Math.min(100, percentage));
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="nb-progress-ring" style={{ width: size, height: size }}>
      <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
        <circle
          className="nb-progress-ring__track"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          style={{ stroke: trackColor }}
        />
        <circle
          className="nb-progress-ring__value"
          cx={size / 2}
          cy={size / 2}
          r={radius}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          style={{ stroke: color }}
        />
      </svg>
      <div className="nb-progress-ring__label">
        <span style={{ fontSize: size >= 90 ? '1.15rem' : '0.95rem', fontWeight: 800, color: 'var(--color-primary-700)' }}>
          {label ?? `${clamped}%`}
        </span>
        {sublabel && (
          <span style={{ fontSize: '0.625rem', fontWeight: 700, color: 'var(--color-text-tertiary)', marginTop: 2 }}>
            {sublabel}
          </span>
        )}
      </div>
    </div>
  );
}
