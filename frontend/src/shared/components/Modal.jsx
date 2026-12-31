import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
  open,
  onClose,
  title,
  variant = 'dialog', // 'dialog' | 'sheet'
  hideClose = false,
  children,
}) {
  useEffect(() => {
    if (!open) return;
    const handleKey = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className={`nb-modal-overlay ${variant === 'sheet' ? 'nb-modal-overlay--sheet' : ''}`}
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={title || 'Dialog'}
    >
      <div className="nb-modal-panel" onClick={(e) => e.stopPropagation()}>
        {variant === 'sheet' && (
          <div aria-hidden="true" style={{ width: 42, height: 5, borderRadius: 999, background: '#e2e8f0', margin: '-8px auto 14px' }} />
        )}
        {(title || !hideClose) && (
          <div className="nb-modal-header">
            <h2 className="nb-modal-title">{title || ''}</h2>
            {!hideClose && onClose && (
              <button
                type="button"
                className="nb-icon-btn"
                onClick={onClose}
                aria-label="Tutup dialog"
              >
                <X size={18} />
              </button>
            )}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}