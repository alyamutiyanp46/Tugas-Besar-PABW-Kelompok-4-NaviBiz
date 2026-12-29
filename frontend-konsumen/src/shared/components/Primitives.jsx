import { Icon } from './Icon';
export function Card({ children, variant = 'default', padded = 'md', className = '' }) {
    return (<div className={[
            'card',
            variant === 'bordered' ? 'card--bordered' : '',
            variant === 'flat' ? 'card--flat' : '',
            variant === 'primary-border' ? 'card--primary-border' : '',
            padded === 'lg' ? 'card--padded-lg' : '',
            className,
        ]
            .filter(Boolean)
            .join(' ')}>
      {children}
    </div>);
}
export function SectionHeader({ title, large = false, actionLabel, onAction, meta }) {
    return (<div className="section-header">
      <h2 className={`section-header__title${large ? ' section-header__title--lg' : ''}`}>{title}</h2>
      {meta}
      {actionLabel && (<button type="button" className="section-header__link" onClick={onAction}>
          {actionLabel}
        </button>)}
    </div>);
}
export function Badge({ children, tone = 'gray', rounded = false, className = '', }) {
    return (<span className={`badge badge--${tone}${rounded ? ' badge--rounded' : ''} ${className}`.trim()}>{children}</span>);
}
export function Chip({ children, selected = false, variant = 'default', icon, iconRight, onClick, className = '', ariaPressed, }) {
    const classes = [
        'chip',
        variant === 'tinted' ? 'chip--tinted' : variant === 'outline' ? 'chip--outline' : variant === 'teal' ? 'chip--teal' : '',
        selected ? 'chip--selected' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    const content = (<>
      {icon && <Icon name={icon} size={16}/>}
      {children}
      {iconRight && <Icon name={iconRight} size={16}/>}
    </>);
    if (!onClick)
        return <span className={classes}>{content}</span>;
    return (<button type="button" className={classes} onClick={onClick} aria-pressed={ariaPressed ?? selected}>
      {content}
    </button>);
}
/* ---------- Rating ---------- */
export function Rating({ value, count, muted = false, size = 14, }) {
    return (<span className={`rating${muted ? ' rating--muted' : ''}`}>
      <Icon name="star" size={size} filled/>
      <span>{value.toFixed(1)}</span>
      {typeof count === 'number' && <span className="text-muted text-xs">({count}+)</span>}
    </span>);
}
/* ---------- Avatar ---------- */
export function Avatar({ name, src, size = 'md', color, ring = false, className = '', }) {
    const initials = name
        .split(' ')
        .filter(Boolean)
        .slice(0, 2)
        .map((part) => part[0]?.toUpperCase())
        .join('');
    return (<span className={`avatar avatar--${size}${ring ? ' avatar--ring' : ''} ${className}`.trim()} style={color ? { background: color, color: '#0f172a' } : undefined} aria-hidden="true">
      {src ? <img src={src} alt=""/> : initials}
    </span>);
}
/* ---------- Image placeholder (menggantikan aset foto Figma) ---------- */
export function ImagePlaceholder({ icon, accent, size = 96, radius = 12, className = '', label, }) {
    return (<div className={`img-placeholder ${className}`.trim()} role={label ? 'img' : undefined} aria-label={label} style={{
            width: size,
            height: size,
            borderRadius: radius,
            background: accent ?? 'var(--color-border-subtle)',
        }}>
      <Icon name={icon} size={typeof size === 'number' ? Math.min(40, size * 0.42) : 32}/>
    </div>);
}
export function Tabs({ items, active, onChange, ariaLabel, }) {
    return (<div className="tabs" role="tablist" aria-label={ariaLabel}>
      {items.map((item) => (<button key={item.id} type="button" role="tab" aria-selected={active === item.id} className={`tab${active === item.id ? ' is-active' : ''}`} onClick={() => onChange(item.id)}>
          {item.label}
        </button>))}
    </div>);
}
/* ---------- List row (menu) ---------- */
export function MenuRow({ icon, label, tone = 'primary', onClick, trailing, danger = false, }) {
    return (<button type="button" className="menu-row" onClick={onClick} disabled={!onClick}>
      <span className={`menu-row__icon menu-row__icon--${danger ? 'danger' : tone}`}>
        <Icon name={icon} size={20}/>
      </span>
      <span className={`menu-row__label${danger ? ' text-error' : ''}`}>{label}</span>
      {trailing ?? <Icon name="chevron_right" size={22} className="text-muted"/>}
    </button>);
}
