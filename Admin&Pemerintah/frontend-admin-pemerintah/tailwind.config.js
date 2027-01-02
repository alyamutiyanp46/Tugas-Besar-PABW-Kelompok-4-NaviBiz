/** Design tokens NaviBiz (acuan: Figma Alya) — semua warna dan font lewat CSS variables di tokens.css */
export default {
  content: ['./index.html', './*.jsx', './features/**/*.{js,jsx}', './services/**/*.js', './shared/**/*.{js,jsx}'],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: 'var(--color-accent)', dark: 'var(--color-accent-strong)', light: 'var(--color-accent-soft)', ink: 'var(--color-accent-ink)' },
        success: { DEFAULT: 'var(--color-success)', light: 'var(--color-success-soft)', ink: 'var(--color-success-ink)' },
        warning: { DEFAULT: 'var(--color-warning)', light: 'var(--color-warning-soft)', ink: 'var(--color-warning-ink)' },
        danger: { DEFAULT: 'var(--color-danger)', light: 'var(--color-danger-soft)', ink: 'var(--color-danger-ink)' },
        ink: { DEFAULT: 'var(--color-ink)', soft: 'var(--color-ink-2)', mute: 'var(--color-muted)' },
        line: 'var(--color-rule)',
        field: 'var(--color-field-line)',
        surface: { DEFAULT: 'var(--color-paper-2)', alt: 'var(--color-paper-3)', canvas: 'var(--color-paper)' },
        scrim: 'var(--color-scrim)',
      },
      fontFamily: { sans: ['var(--font-body)'], display: ['var(--font-display)'] },
      fontSize: {
        h1: ['var(--text-h1)', { lineHeight: '1.2', fontWeight: '700' }],
        h2: ['var(--text-h2)', { lineHeight: '1.25', fontWeight: '700' }],
        h3: ['var(--text-h3)', { lineHeight: '1.35', fontWeight: '700' }],
        body: ['var(--text-body)', { lineHeight: '1.5' }],
        caption: ['var(--text-caption)', { lineHeight: '1.45' }],
      },
      borderRadius: { card: 'var(--radius-card)', control: 'var(--radius-control)', pill: 'var(--radius-pill)' },
      boxShadow: { card: 'var(--shadow-card)', nav: 'var(--shadow-nav)' },
      spacing: { tap: '44px' },
      maxWidth: { container: '1200px' },
    },
  },
  plugins: [],
}
