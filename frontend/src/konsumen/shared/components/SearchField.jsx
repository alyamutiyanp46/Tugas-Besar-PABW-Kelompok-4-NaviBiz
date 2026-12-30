import { Icon } from './Icon';
export function SearchField({ value, onChange, placeholder = 'Cari', onSubmit, actionIcon = 'tune', actionLabel = 'Filter', onAction, autoFocus = false, ariaLabel, }) {
    const handleSubmit = (event) => {
        event.preventDefault();
        onSubmit?.();
    };
    return (<form className="search-bar" role="search" onSubmit={handleSubmit}>
      <Icon name="search" size={22} className="search-bar__icon"/>
      <input className="search-bar__input" type="search" value={value} onChange={(event) => onChange?.(event.target.value)} placeholder={placeholder} aria-label={ariaLabel ?? placeholder} autoFocus={autoFocus} enterKeyHint="search"/>
      {onAction && (<button type="button" className="search-bar__action" aria-label={actionLabel} onClick={onAction}>
          <Icon name={actionIcon} size={20}/>
        </button>)}
    </form>);
}
