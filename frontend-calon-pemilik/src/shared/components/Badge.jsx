export function Badge({ children, variant = 'primary', className = '' }) {
  return <span className={`nb-badge nb-badge--${variant} ${className}`.trim()}>{children}</span>;
}
