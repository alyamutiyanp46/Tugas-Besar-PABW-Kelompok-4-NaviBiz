import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MessageCircle, RefreshCw, Send } from 'lucide-react';
import { toast } from 'react-toastify';
import { chatService, subscribeChatEvents } from '../services/chatService.js';

function getCurrentUserId() {
  try {
    return JSON.parse(localStorage.getItem('navibiz_user') || '{}')?.id || '';
  } catch {
    return '';
  }
}

function formatTime(value) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  return date.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
}

function initials(name = '') {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? '')
    .join('') || 'P';
}

function errorMessage(err, fallback) {
  return err?.response?.data?.message || err?.message || fallback;
}

/** Chat Pelanggan — inbox & percakapan langsung dengan konsumen lewat backend. */
export default function Chat() {
  const navigate = useNavigate();
  const { conversationId } = useParams();
  const me = getCurrentUserId();

  const [conversations, setConversations] = useState([]);
  const [thread, setThread] = useState(null);
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [text, setText] = useState('');
  const [sending, setSending] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);
  const bottomRef = useRef(null);

  const loadConversations = useCallback(async (silent = false) => {
    try {
      const data = await chatService.listConversations();
      setConversations(Array.isArray(data) ? data : []);
      if (!silent) setError('');
    } catch (err) {
      if (!silent) setError(errorMessage(err, 'Gagal memuat percakapan.'));
    }
  }, []);

  const loadThread = useCallback(async (id, silent = false) => {
    try {
      const data = await chatService.getMessages(id);
      setThread(data?.conversation ?? null);
      setMessages(data?.messages ?? []);
      if (!silent) setError('');
    } catch (err) {
      if (!silent) setError(errorMessage(err, 'Gagal memuat percakapan.'));
    }
  }, []);

  useEffect(() => {
    let active = true;
    setLoading(true);
    setError('');
    setThread(null);
    setMessages([]);
    const run = async () => {
      try {
        if (conversationId) {
          const data = await chatService.getMessages(conversationId);
          if (!active) return;
          setThread(data?.conversation ?? null);
          setMessages(data?.messages ?? []);
        } else {
          const data = await chatService.listConversations();
          if (!active) return;
          setConversations(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (active) setError(errorMessage(err, 'Gagal memuat percakapan.'));
      } finally {
        if (active) setLoading(false);
      }
    };
    run();
    return () => { active = false; };
  }, [conversationId, reloadKey]);

  useEffect(() => {
    if (loading || error) return undefined;
    return subscribeChatEvents(
      (event) => {
        if (event.type === 'message') {
          if (conversationId && event.conversationId === conversationId && event.message) {
            setMessages((prev) =>
              prev.some((message) => message.id === event.message.id)
                ? prev
                : [...prev, event.message],
            );
            if (event.conversation) {
              setThread((prev) => ({ ...(prev ?? {}), ...event.conversation }));
            }
          } else if (!conversationId) {
            loadConversations(true);
          }
        } else if (event.type === 'conversation' && !conversationId) {
          loadConversations(true);
        }
      },
      () => {
        if (conversationId) loadThread(conversationId, true);
        else loadConversations(true);
      },
    );
  }, [conversationId, loading, error, loadThread, loadConversations]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }, [messages]);

  const handleSend = async (event) => {
    event.preventDefault();
    const clean = text.trim();
    if (!clean || !conversationId || sending) return;
    setSending(true);
    try {
      await chatService.sendMessage(conversationId, clean);
      setText('');
      await loadThread(conversationId, true);
    } catch (err) {
      toast.error(errorMessage(err, 'Gagal mengirim pesan.'));
    } finally {
      setSending(false);
    }
  };

  if (conversationId) {
    return (
      <div className="phone-shell pchat-shell">
        <div className="wa-header">
          <div className="wa-header-left">
            <button className="pos-back-btn" onClick={() => navigate('/chat')} aria-label="Kembali">
              <ArrowLeft size={20} />
            </button>
            <div>
              <div className="wa-header-title">{thread?.buyerName || 'Chat Pelanggan'}</div>
              <div className="wa-header-sub">{thread?.umkmName || 'Memuat...'}</div>
            </div>
          </div>
          <div className="pchat-header-badge"><MessageCircle size={18} /></div>
        </div>

        <div className="pchat-thread">
          {loading && <div className="pchat-state">Memuat percakapan...</div>}
          {error && !loading && (
            <div className="pchat-state pchat-state--error">
              <span>{error}</span>
              <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Coba Lagi</button>
            </div>
          )}
          {!loading && !error && messages.length === 0 && (
            <div className="pchat-state">Belum ada pesan. Mulai percakapan dengan pelanggan.</div>
          )}
          {!loading && !error && messages.map((message) => {
            const mine = message.senderUserId === me;
            return (
              <div key={message.id} className={`pchat-row${mine ? ' is-mine' : ''}`}>
                <div className="pchat-bubble">
                  <div className="pchat-text">{message.text}</div>
                  <div className="pchat-time">{formatTime(message.createdAt)}</div>
                </div>
              </div>
            );
          })}
          <div ref={bottomRef} />
        </div>

        <form className="pchat-composer" onSubmit={handleSend}>
          <input
            className="pchat-input"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder="Tulis pesan..."
            aria-label="Tulis pesan"
            maxLength={2000}
            disabled={loading || Boolean(error) || sending}
          />
          <button
            type="submit"
            className="pchat-send"
            aria-label="Kirim pesan"
            disabled={!text.trim() || sending || loading || Boolean(error)}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="phone-shell pchat-shell">
      <div className="wa-header">
        <div className="wa-header-left">
          <button className="pos-back-btn" onClick={() => navigate('/dashboard')} aria-label="Kembali">
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="wa-header-title">Chat Pelanggan</div>
            <div className="wa-header-sub">
              {conversations.length > 0 ? `${conversations.length} percakapan` : 'Kotak masuk'}
            </div>
          </div>
        </div>
        <button
          className="wa-icon-btn"
          type="button"
          aria-label="Muat ulang percakapan"
          onClick={() => setReloadKey((key) => key + 1)}
        >
          <RefreshCw size={18} />
        </button>
      </div>

      <div className="pchat-list">
        {loading && <div className="pchat-state">Memuat percakapan...</div>}
        {error && !loading && (
          <div className="pchat-state pchat-state--error">
            <span>{error}</span>
            <button type="button" onClick={() => setReloadKey((key) => key + 1)}>Coba Lagi</button>
          </div>
        )}
        {!loading && !error && conversations.length === 0 && (
          <div className="pchat-state">Belum ada percakapan dari pelanggan.</div>
        )}
        {!loading && !error && conversations.map((conversation) => (
          <button
            key={conversation.id}
            type="button"
            className="pchat-item"
            onClick={() => navigate(`/chat/${conversation.id}`)}
          >
            <span className="pchat-avatar">{initials(conversation.buyerName)}</span>
            <span className="pchat-item-body">
              <span className="pchat-item-top">
                <span className="pchat-name">{conversation.buyerName}</span>
                <span className="pchat-time">
                  {formatTime(conversation.lastMessage?.createdAt || conversation.updatedAt)}
                </span>
              </span>
              <span className="pchat-last">
                {conversation.lastMessage?.text || 'Belum ada pesan'}
              </span>
            </span>
          </button>
        ))}
      </div>
    </div>
  );
}
