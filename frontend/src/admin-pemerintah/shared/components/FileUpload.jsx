import { useRef, useState } from 'react'
import { ImagePlus } from 'lucide-react'

/**
 * Komponen upload gambar. Hanya memvalidasi file di client dan memberi preview.
 * `onUpload(file)` nanti dihubungkan ke Supabase Storage lewat service layer.
 */
export default function FileUpload({ label = 'Upload Foto', accept = 'image/jpeg,image/png', maxMB = 2, onSelect }) {
  const ref = useRef(null)
  const [preview, setPreview] = useState(null)
  const [error, setError] = useState('')

  const handle = (e) => {
    const file = e.target.files?.[0]
    if (!file) return
    if (!accept.split(',').includes(file.type)) return setError('Format harus JPG atau PNG.')
    if (file.size > maxMB * 1024 * 1024) return setError(`Ukuran maksimal ${maxMB}MB.`)
    setError('')
    setPreview(URL.createObjectURL(file))
    onSelect?.(file)
  }

  return (
    <div>
      <button
        type="button"
        onClick={() => ref.current?.click()}
        className="flex min-h-[120px] w-full flex-col items-center justify-center gap-2 overflow-hidden rounded-card border-2 border-dashed border-field bg-surface text-ink-soft transition-colors hover:bg-surface-alt"
      >
        {preview ? <img src={preview} alt="Pratinjau" className="h-32 w-full object-cover" /> : (<><ImagePlus size={28} /><span className="text-body">{label}</span><span className="text-caption text-ink-mute">JPG, PNG maks. {maxMB}MB</span></>)}
      </button>
      <input ref={ref} type="file" accept={accept} hidden onChange={handle} />
      {error && <p className="mt-1 text-caption text-danger">{error}</p>}
    </div>
  )
}
