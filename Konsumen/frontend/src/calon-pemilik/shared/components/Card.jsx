export function Card({ children, variant = 'default', compact = false, className = '', ...props }) {
  const classes = [
    'nb-card',
    variant !== 'default' ? `nb-card--${variant}` : '',
    compact ? 'nb-card--compact' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div className={classes} {...props}>
      {children}
    </div>
  );
}
