import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, Paperclip, Send, Bot, Sparkles } from 'lucide-react';
import {
  AppContainer,
  BottomNav,
  Card,
  Badge,
  LoadingState,
  ErrorState,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const QUICK_REPLIES = ['Evaluasi B-Plan saya', 'Tips Pemasaran', 'Hitung Modal', 'Cara daftar NIB'];

export function ChatBotPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const autoPromptSentRef = useRef(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState('');
  const bottomRef = useRef(null);

  const loadHistory = async () => {
    setLoadingHistory(true);
    setError('');
    try {
      const res = await calonPemilikService.getChatHistory();
      setMessages(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat riwayat chat AI.');
    } finally {
      setLoadingHistory(false);
    }
  };

  useEffect(() => {
    loadHistory();
  }, []);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, sending]);

  useEffect(() => {
    const initialPrompt = location.state?.initialPrompt;
    if (!loadingHistory && initialPrompt && !autoPromptSentRef.current) {
      autoPromptSentRef.current = true;
      sendMessage(initialPrompt);
    }
  }, [loadingHistory, location.state]);

  const sendMessage = async (preset) => {
    const text = (preset ?? input).trim();
    if (!text || sending) return;
    setInput('');
    setSending(true);

    const optimistic = {
      id: `tmp-${Date.now()}`,
      role: 'user',
      text,
      timestamp: 'Baru saja',
      card: null,
    };
    setMessages((prev) => [...prev, optimistic]);

    try {
      const updated = await calonPemilikService.sendChatMessage(text);
      setMessages(updated);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'bot',
          text: err?.message || 'Koneksi ke layanan AI gagal. Silakan coba lagi.',
          timestamp: '',
          card: null,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  return (
    <AppContainer>
      {/* HEADER NAVIBOT AI (gaya persis Figma Alya: gradient biru→violet + avatar Bot + Online status) */}
      <header className="chat-header-ai">
        <div className="row-center" style={{ gap: 10 }}>
          <button
            type="button"
            className="nb-icon-btn nb-icon-btn--on-dark"
            onClick={() => navigate('/dashboard')}
            aria-label="Kembali"
            style={{ width: 36, height: 36 }}
          >
            <ChevronLeft size={20} strokeWidth={2.2} />
          </button>
          <span className="chat-header-ai__avatar" aria-hidden="true">
            <Bot size={20} strokeWidth={2} />
          </span>
          <div>
            <h1 className="m-0" style={{ fontSize: 'var(--text-md)', fontWeight: 700, lineHeight: 1.2 }}>
              NaviBot AI
            </h1>
            <p className="m-0" style={{ fontSize: '11px', opacity: 0.9 }}>
              <span className="chat-status-dot" />
              Online · siap membantu
            </p>
          </div>
        </div>
      </header>

      <div className="chat-scroll">
        {loadingHistory && <LoadingState message="Memuat percakapan..." rows={2} />}
        {!loadingHistory && error && <ErrorState description={error} onRetry={loadHistory} />}

        {!loadingHistory && !error && (
          <>
            {messages.map((msg) => (
              <div key={msg.id} className="stack-2">
                <div className={`chat-row ${msg.role === 'user' ? 'is-user' : ''}`}>
                  {msg.role === 'bot' && (
                    <span className="thread-avatar thread-avatar--ai" style={{ width: 32, height: 32 }} aria-hidden="true">
                      <Bot size={16} strokeWidth={2} />
                    </span>
                  )}
                  <div className={`chat-bubble ${msg.role === 'user' ? 'chat-bubble--user' : 'chat-bubble--bot'}`}>
                    {msg.text}
                  </div>
                </div>

                {msg.card && (
                  <Card variant="ai" className="stack-2" style={{ marginLeft: 40, maxWidth: '82%' }}>
                    <Badge variant="ai">
                      <Sparkles size={11} /> {msg.card.badge}
                    </Badge>
                    <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.5 }}>
                      {msg.card.description}
                    </p>
                    <div className="row-between">
                      <strong style={{ fontSize: 'var(--text-xs)' }}>{msg.card.progressLabel}</strong>
                      <strong style={{ fontSize: 'var(--text-xs)', color: 'var(--color-primary-600)' }}>
                        {msg.card.progressPct}%
                      </strong>
                    </div>
                    <div className="nb-progress-bar">
                      <div className="nb-progress-bar__fill" style={{ width: `${msg.card.progressPct}%` }} />
                    </div>
                  </Card>
                )}
              </div>
            ))}

            {sending && (
              <div className="chat-row">
                <span className="thread-avatar thread-avatar--ai" style={{ width: 32, height: 32 }}>
                  <Bot size={16} />
                </span>
                <div className="chat-bubble chat-bubble--bot">
                  <div className="typing-dots" aria-label="NaviBot sedang mengetik">
                    <span /><span /><span />
                  </div>
                </div>
              </div>
            )}

            {messages.length <= 2 && !sending && (
              <div className="nb-chip-group" style={{ marginLeft: 40 }}>
                {QUICK_REPLIES.map((q) => (
                  <button key={q} type="button" className="nb-chip nb-chip--soft" onClick={() => sendMessage(q)}>
                    {q}
                  </button>
                ))}
              </div>
            )}

            <div ref={bottomRef} />
          </>
        )}
      </div>

      <form
        className="chat-composer"
        onSubmit={(e) => {
          e.preventDefault();
          sendMessage();
        }}
      >
        <button
          type="button"
          className="nb-icon-btn nb-icon-btn--ghost"
          aria-label="Lampirkan file (segera hadir)"
          onClick={() => {}}
        >
          <Paperclip size={18} />
        </button>
        <input
          className="nb-input"
          placeholder="Tanya NaviBot..."
          value={input}
          onChange={(e) => setInput(e.target.value)}
          aria-label="Pesan untuk NaviBot AI"
          style={{
            minHeight: 42,
            padding: '0 16px',
            borderRadius: 'var(--radius-full)',
            background: 'var(--color-bg-subtle)',
            border: '1px solid var(--color-border)',
          }}
        />
        <button
          type="submit"
          className="nb-icon-btn"
          disabled={!input.trim() || sending}
          aria-label="Kirim pesan"
          style={{
            background: input.trim() ? 'var(--color-primary-500)' : 'var(--color-primary-200)',
            color: '#fff',
          }}
        >
          <Send size={17} />
        </button>
      </form>

      <BottomNav />
    </AppContainer>
  );
}
