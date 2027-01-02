import { useRef, useState } from 'react';
import { Upload, FileText, X, Loader2 } from 'lucide-react';

/**
 * Komponen Upload Gambar/Dokumen reusable.
 * Siap disambungkan ke Supabase Storage melalui prop `onUpload(files)`.
 */
export function FileUpload({
  label = 'Unggah File',
  hint = 'JPG, PNG, atau PDF • Maks 5MB',
  accept = 'image/*,.pdf',
  multiple = false,
  maxFiles = 4,
  maxSizeMb = 5,
  compact = false,
  existingFileName,
  files = [],
  onFilesChange,
  onUpload,
  uploading = false,
}) {
  const inputRef = useRef(null);
  const [error, setError] = useState('');

  const handleSelect = async (event) => {
    const selected = Array.from(event.target.files || []);
    event.target.value = '';
    if (!selected.length) return;

    setError('');
    const maxBytes = maxSizeMb * 1024 * 1024;
    const valid = selected.filter((f) => {
      if (f.size > maxBytes) {
        setError(`Ukuran "${f.name}" melebihi batas ${maxSizeMb}MB.`);
        return false;
      }
      return true;
    });

    if (!valid.length) return;

    if (multiple && files.length + valid.length > maxFiles) {
      setError(`Maksimal ${maxFiles} file yang dapat diunggah.`);
      return;
    }

    if (onUpload) {
      try {
        await onUpload(multiple ? valid : valid[0]);
      } catch (err) {
        setError(err?.message || 'Gagal mengunggah file.');
      }
      return;
    }

    if (onFilesChange) {
      onFilesChange(multiple ? [...files, ...valid].slice(0, maxFiles) : [valid[0]]);
    }
  };

  const handleRemove = (index) => {
    if (!onFilesChange) return;
    onFilesChange(files.filter((_, i) => i !== index));
  };

  return (
    <div className="nb-upload">
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        multiple={multiple}
        style={{ display: 'none' }}
        onChange={handleSelect}
        disabled={uploading}
      />

      {existingFileName && !multiple && (
        <div className="nb-upload__item">
          <FileText size={16} />
          <span className="nb-upload__item-name">{existingFileName}</span>
          <button
            type="button"
            className="nb-btn nb-btn--ghost nb-btn--sm"
            onClick={() => inputRef.current?.click()}
            disabled={uploading}
            style={{ minHeight: 28, padding: '0 8px' }}
          >
            Ubah
          </button>
        </div>
      )}

      {(!existingFileName || multiple) && (
        <button
          type="button"
          className={`nb-upload__dropzone ${compact ? 'nb-upload__dropzone--compact' : ''}`}
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
        >
          {uploading ? <Loader2 size={18} className="nb-btn__spinner" /> : <Upload size={18} />}
          <span style={{ fontSize: 'var(--text-sm)', fontWeight: 600 }}>
            {uploading ? 'Mengunggah...' : label}
          </span>
          {!compact && <span className="nb-upload__hint">{hint}</span>}
        </button>
      )}

      {multiple && files.length > 0 && (
        <div className="nb-upload__preview-grid">
          {files.map((file, idx) => (
            <div key={`${file.name}-${idx}`} className="nb-upload__thumb">
              {file.type?.startsWith('image/') ? (
                <img src={URL.createObjectURL(file)} alt={file.name} />
              ) : (
                <div style={{ display: 'grid', placeItems: 'center', height: '100%', background: 'var(--color-bg-subtle)' }}>
                  <FileText size={18} color="var(--color-primary-600)" />
                </div>
              )}
              <button
                type="button"
                className="nb-upload__thumb-remove"
                onClick={() => handleRemove(idx)}
                aria-label={`Hapus ${file.name}`}
              >
                <X size={12} />
              </button>
            </div>
          ))}
        </div>
      )}

      {error && (
        <p className="nb-field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
