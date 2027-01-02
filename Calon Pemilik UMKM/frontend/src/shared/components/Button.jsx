export function Button({
  children,
  variant = 'primary',
  size = 'md',
  fullWidth = false,
  pill = false,
  loading = false,
  disabled = false,
  type = 'button',
  leftIcon,
  rightIcon,
  className = '',
  ...props
}) {
  const classes = [
    'nb-btn',
    `nb-btn--${variant}`,
    size !== 'md' ? `nb-btn--${size}` : '',
    fullWidth ? 'nb-btn--full' : '',
    pill ? 'nb-btn--pill' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading ? <span className="nb-btn__spinner" aria-hidden="true" /> : leftIcon}
      <span>{children}</span>
      {!loading && rightIcon}
    </button>
  );
}
