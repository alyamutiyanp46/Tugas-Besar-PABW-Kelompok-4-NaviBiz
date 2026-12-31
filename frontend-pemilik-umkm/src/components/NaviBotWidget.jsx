import React, { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Bot, Send } from 'lucide-react';
import BottomNav from './BottomNav.jsx';

const initialMessages = [
  {
    from: 'bot',
    text: 'Halo! Saya NaviBot 🤖 Asisten AI bisnis UMKM Anda. Tanya seputar penjualan, stok, laporan, atau strategi usaha!',
    time: '',
  },
  { from: 'user', text: 'Tips tingkatkan penjualan', time: '' },
  {
    from: 'bot',
    text: 'Tips meningkatkan omzet:\n• Flash sale rutin setiap Jumat sore\n• Paket bundling 3 produk harga spesial\n• Program referral: ajak teman = diskon.',
    time: '',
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

  if (open) {
    return (
      <section className="navibot-fullscreen" aria-label="Chat NaviBot">
        <header className="navibot-fullscreen-header">
          <button className="navibot-back-button" type="button" aria-label="Kembali ke dashboard" onClick={() => setOpen(false)}>
            <ArrowLeft size={22} />
          </button>
          <div className="navibot-fullscreen-icon"><Bot size={21} /></div>
          <div className="navibot-fullscreen-copy">
            <strong>NaviBot AI</strong>
            <span><i /> Online · siap membantu</span>
          </div>
        </header>

        <div className="navibot-fullscreen-messages" aria-live="polite">
          {messages.map((message, index) => (
            <div className={'navibot-fullscreen-row ' + message.from} key={message.from + '-' + index}>
              {message.from === 'bot' && <div className="navibot-fullscreen-avatar"><Bot size={15} /></div>}
              <div className="navibot-fullscreen-message">
                <div className="navibot-fullscreen-bubble">{message.text}</div>
                {message.time && <time>{message.time}</time>}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>

        <form className="navibot-fullscreen-composer" onSubmit={sendMessage}>
          <input
            aria-label="Tulis pesan ke NaviBot"
            placeholder="Tanya NaviBot..."
            value={input}
            onChange={(event) => setInput(event.target.value)}
          />
          <button type="submit" aria-label="Kirim pesan" disabled={!input.trim()}>
            <Send size={18} />
          </button>
        </form>
        <div className="navibot-fullscreen-navigation" onClick={() => setOpen(false)}><BottomNav /></div>
      </section>
    );
  }

  return (
    <div className="navibot-widget">
    <button className="fab-navibot" type="button" aria-label="Buka NaviBot" onClick={() => setOpen(true)}>
      <Bot size={23} />
      <span className="navibot-unread">1</span>
    </button>
    </div>
  );
}
