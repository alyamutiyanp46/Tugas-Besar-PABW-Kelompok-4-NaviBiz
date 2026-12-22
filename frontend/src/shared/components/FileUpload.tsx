import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { Icon } from './Icon';

export interface UploadedFile {
  url: string;
  name: string;
  size: number;
}

interface FileUploadProps {
  value?: UploadedFile | null;
  onChange: (file: UploadedFile | null) => void;
  onRawFile?: (file: File | null) => void;
  maxSizeMB?: number;
  accept?: string;
  title?: string;
}

/** Komponen upload gambar — siap dihubungkan ke Supabase Storage / endpoint /uploads. */
export function FileUpload({
  value,
  onChange,
  onRawFile,
  maxSizeMB = 5,
  accept = 'image/jpeg,image/png,image/webp',
  title = 'Klik untuk unggah atau seret foto ke sini',
}: FileUploadProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const processFile = (file: File | undefined) => {
    if (!file) return;
    setError(null);
    if (!file.type.startsWith('image/')) {
      setError('File harus berupa gambar (JPG, PNG, atau WEBP).');
      return;
    }
    if (file.size > maxSizeMB * 1024 * 1024) {
      setError(`Ukuran foto melebihi batas ${maxSizeMB}MB.`);
      return;
    }
    const url = URL.createObjectURL(file);
    onChange({ url, name: file.name, size: file.size });
    onRawFile?.(file);
  };

  const handleInput = (event: ChangeEvent<HTMLInputElement>) => {
    processFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    processFile(event.dataTransfer.files?.[0]);
  };

  const clear = () => {
    setError(null);
    onChange(null);
    onRawFile?.(null);
  };

  return (
    <div className="field">
      {value ? (
        <div className="upload-preview">
          <img src={value.url} alt={`Pratinjau ${value.name}`} />
          <button type="button" className="upload-preview__remove" aria-label="Hapus foto" onClick={clear}>
            <Icon name="close" size={20} />
          </button>
        </div>
      ) : (
        <div
          className={`upload-zone${dragging ? ' is-dragging' : ''}`}
          onDragOver={(event) => {
            event.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
        >
          <span className="upload-zone__icon">
            <Icon name="add_photo_alternate" size={24} />
          </span>
          <span className="upload-zone__text">{title}</span>
          <span className="upload-zone__hint">Maksimal {maxSizeMB}MB</span>
          <input
            ref={inputRef}
            className="upload-zone__input"
            type="file"
            accept={accept}
            aria-label="Unggah foto"
            onChange={handleInput}
          />
        </div>
      )}
      {error ? (
        <span className="field-error" role="alert">
          <Icon name="error" size={14} />
          {error}
        </span>
      ) : (
        !value && <span className="field-hint">Format JPG, PNG, atau WEBP. Maksimal {maxSizeMB}MB.</span>
      )}
    </div>
  );
}
