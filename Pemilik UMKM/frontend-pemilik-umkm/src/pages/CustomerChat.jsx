import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { ordersService, initials } from '../services/orders.js';

export default function CustomerChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [conversation, setConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const end = useRef(null);

  const loadMessages = useCallback(async (conversationId) => {
    if (!conversationId) return;
    try {
      const data = await ordersService.getConversationMessages(conversationId);
      setConversation((prev) => data?.conversation || prev);
      setMessages(Array.isArray(data?.messages) ? data.messages : []);
      setError('');
    } catch (err) {
      setError(err.message || 'Gagal memuat pesan.');
    }
  }, []);

  useEffect(() => {
    let active = true;
    let timer;
    (async () => {
      try {
        const loadedOrder = await ordersService.getOrder(id);
        if (!active) return;
        setOrder(loadedOrder);
        if (!loadedOrder.phone) throw new Error('Nomor pelanggan belum tersedia untuk memulai chat.');
        const conv = await ordersService.openConversationForOrder(loadedOrder);
        if (!active) return;
        setConversation(conv);
        await loadMessages(conv.id);
        timer = window.setInterval(() => loadMessages(conv.id), 3000);
      } catch (err) {
        if (active) setError(err.message || 'Gagal membuka percakapan.');
      } finally {
        if (active) setLoading(false);
      }
    })();
    return () => {
      active = false;
      if (timer) window.clearInterval(timer);
    };
  }, [id, loadMessages]);

  useEffect(() => {
    end.current?.scrollIntoView({ block: 'nearest' });
  }, [messages]);

  const send = async (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text || !conversation || sending) return;
    setSending(true);
    setError('');
    try {
      await ordersService.sendChatMessage(conversation.id, text);
      setMessage('');
      await loadMessages(conversation.id);
    } catch (err) {
      setError(err.message || 'Gagal mengirim pesan.');
    } finally {
      setSending(false);
    }
  };

  if (loading) return <main className="phone-shell customer-chat-page"><p style={{ padding: 24 }}>Memuat percakapan…</p></main>;
  if (!order) return <div className="phone-shell incoming-page"><p style={{ padding: 24 }}>{error || 'Pesanan tidak ditemukan.'}</p><button onClick={() => navigate('/pesanan-masuk')}>Kembali ke daftar</button></div>;

  return <main className="phone-shell customer-chat-page">
    <header className="customer-chat-header">
      <button className="pos-back-btn" aria-label="Kembali ke detail pesanan" onClick={() => navigate('/pesanan-masuk/' + id)}><ArrowLeft size={20} /></button>
      <div className="wa-avatar teal">{initials(order.customer_name)}</div>
      <div><strong>{order.customer_name}</strong><small>Pesanan {order.code}</small></div>
    </header>
    <div className="customer-chat-messages" aria-live="polite">
      {error && <p role="alert" className="customer-chat-note" style={{ color: '#b91c1c' }}>{error}</p>}
      {!loading && !error && !messages.length && <p className="customer-chat-note">Belum ada pesan. Tulis pesan untuk memulai.</p>}
      {messages.map((item) => {
        const fromStore = item.senderUserId !== conversation?.buyerId;
        return <div key={item.id} className={'customer-chat-bubble ' + (fromStore ? 'sent' : 'received')}>
          <span>{item.text}</span>
          <time>{item.createdAt ? new Date(item.createdAt).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''}</time>
        </div>;
      })}
      <div ref={end} />
    </div>
    <form className="customer-chat-composer" onSubmit={send}>
      <input aria-label="Pesan untuk pelanggan" placeholder="Tulis pesan..." value={message} onChange={(event) => setMessage(event.target.value)} disabled={!conversation || sending} />
      <button aria-label="Kirim pesan" disabled={!message.trim() || !conversation || sending}><Send size={19} /></button>
    </form>
  </main>;
}
