import React, { useEffect, useRef, useState } from 'react';
import { Bot, Send, X } from 'lucide-react';

const initialMessages = [
  {
    from: 'bot',
    text: 'Halo! Saya NaviBot 🤖 Asisten AI bisnis UMKM Anda. Tanya seputar penjualan, stok, laporan, atau strategi usaha!',
    time: '07.00',
  },
  { from: 'user', text: 'Tips tingkatkan penjualan', time: '' },
  {
    from: 'bot',
    text: 'Tips meningkatkan omzet: • Flash sale rutin setiap Jumat sore • Paket bundling 3 produk harga spesial • Program referral: ajak teman = diskon.',
    time: '07.00',
  },
];

function getLocalReply(message) {
  const text = message.toLowerCase();
  if (text.includes('stok')) return 'Cek menu Stok untuk melihat produk yang hampir habis. Kamu bisa memperbarui jumlah stok langsung dari sana.';
  if (text.includes('laporan') || text.includes('laba') || text.includes('omzet')) return 'Buka menu Laporan untuk melihat omzet, laba bersih, dan ringkasan transaksi usahamu.';
  if (text.includes('jual') || text.includes('promosi') || text.includes('pelanggan')) return 'Coba buat paket bundling, tawarkan promo pada jam ramai, dan hubungi kembali pelanggan yang pernah membeli.';
  return 'Aku siap membantu soal penjualan, stok, laporan, dan strategi usaha. Coba ceritakan hal yang ingin kamu cari tahu.';
}

export default function NaviBotWidget() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState(initialMessages);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    if (open) messagesEndRef.current?.scrollIntoView({ block: 'end' });
  }, [open, messages]);

  const sendMessage = (event) => {
    event.preventDefault();
    const text = input.trim();
    if (!text) return;
    setMessages((items) => [
      ...items,
      { from: 'user', text, time: '' },
      { from: 'bot', text: getLocalReply(text), time: new Date().toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' }) },
    ]);
    setInput('');
  };

  return (
    <div className="navibot-widget">
      {open && (
        <section className="navibot-panel" aria-label="Chat NaviBot">
          <header className="navibot-header">
            <div className="navibot-header-icon"><Bot size={18} /></div>
            <div className="navibot-header-copy">
              <strong>NaviBot AI</strong>
              <span><i /> Online · siap membantu</span>
            </div>
            <button className="navibot-header-close" type="button" aria-label="Tutup chat" onClick={() => setOpen(false)}>
              <X size={18} />
            </button>
          </header>

          <div className="navibot-messages" aria-live="polite">
            {messages.map((message, index) => (
              <div className={`navibot-message-row ${message.from}`} key={`${message.from}-${index}`}>
                {message.from === 'bot' && <div className="navibot-message-avatar"><Bot size={14} /></div>}
                <div className="navibot-message-content">
                  <div className="navibot-bubble">{message.text}</div>
                  {message.time && <time>{message.time}</time>}
                </div>
              </div>
            ))}
            <div ref={messagesEndRef} />
          </div>

          <form className="navibot-composer" onSubmit={sendMessage}>
            <input
              aria-label="Tulis pesan ke NaviBot"
              placeholder="Tanya NaviBot..."
              value={input}
              onChange={(event) => setInput(event.target.value)}
            />
            <button type="submit" aria-label="Kirim pesan" disabled={!input.trim()}>
              <Send size={16} />
            </button>
          </form>
        </section>
      )}

      <button
        className={`fab-navibot ${open ? 'is-open' : ''}`}
        type="button"
        aria-label={open ? 'Tutup NaviBot' : 'Buka NaviBot'}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X size={24} /> : <><Bot size={23} /><span className="navibot-unread">1</span></>}
      </button>
    </div>
  );
}
