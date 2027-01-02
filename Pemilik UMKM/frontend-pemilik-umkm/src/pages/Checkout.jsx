import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Banknote, CreditCard, QrCode, Smartphone, CheckCircle2 } from 'lucide-react';
import api from '../services/api.js';
import './Checkout.css';

const methods = [
  { value: 'tunai', label: 'Tunai', Icon: Banknote },
  { value: 'transfer', label: 'Transfer Bank', Icon: CreditCard },
  { value: 'qris', label: 'QRIS', Icon: QrCode },
  { value: 'ewallet', label: 'E-Wallet', Icon: Smartphone },
];
const rupiah = (value) => 'Rp ' + Number(value || 0).toLocaleString('id-ID');

function EmptyCheckout() {
  const navigate = useNavigate();
  return <div className="checkout-page"><p>Data transaksi tidak tersedia.</p><button className="checkout-primary" onClick={() => navigate('/kasir', { replace: true })}>Kembali ke Kasir</button></div>;
}

export function PaymentPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const [method, setMethod] = useState('tunai');
  const [cash, setCash] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const items = state?.items || [];
  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!items.length) return <EmptyCheckout />;

  const submit = async () => {
    if (saving) return;
    if (method === 'tunai' && (!cash || !Number.isFinite(Number(cash)) || Number(cash) < total)) {
      setError('Uang diterima harus sama dengan atau lebih besar dari total.');
      return;
    }
    setSaving(true);
    setError('');
    try {
      const response = await api.post('/sales', {
        payment_method: method,
        items: items.map(({ product_id, quantity }) => ({ product_id, quantity })),
      });
      const sale = response.data?.data || response.data || {};
      let storeName = 'NaviBiz';
      try {
        storeName = JSON.parse(localStorage.getItem('navibiz_store') || '{}').store_name || storeName;
      } catch {}
      navigate('/kasir/struk', {
        replace: true,
        state: { receipt: {
          storeName, items, method,
          cashReceived: method === 'tunai' ? Number(cash) : null,
          date: sale.created_at || new Date().toISOString(),
          total: Number(sale.total_amount ?? total),
        } },
      });
    } catch (err) {
      setError(err.response?.data?.message || 'Transaksi gagal disimpan. Silakan coba lagi.');
    } finally {
      setSaving(false);
    }
  };

  return <div className="checkout-page">
    <header className="checkout-header">
      <button className="checkout-back" aria-label="Kembali" onClick={() => navigate('/kasir', { state: { cart: state.cart }, replace: true })}><ArrowLeft size={20} /></button>
      <div><h1>Metode Pembayaran</h1><p>Pilih metode untuk transaksi ini</p></div>
    </header>
    <section className="checkout-card">
      <span className="checkout-muted">Total pembayaran</span>
      <strong className="checkout-amount">{rupiah(total)}</strong>
    </section>
    <h2>Pilih metode</h2>
    <div className="checkout-options">
      {methods.map(({ value, label, Icon }) => <button key={value} type="button" className={'checkout-option' + (method === value ? ' selected' : '')} aria-pressed={method === value} onClick={() => setMethod(value)}>
        <Icon size={21} /><span>{label}</span><i />
      </button>)}
    </div>
    {method === 'tunai' && <section className="checkout-cash">
      <label htmlFor="cash-received">Uang diterima (Rp)</label>
      <input id="cash-received" type="number" min={total} step="1" inputMode="numeric" placeholder="Masukkan nominal uang" value={cash} onChange={(event) => { setCash(event.target.value); setError(''); }} />
      <div className="checkout-line"><span>Kembalian</span><strong>{rupiah(Math.max(0, Number(cash || 0) - total))}</strong></div>
    </section>}
    {error && <p role="alert" className="checkout-error">{error}</p>}
    <button className="checkout-primary" disabled={saving} onClick={submit}>{saving ? 'Menyimpan...' : 'Simpan dan Lihat Struk'}</button>
  </div>;
}

export function ReceiptPage() {
  const { state } = useLocation();
  const navigate = useNavigate();
  const receipt = state?.receipt;
  if (!receipt) return <EmptyCheckout />;
  const label = methods.find((item) => item.value === receipt.method)?.label || receipt.method;
  return <div className="checkout-page">
    <header className="checkout-header">
      <button className="checkout-back" aria-label="Kembali ke dashboard" onClick={() => navigate('/dashboard', { replace: true })}><ArrowLeft size={20} /></button>
      <div><h1>Struk Penjualan</h1><p>Rincian transaksi</p></div>
    </header>
    <div className="checkout-success"><CheckCircle2 size={24} /><span>Transaksi berhasil disimpan</span></div>
    <section className="receipt-paper" aria-label="Rincian struk penjualan">
      <div className="receipt-heading">
        <h2>{receipt.storeName}</h2>
        <p>STRUK PENJUALAN</p>
        <time>{new Date(receipt.date).toLocaleString('id-ID', { dateStyle: 'long', timeStyle: 'short' })}</time>
      </div>
      <div className="receipt-divider" />
      {receipt.items.map((item) => <div className="receipt-product" key={item.product_id}>
        <strong>{item.name}</strong>
        <div><span>{item.quantity} × {rupiah(item.price)}</span><span>{rupiah(item.quantity * item.price)}</span></div>
      </div>)}
      <div className="receipt-divider" />
      <div className="receipt-row receipt-grand"><strong>Total</strong><strong>{rupiah(receipt.total)}</strong></div>
      <div className="receipt-row"><span>Metode pembayaran</span><strong>{label}</strong></div>
      {receipt.method === 'tunai' && receipt.cashReceived != null && <>
        <div className="receipt-row"><span>Uang diterima</span><strong>{rupiah(receipt.cashReceived)}</strong></div>
        <div className="receipt-row receipt-change"><strong>Kembalian</strong><strong>{rupiah(Math.max(0, receipt.cashReceived - receipt.total))}</strong></div>
      </>}
      <div className="receipt-divider" />
      <p className="receipt-thanks">Terima kasih atas pembelian Anda.</p>
    </section>
    <button className="checkout-primary" onClick={() => navigate('/dashboard', { replace: true })}>Selesai</button>
  </div>;
}