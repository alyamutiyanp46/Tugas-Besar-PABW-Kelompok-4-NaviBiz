import React, { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, MapPin, Package, Truck, X } from 'lucide-react';
import { getOrders, updateOrder, initials, orderTime, orderTotal, rupiah } from '../services/incomingOrders.js';

const deliveryMethods = ['Kurir Toko', 'Kurir Pihak Ketiga', 'Ambil Sendiri'];
const reasons = ['Stok produk habis', 'Toko sedang tutup', 'Alamat tidak dapat dijangkau', 'Lainnya'];

export default function PesananWADetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(() => getOrders().find((item) => String(item.id) === id));
  const [modal, setModal] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [delivery, setDelivery] = useState(order?.delivery || { method: 'Kurir Toko', fee: 0, estimate: '30 menit' });

  const [error, setError] = useState('');
  const save = (changes) => { setOrder(updateOrder(id, changes)); setModal(''); setError(''); };
  if (!order) return <div className="phone-shell incoming-page"><p>Pesanan tidak ditemukan.</p><button onClick={() => navigate('/pesanan-masuk')}>Kembali ke daftar</button></div>;
  const steps = ['Pesanan Masuk', 'Dikonfirmasi', 'Diproses', 'Selesai'];
  const active = order.status === 'Selesai' ? 3 : order.status === 'Diproses' ? 2 : 0;
  const reject = () => {
    const selected = reason === 'Lainnya' ? customReason.trim() : reason;
    if (!selected) { setError('Pilih atau isi alasan penolakan.'); return; }
    save({ status: 'Ditolak', reason: selected });
  };
  return <div className="phone-shell incoming-page">
    <header className="wa-header">
      <div className="wa-header-left"><button className="pos-back-btn" aria-label="Kembali" onClick={() => navigate('/pesanan-masuk')}><ArrowLeft size={20} /></button>
        <div><div className="wa-header-title">Pesanan #{order.id}</div><div className="wa-header-sub">{orderTime(order.created_at)}</div></div>
      </div><div className={'wa-badge ' + order.status.toLowerCase()}>{order.status}</div>
    </header>
    <div className="wa-detail-body" style={{ paddingBottom: 110 }}>
      <section className="wa-dcard"><div className="wa-dcard-title">DATA PELANGGAN</div>
        <div className="wa-customer"><div className="wa-avatar teal">{initials(order.customer_name)}</div>
          <div><div className="wa-cust-name">{order.customer_name}</div><div className="wa-cust-phone">{order.phone}</div></div>
        </div>
        <div className="wa-address-row"><MapPin size={16} />{order.address}</div>
        <button className="incoming-chat-link" onClick={() => navigate('/pesanan-masuk/' + id + '/chat')}><MessageCircle size={16} /> Chat dengan Pelanggan</button>
      </section>
      <section className="wa-dcard"><div className="wa-dcard-title">ITEM PESANAN</div>
        {order.items.map((item, index) => <div className="wa-item-row" key={index}>
          <div className="wa-item-left"><div className="wa-item-icon"><Package size={20} /></div>
            <div><div className="wa-item-name">{item.name}</div><div className="wa-item-qty">x{item.qty} × {rupiah(item.price)}</div></div>
          </div><div className="wa-item-price">{rupiah(item.qty * item.price)}</div>
        </div>)}
        <div className="wa-total-row"><span>Total produk</span><strong className="wa-total-val">{rupiah(orderTotal(order))}</strong></div>
      </section>
      {order.status !== 'Baru' && order.status !== 'Ditolak' && <section className="wa-dcard">
        <div className="wa-dcard-title">INFO PENGIRIMAN</div>
        <div className="wa-address-row"><Truck size={16} />{order.delivery?.method || 'Kurir Toko'}</div>
        <div className="wa-address-row">Status pengiriman: {order.delivery?.stage || (order.status === 'Selesai' ? 'Terkirim' : 'Disiapkan')}</div>
        <div className="wa-address-row">Ongkir: {rupiah(order.delivery?.fee)}</div>
        <div className="wa-address-row">Estimasi: {order.delivery?.estimate || '30 menit'}</div>
        {order.status === 'Diproses' && <button className="incoming-chat-link" onClick={() => { setDelivery(order.delivery || delivery); setModal('delivery'); }}>Ubah Metode Pengiriman</button>}
      </section>}
      <section className="wa-dcard"><div className="wa-dcard-title">STATUS PESANAN</div>
        <div className="wa-timeline"><div className="wa-tl-line" />
          {steps.map((step, index) => <div className="wa-tl-step" key={step}><div className={'wa-tl-dot' + (index <= active && order.status !== 'Ditolak' ? ' active' : '')}>{index < active && <Check size={13} />}</div><div className="wa-tl-label">{step}</div></div>)}
        </div>
      </section>
      {order.status === 'Ditolak' && <section className="wa-rejected-card"><div className="wa-rej-title"><X size={16} /> Pesanan Ditolak</div><div className="wa-rej-reason">Alasan: {order.reason}</div></section>}
    </div>
    <div className="wa-bottom-actions">
      {order.status === 'Baru' && <><button className="wa-btn-outline-red" onClick={() => { setReason(''); setCustomReason(''); setError(''); setModal('reject'); }}><X size={16} /> Tolak</button>
        <button className="wa-btn-solid-blue" onClick={() => setModal('delivery')}><Check size={16} /> Konfirmasi Pesanan</button></>}
      {order.status === 'Diproses' && <><button className="wa-btn-outline" onClick={() => navigate('/pesanan-masuk/' + id + '/chat')}>Chat Pelanggan</button>
        <button className="wa-btn-solid-blue" onClick={() => save(order.delivery?.stage === 'Dalam Pengiriman' || order.delivery?.method === 'Ambil Sendiri' ? { status: 'Selesai', delivery: { ...order.delivery, stage: 'Terkirim' } } : { delivery: { ...order.delivery, stage: 'Dalam Pengiriman' } })}><Truck size={16} /> {order.delivery?.stage === 'Dalam Pengiriman' ? 'Konfirmasi Terkirim' : order.delivery?.method === 'Ambil Sendiri' ? 'Selesaikan' : 'Kirim Sekarang'}</button></>}
      {(order.status === 'Selesai' || order.status === 'Ditolak') && <button className="wa-btn-solid-blue" onClick={() => navigate('/pesanan-masuk')}>Kembali ke Daftar</button>}
    </div>
    {modal && <div className="incoming-overlay"><section className="incoming-dialog" role="dialog" aria-modal="true" aria-label="Pengaturan pesanan">
      <button className="incoming-close" aria-label="Tutup" onClick={() => { setModal(''); setError(''); }}><X size={20} /></button>
      {modal === 'reject' && <><h2>Tolak Pesanan?</h2><p>Pilih alasan penolakan untuk dicatat pada pesanan.</p>
        {reasons.map((item) => <label className="incoming-choice" key={item}><input type="radio" name="reason" checked={reason === item} onChange={() => { setReason(item); setError(''); }} />{item}</label>)}
        {reason === 'Lainnya' && <textarea placeholder="Tulis alasan penolakan" value={customReason} onChange={(e) => setCustomReason(e.target.value)} />}
        {error && <p role="alert" className="checkout-error">{error}</p>}
        <button className="wa-btn-solid-red" onClick={reject}>Tolak Pesanan</button></>}
      {modal === 'delivery' && <><h2>Metode Pengiriman</h2>
        <label className="incoming-label">Metode<select value={delivery.method} onChange={(e) => setDelivery({ ...delivery, method: e.target.value })}>{deliveryMethods.map((method) => <option key={method}>{method}</option>)}</select></label>
        {delivery.method !== 'Ambil Sendiri' && <><label className="incoming-label">Ongkir (Rp)<input type="number" min="0" value={delivery.fee} onChange={(e) => setDelivery({ ...delivery, fee: Math.max(0, Number(e.target.value)) })} /></label>
          <label className="incoming-label">Estimasi<input value={delivery.estimate} onChange={(e) => setDelivery({ ...delivery, estimate: e.target.value })} /></label></>}
        <button className="wa-btn-solid-blue" onClick={() => save({ delivery: delivery.method === 'Ambil Sendiri' ? { ...delivery, fee: 0 } : delivery, status: order.status === 'Baru' ? 'Diproses' : order.status })}>Simpan Pengiriman</button></>}
    </section></div>}
  </div>;
}