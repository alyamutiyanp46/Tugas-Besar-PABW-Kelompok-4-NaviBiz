import React, { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Send } from 'lucide-react';
import { getOrders, updateOrder, initials } from '../services/incomingOrders.js';

export default function CustomerChat() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(() => getOrders().find((item) => String(item.id) === id));
  const [message, setMessage] = useState('');
  const end = useRef(null);
  useEffect(() => {
    const refresh = () => setOrder(getOrders().find((item) => String(item.id) === id));
    window.addEventListener('storage', refresh);
    window.addEventListener('navibiz-orders-updated', refresh);
    return () => {
      window.removeEventListener('storage', refresh);
      window.removeEventListener('navibiz-orders-updated', refresh);
    };
  }, [id]);
  useEffect(() => { end.current?.scrollIntoView({ block: 'nearest' }); }, [order?.messages]);
  if (!order) return <div className="phone-shell incoming-page"><p>Pesanan tidak ditemukan.</p><button onClick={() => navigate('/pesanan-masuk')}>Kembali ke daftar</button></div>;
  const send = (event) => {
    event.preventDefault();
    const text = message.trim();
    if (!text) return;
    const latest = getOrders().find((item) => String(item.id) === id);
    if (!latest) return;
    updateOrder(id, { messages: [...(latest.messages || []), { text, from: 'toko', date: new Date().toISOString() }] });
    setMessage('');
  };
  return <main className="phone-shell customer-chat-page">
    <header className="customer-chat-header">
      <button className="pos-back-btn" aria-label="Kembali ke detail pesanan" onClick={() => navigate('/pesanan-masuk/' + id)}><ArrowLeft size={20} /></button>
      <div className="wa-avatar teal">{initials(order.customer_name)}</div>
      <div><strong>{order.customer_name}</strong><small>Pesanan #{order.id}</small></div>
    </header>
    <div className="customer-chat-messages" aria-live="polite">
      <p className="customer-chat-note">Chat tersimpan di perangkat ini.</p>
      {!(order.messages || []).length && <p className="customer-chat-note">Belum ada pesan. Tulis pesan untuk memulai.</p>}
      {(order.messages || []).map((item, index) => <div key={index} className={'customer-chat-bubble ' + (item.from === 'toko' ? 'sent' : 'received')}>
        <span>{item.text}</span><time>{item.date ? new Date(item.date).toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) : ''}</time>
      </div>)}
      <div ref={end} />
    </div>
    <form className="customer-chat-composer" onSubmit={send}>
      <input aria-label="Pesan untuk pelanggan" placeholder="Tulis pesan..." value={message} onChange={(event) => setMessage(event.target.value)} />
      <button aria-label="Kirim pesan" disabled={!message.trim()}><Send size={19} /></button>
    </form>
  </main>;
}