import { Icon } from './Icon';
export function Button({ variant = 'primary', size = 'md', block = false, icon, iconRight, loading = false, className = '', children, disabled, type = 'button', ...rest }) {
    const classes = [
        'btn',
        `btn--${variant}`,
        size === 'md' ? '' : `btn--${size}`,
        block ? 'btn--block' : '',
        className,
    ]
        .filter(Boolean)
        .join(' ');
    return (<button className={classes} type={type} disabled={disabled || loading} {...rest}>
      {loading ? (<span className="material-symbols-rounded icon" style={{ fontSize: 20, animation: 'spin 0.9s linear infinite' }} aria-hidden="true">
          progress_activity
        </span>) : (icon && <Icon name={icon} size={size === 'sm' ? 18 : 20}/>)}
      {children}
      {iconRight && !loading && <Icon name={iconRight} size={size === 'sm' ? 18 : 20}/>}
    </button>);
}
