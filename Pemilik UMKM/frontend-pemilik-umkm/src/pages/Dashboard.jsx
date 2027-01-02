import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ReceiptText, ShoppingCart, Plus, RefreshCw, BarChart2, Bell, Search, AlertTriangle, MessageSquare, Star } from 'lucide-react';
import api from '../services/api.js';
import BottomNav from '../components/BottomNav.jsx';
import NaviBotWidget from '../components/NaviBotWidget.jsx';

const rupiah = (value) => `Rp ${Number(value || 0).toLocaleString('id-ID')}`;
const dataOf = (response) => response?.data?.data ?? response?.data ?? {};

export default function Dashboard() {
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [user, setUser] = useState({});
  const [summary, setSummary] = useState({ omzet_hari_ini: 0, laba_bersih: 0, total_produk: 0, stok_hampir_habis: 0, produk_stok_rendah: [] });
  const [chart, setChart] = useState([]);
  const [sales, setSales] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setError('');
    try {
      const [summaryRes, chartRes, salesRes, storeRes] = await Promise.all([
        api.get('/dashboard/summary'), api.get('/transactions/chart?period=weekly'), api.get('/sales'), api.get('/store'),
      ]);
      setSummary(dataOf(summaryRes) || {});
      setChart(dataOf(chartRes)?.chart || []);
      setSales(Array.isArray(dataOf(salesRes)) ? dataOf(salesRes) : []);
      setStore(dataOf(storeRes) || null);
      setError('');
    } catch (err) {
      if (err.response?.status === 401) {
        localStorage.removeItem('navibiz_token');
        localStorage.removeItem('navibiz_user');
        navigate('/login', { replace: true });
        return;
      }
      const message = err.response?.data?.message;
      setError(Array.isArray(message) ? message.join(' ') : (message || 'Data dashboard gagal dimuat. Periksa koneksi backend dan Supabase.'));
    } finally { setLoading(false); }
  }, [navigate]);

  useEffect(() => {
    try { setUser(JSON.parse(localStorage.getItem('navibiz_user') || '{}')); } catch { setUser({}); }
    load();
    const timer = window.setInterval(load, 30000);
    window.addEventListener('focus', load);
    return () => { window.clearInterval(timer); window.removeEventListener('focus', load); };
  }, [load]);

  const maxVal = Math.max(1, ...chart.flatMap((row) => [Number(row.pendapatan) || 0, Number(row.pengeluaran) || 0]));
  const W = 300, H = 110;
  const points = (key) => chart.map((row, i) => ({ x: (i / Math.max(chart.length - 1, 1)) * W, y: H - ((Number(row[key]) || 0) / maxVal) * H * 0.9 }));
  const toPath = (pts) => pts.map((p, i) => `${i ? 'L' : 'M'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const income = points('pendapatan'), expense = points('pengeluaran');
  const toArea = (pts) => `${toPath(pts)} L${W},${H} L0,${H} Z`;
  const lowProducts = summary.produk_stok_rendah || [];
  const displayName = user?.full_name || user?.name || 'Pengguna';
  const today = new Intl.DateTimeFormat('id-ID', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date());

  return (
    <div className="phone-shell" style={{ paddingBottom: 100, backgroundColor: '#F1F4FF', minHeight: '100vh', position: 'relative' }}>
      <div className="dash-header-new">
        <div className="dash-top-bar">
          <div className="dash-user-info">
            <div className="dash-avatar">{displayName.substring(0, 2).toUpperCase()}</div>
            <div>
              <div className="dash-greeting">{today}</div>
              <div className="dash-name">Selamat datang, {displayName} 👋</div>
              <div className="dash-premium-badge">{store?.store_name || 'NaviBiz'}</div>
            </div>
          </div>
          <div className="dash-top-icons">
            <button className="dash-icon-btn" onClick={() => navigate('/forum')} aria-label="Forum"><MessageSquare size={20} /></button>
            <button className="dash-icon-btn" onClick={() => navigate('/stok')} aria-label="Cari produk"><Search size={20} /></button>
            <button className="dash-icon-btn" aria-label="Notifikasi"><Bell size={19} /></button>
          </div>
        </div>
        <div onClick={() => navigate('/sales')} style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: 12, margin: '16px -12px 12px', border: '1px solid rgba(255,255,255,0.1)' }}>
          <div className="dash-revenue-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}><span>OMZET HARI INI</span><BarChart2 size={16} color="rgba(255,255,255,0.7)" /></div>
          <div className="dash-revenue-amount">{loading || error ? '—' : rupiah(summary.omzet_hari_ini)}</div>
          <div className="dash-revenue-sub">Berdasarkan transaksi tersimpan hari ini</div>
        </div>
        <div className="dash-header-stats">
          <div className="dash-hstat-card"><div className="dash-hstat-val">{loading || error ? '—' : (summary.total_produk || 0)}</div><div className="dash-hstat-label">Produk</div></div>
          <div className="dash-hstat-card"><div className="dash-hstat-val">{loading || error ? '—' : rupiah(summary.laba_bersih)}</div><div className="dash-hstat-label">Laba bersih hari ini</div></div>
          <div className="dash-hstat-card"><div className="dash-hstat-val">{loading || error ? '—' : (summary.stok_hampir_habis || 0)}</div><div className="dash-hstat-label">Stok rendah</div></div>
        </div>
      </div>

      {(loading || error) && <div role={error ? 'alert' : 'status'} className={'dash-fetch-status' + (error ? ' is-error' : '')}>{error || 'Memuat data terbaru…'}</div>}

      <div className="dash-stats-grid">
        <div className="dash-white-card"><div className="dash-wc-icon blue"><ShoppingCart size={20} /></div><div className="dash-wc-label">Total Produk</div><div className="dash-wc-value">{loading || error ? '—' : (summary.total_produk || 0)}</div></div>
        <div className="dash-white-card"><div className="dash-wc-icon orange"><AlertTriangle size={20} /></div><div className="dash-wc-label">Stok Hampir Habis</div><div className="dash-wc-value">{loading || error ? '—' : (String(summary.stok_hampir_habis || 0) + ' produk')}</div></div>
        <div className="dash-white-card"><div className="dash-wc-icon green"><ReceiptText size={20} /></div><div className="dash-wc-label">Laba Bersih Hari Ini</div><div className="dash-wc-value">{loading || error ? '—' : rupiah(summary.laba_bersih)}</div></div>
        <div className="dash-white-card"><div className="dash-wc-icon purple"><Package size={20} /></div><div className="dash-wc-label">Produk Terdaftar</div><div className="dash-wc-value">{loading || error ? '—' : (summary.total_produk || 0)}</div></div>
      </div>

      <div className="dash-section" style={{ paddingBottom: 0 }}><div className="dash-white-card" style={{ padding: '20px 16px' }}>
        <div className="dash-section-title" style={{ marginTop: 0, marginBottom: 16 }}>Aksi Cepat</div>
        <div className="quick-actions-scroll">
          <div className="quick-action-item" onClick={() => navigate('/Kasir')}><div className="qa-icon-wrapper primary"><Plus size={28} /></div><div className="qa-label">Catat<br />Penjualan</div></div>
          <div className="quick-action-item" onClick={() => navigate('/pesanan-masuk')}><div className="qa-icon-wrapper blue-light"><MessageSquare size={28} /></div><div className="qa-label">Pesanan<br />Masuk</div></div>
          <div className="quick-action-item" onClick={() => navigate('/stok', { state: { openAddModal: true } })}><div className="qa-icon-wrapper blue-light"><Package size={28} /></div><div className="qa-label">Tambah<br />Produk</div></div>
          <div className="quick-action-item" onClick={() => navigate('/stok-kritis')}><div className="qa-icon-wrapper orange-light"><RefreshCw size={28} /></div><div className="qa-label">Update<br />Stok</div></div>
          <div className="quick-action-item" onClick={() => navigate('/sales')}><div className="qa-icon-wrapper purple-light"><BarChart2 size={28} /></div><div className="qa-label">Laporan<br />Keuangan</div></div>
          <div className="quick-action-item" onClick={() => navigate('/feedback')}><div className="qa-icon-wrapper orange-light"><Star size={28} /></div><div className="qa-label">Ulasan &<br />Laporan</div></div>
        </div>
      </div></div>

      <div className="dash-section" onClick={() => navigate('/sales')} style={{ cursor: 'pointer' }}><div className="chart-card">
        <div className="chart-header"><div><div className="chart-title">Tren Keuangan</div><div className="chart-subtitle">7 hari terakhir · dari transaksi tersimpan</div></div><div className="chart-pill">Mingguan <BarChart2 size={12} /></div></div>
        {chart.length ? <>
          <div style={{ height: 140, position: 'relative', margin: '8px 0 4px' }}><svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', overflow: 'visible' }} preserveAspectRatio="none"><path d={toArea(expense)} fill="rgba(239,68,68,.12)" /><path d={toPath(expense)} fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="5,3" /><path d={toArea(income)} fill="rgba(37,99,235,.12)" /><path d={toPath(income)} fill="none" stroke="#2563EB" strokeWidth="2.5" /></svg></div>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9CA3AF', padding: '0 2px', marginBottom: 12 }}>{chart.map((row, i) => <span key={row.label || i}>{row.label}</span>)}</div>
        </> : <div style={{ padding: '28px 0', textAlign: 'center', color: '#9CA3AF', fontSize: 13 }}>Belum ada data transaksi untuk grafik.</div>}
        <div style={{ display: 'flex', gap: 16, borderTop: '1px solid #F3F4F6', paddingTop: 10, fontSize: 11, color: '#6B7280' }}><span>🔵 Pendapatan</span><span>🔴 Pengeluaran</span><span style={{ marginLeft: 'auto', color: '#2563EB' }}>Lihat detail →</span></div>
      </div></div>

      <div className="dash-section" style={{ paddingTop: 0 }}><div className="dash-section-title">Penjualan Terbaru <a href="#" onClick={(e) => { e.preventDefault(); navigate('/sales'); }} className="dash-section-link">Lihat semua</a></div>
        {sales.length ? <div className="order-list">{sales.slice(0, 5).map((sale) => {
          const title = (sale.sale_items || []).map((item) => item.products?.product_name).filter(Boolean).join(', ') || 'Produk';
          const soldDate = sale.created_at ? new Date(sale.created_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' }) : 'Tanggal tidak tersedia';
          return <div className="order-card" key={sale.id}><div className="order-avatar">{title.slice(0, 2).toUpperCase()}</div><div className="order-info"><div className="order-name">{title}</div><div className="order-desc">{soldDate}</div></div><div className="order-right"><div className="order-price">{rupiah(sale.total_amount)}</div></div></div>;
        })}</div> : <div className="dash-white-card" style={{ padding: 18, color: '#94A3B8', fontSize: 13 }}>Belum ada penjualan tersimpan.</div>}
      </div>

      <div className="dash-section" style={{ paddingTop: 0 }}><div className="dash-section-title" style={{ color: '#D97706' }}><div style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AlertTriangle size={18} /> Stok Kritis</div><a href="#" onClick={(e) => { e.preventDefault(); navigate('/stok-kritis'); }} className="dash-section-link" style={{ color: '#D97706' }}>Lihat semua</a></div>
        {lowProducts.length ? lowProducts.slice(0, 5).map((product) => <div className="stock-card" key={product.id}><div className="stock-left"><div className="stock-icon-box"><Package size={20} /></div><div><div className="stock-name">{product.product_name}</div><div className="stock-desc">Tersisa {product.stock}</div></div></div><button className="btn-restock" onClick={() => navigate('/stok-kritis')}>Restock</button></div>) : <div className="dash-white-card" style={{ padding: 18, color: '#94A3B8', fontSize: 13 }}>Tidak ada produk dengan stok rendah.</div>}
      </div>
      <NaviBotWidget /><BottomNav />
    </div>
  );
}



