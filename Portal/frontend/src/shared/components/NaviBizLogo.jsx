import { useId } from 'react';

/**
 * NaviBiz brand mark (location pin + sweeping growth arrow)
 * variant: 'gradient' (blue -> violet, for light surfaces) | 'white' (for dark/blue surfaces)
 */
export function NaviBizLogo({ size = 28, variant = 'gradient', className = '' }) {
  const uid = useId().replace(/:/g, '');
  const gradId = `navibiz-grad-${uid}`;
  const fill = variant === 'white' ? '#FFFFFF' : `url(#${gradId})`;

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      {variant !== 'white' && (
        <defs>
          <linearGradient id={gradId} x1="12" y1="88" x2="88" y2="12" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#8B5CF6" />
            <stop offset="50%" stopColor="#5B6CF9" />
            <stop offset="100%" stopColor="#3B82F6" />
          </linearGradient>
        </defs>
      )}
      <path
        d="M65.5 21.5 A29 29 0 1 0 21.5 60 C26 70 37 82 46 92 C55 81 64 70 69.5 55.5 L78.5 61.5 L86 26 L53 36 L62 42 C57.5 51.5 52 57.5 46 60 A16 16 0 1 1 56.8 32.1 Z"
        fill={fill}
      />
    </svg>
  );
}
