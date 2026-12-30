# NaviBiz Admin — design system (locked)

Sumber token: `src/tokens.css`. Base: `src/base.css`. Tailwind memetakan utility ke CSS variables (`tailwind.config.js`).
Stamp Hallmark ada di baris pertama `src/index.css` (jangan dihapus — dipakai `sloplint`).

## Warna (oklch)
- Canvas `--color-paper` 95.8% 0.011 255 · kartu `--color-paper-2` 99.2% 0.006 255 · well `--color-paper-3` 94% 0.014 255
- Ink `--color-ink` 24% 0.022 260 · ink-2 42% 0.02 260 · muted 47% 0.02 260 (kontras ≥ 4.5:1 di kertas)
- Rule `--color-rule` 88% 0.012 255 · field edge `--color-field-line` 56% 0.022 255 (≥ 3:1)
- Accent `--color-accent` 52.7% 0.207 262 (≈ #1D5FE0) · accent-strong · accent-ink · accent-soft · focus
- Status: success / warning / danger, masing-masing punya `-soft` (bg badge) dan teks `--color-*-ink`
- Scrim `--color-scrim` untuk backdrop dialog

## Tipografi
Inter (`--font-display` = `--font-body`). Tiga bobot saja: 400, 500, 700.
Skala app: `--text-h1` 1.728rem · `--text-h2` 1.44rem · `--text-h3` 1rem · `--text-body` 0.875rem · `--text-caption` 0.75rem.
Label/kapsi selalu sentence case, tanpa `uppercase`/`tracking-*`.

## Bentuk & gerak
Radius: kartu 16px (`rounded-card`), kontrol 12px (`rounded-control`), pill (`rounded-pill`).
Elevasi: `shadow-card` saja (kartu tanpa border); border 1px hanya hairline pemisah (`border-line`).
Spacing: skala `--space-*`; hit target minimal `h-tap` (44px).
Gerak: hanya `transition-colors` / `transition-transform` dengan `--dur-micro`/`--dur-short`; `animate-spin` wajib `motion-reduce:animate-none`.

## Pola layar (app screen)
- Shell: sidebar 240px (≥ lg) dengan grup menu, bottom nav grid 4 kolom (< lg). Header dan konten memakai `max-w-container` yang sama.
- Statistik: strip 4 sel berhairline (`grid gap-px bg-line rounded-card`), angka `tabular-nums`, tanpa ikon.
- Tabel sebelum kartu; di mobile tabel diganti daftar baris.
- Form: `Input`/`Textarea` dengan border `border-field`, error `border-danger`; modal `<dialog>` native (`.app-dialog`).
- Setiap region data: loading (spinner `motion-reduce`), error + "Coba Lagi", empty, full (`AsyncView`).
- Hapus data: selalu lewat modal konfirmasi (`Modal`), bukan langsung.
