import { useEffect } from 'react';
import { CheckCircle2, AlertCircle, Info } from 'lucide-react';

export function Toast({ message, tone = 'default', onClose, duration = 2600 }) {
  useEffect(() => {
    if (!message) return;
    const t = setTimeout(() => onClose?.(), duration);
    return () => clearTimeout(t);
  }, [message, duration, onClose]);

  if (!message) return null;

  const Icon = tone === 'success' ? CheckCircle2 : tone === 'error' ? AlertCircle : Info;

  return (
    <div className={`nb-toast ${tone !== 'default' ? `nb-toast--${tone}` : ''}`} role="status" aria-live="polite">
      <Icon size={16} />
      <span>{message}</span>
    </div>
  );
}
