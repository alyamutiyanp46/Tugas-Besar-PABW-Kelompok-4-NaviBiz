/** Ikon tunggal untuk seluruh aplikasi: Material Symbols Rounded (sama dengan Figma). */
export function Icon({ name, size = 24, filled = false, weight = 400, className = '' }) {
    return (<span className={`material-symbols-rounded icon ${className}`.trim()} aria-hidden="true" style={{
            fontSize: size,
            fontVariationSettings: `'FILL' ${filled ? 1 : 0}, 'wght' ${weight}, 'GRAD' 0, 'opsz' 24`,
        }}>
      {name}
    </span>);
}
