import { Sparkles } from 'lucide-react';
import { createPortal } from 'react-dom';
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

export function FloatingAIChat() {
  const [mounted, setMounted] = useState(false);
  const [rightPos, setRightPos] = useState(20);
  const navigate = useNavigate();

  useEffect(() => {
    setMounted(true);
    const updatePos = () => {
      const container = document.querySelector('.app-container');
      if (container) {
        const rect = container.getBoundingClientRect();
        setRightPos(window.innerWidth - rect.right + 16);
      }
    };
    updatePos();
    window.addEventListener('resize', updatePos);
    return () => window.removeEventListener('resize', updatePos);
  }, []);

  if (!mounted) return null;

  return createPortal(
    <button
      type="button"
      aria-label="AI Chat"
      onClick={() => navigate('/chat')}
      style={{
        position: 'fixed',
        bottom: '100px',
        right: `${rightPos}px`,
        width: '56px',
        height: '56px',
        borderRadius: '50%',
        background: '#2563EB',
        border: 'none',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        boxShadow: '0 4px 14px rgba(37,99,235,0.45)',
        cursor: 'pointer',
        zIndex: 9999,
      }}
    >
      <Sparkles size={25} strokeWidth={2.2} color="#ffffff" />
    </button>,
    document.body
  );
}