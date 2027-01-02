import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, ShoppingBag, Star } from 'lucide-react';
import { ordersService, initials, orderTime, orderTotal, rupiah } from '../services/orders.js';

const filters = ['Semua', 'Baru', 'Diproses', 'Selesai', 'Ditolak'];

export default function PesananWA() {
  const navigate = useNavigate();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('Semua');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    try {
      const data = await ordersService.listOrders('semua');
      setOrders(data);
      setError('');
    } catch (err) {
      setError(err.message || 'Gagal memuat pesanan masuk.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 10000);
    window.addEventListener('focus', load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [load]);

  const count = orders.filter((order) => order.status === 'Baru').length;
  const visible = orders.filter((order) => filter === 'Semua' || order.status === filter);

  return <div className="phone-shell incoming-page">
    <header className="wa-header">
      <div className="wa-header-left">
        <button className="pos-back-btn" aria-label="Kembali" onClick={() => navigate('/dashboard')}><ArrowLeft size={20} /></button>
        <div><div className="wa-header-title">Pesanan Masuk</div><div className="wa-header-sub">{count} pesanan baru masuk</div></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
        <button type="button" className="pos-back-btn" aria-label="Ulasan dan laporan" title="Ulasan & Laporan" onClick={() => navigate('/feedback')}>
          <Star size={18} />
        </button>
        <ShoppingBag size={20} color="#2563eb" />
      </div>
    </header>
    <div className="wa-summary-row">
      {filters.slice(1).map((status, i) => <div className="wa-sum-item" key={status}>
        <div className={'wa-sum-val ' + ['orange', 'blue', 'green', 'red'][i]}>{orders.filter((order) => order.status === status).length}</div>
        <div className="wa-sum-label">{status}</div>
      </div>)}
    </div>
    <div className="wa-filter-scroll">{filters.map((status) => <button key={status} className={'wa-filter-pill' + (filter === status ? ' active' : '')} onClick={() => setFilter(status)}>{status}</button>)}</div>
    <div className="wa-list-container">
      {loading && <p>Memuat pesanan…</p>}
      {!loading && error && <p role="alert">{error}</p>}
      {!loading && !error && !visible.length && <p>Belum ada pesanan pada status ini.</p>}
      {!loading && !error && visible.map((order) => <button type="button" className="wa-card incoming-card-button" key={order.id} onClick={() => navigate('/pesanan-masuk/' + order.id)}>
        <div className="wa-card-top"><div className="wa-customer">
          <div className="wa-avatar teal">{initials(order.customer_name)}</div>
          <div><div className="wa-cust-name">{order.customer_name}</div><div className="wa-cust-phone">{order.phone || order.code}</div></div>
        </div><div className={'wa-badge ' + order.status.toLowerCase()}>{order.status}</div></div>
        <div className="wa-card-body">
          <div className="wa-items">{order.items.map((item) => item.name + ' x' + item.qty).join(', ')}</div>
          <div className="wa-body-bottom"><span className="wa-time">{orderTime(order.created_at)}</span><span className="wa-total">{rupiah(orderTotal(order))}</span></div>
        </div>
        {order.rating && <div className="wa-rating"><Star size={13} fill="#f59e0b" color="#f59e0b" /> {order.rating.toFixed(1)}</div>}
        {order.reason && <div className="wa-reason">Ditolak: {order.reason}</div>}
      </button>)}
    </div>
  </div>;
}
