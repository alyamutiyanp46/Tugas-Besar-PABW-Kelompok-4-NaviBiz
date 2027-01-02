import { Bot } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function FloatingAIChat({ badge = 1 }) {
  const navigate = useNavigate();

  return (
    <button
      type="button"
      className="nb-fab"
      onClick={() => navigate('/chat')}
      aria-label="Buka NaviBot AI"
    >
      <Bot size={25} strokeWidth={2} />
      {badge > 0 && (
        <span className="nb-fab__badge" aria-hidden="true">
          {badge}
        </span>
      )}
    </button>
  );
}
