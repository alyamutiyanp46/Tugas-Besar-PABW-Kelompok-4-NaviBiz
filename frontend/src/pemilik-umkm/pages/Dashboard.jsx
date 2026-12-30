import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Package, ReceiptText, Users, ShoppingCart, Plus, RefreshCw, BarChart2, Bell, Search, AlertTriangle, MessageSquare, MessageCircle } from 'lucide-react';
import api from '../services/api.js';
import BottomNav from '../components/BottomNav.jsx';
import NaviBotWidget from '../components/NaviBotWidget.jsx';
import { weeklyData, getMaxValue, formatRupiah } from '../data/revenueData.js';

export default function Dashboard() {
  const navigate = useNavigate();
  const [store, setStore] = useState(null);
  const [user, setUser] = useState({});

  useEffect(() => {
    const localUser = JSON.parse(localStorage.getItem('navibiz_user') || '{}');
    const localStore = JSON.parse(localStorage.getItem('navibiz_store') || '{}');
    setUser(localUser);
    setStore(localStore);
    
    api.get('/store')
      .then((res) => { if (res.data?.data) setStore(res.data.data); })
      .catch(() => { });
  }, []);

  return (
    <div className="phone-shell" style={{ paddingBottom: '100px', backgroundColor: '#F1F4FF', minHeight: '100vh', position: 'relative' }}>
      {/* Header Area */}
      <div className="dash-header-new">
        <div className="dash-top-bar">
          <div className="dash-user-info">
            <div className="dash-avatar">
              {user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'BS'}
            </div>
            <div>
              <div className="dash-greeting">Sabtu, 13 Juni</div>
              <div className="dash-name">
                Selamat datang, {user?.full_name || 'Bu Sari'} 👋
              </div>
              <div className="dash-premium-badge">⭐ Premium</div>
            </div>
          </div>
          <div className="dash-top-icons">
            <button className="dash-icon-btn" aria-label="Chat pelanggan" onClick={() => navigate('/chat')}>
              <MessageSquare size={20} />
            </button>
            <button className="dash-icon-btn"><Search size={20} /></button>
            <button className="dash-icon-btn" aria-label="Notifikasi"><Bell size={19} /></button>
          </div>
        </div>

        <div 
          onClick={() => navigate('/sales')} 
          style={{ cursor: 'pointer', background: 'rgba(255,255,255,0.05)', borderRadius: 16, padding: '12px', margin: '16px -12px 12px', border: '1px solid rgba(255,255,255,0.1)' }}
        >
          <div className="dash-revenue-label" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span>OMZET HARI INI</span>
            <BarChart2 size={16} color="rgba(255,255,255,0.7)" />
          </div>
          <div className="dash-revenue-amount">
            Rp 2.450.000
            <div className="dash-trend-pill">↗ +12.5%</div>
          </div>
          <div className="dash-revenue-sub">vs kemarin (Ketuk untuk detail laporan)</div>
        </div>

        <div className="dash-progress-container">
          <div className="dash-progress-bar">
            <div className="dash-progress-fill" style={{ width: '68%' }} />
          </div>
          <div className="dash-progress-text">68% target</div>
        </div>

        <div className="dash-header-stats">
          <div className="dash-hstat-card active">
            <div className="dash-hstat-val"><MessageCircle size={14} color="#34D399" /> 37</div>
            <div className="dash-hstat-label">Pesanan WA</div>
          </div>
          <div className="dash-hstat-card">
            <div className="dash-hstat-val">Rp 820k</div>
            <div className="dash-hstat-label">Laba Bersih</div>
          </div>
          <div className="dash-hstat-card">
            <div className="dash-hstat-val">+8</div>
            <div className="dash-hstat-label">Pelanggan</div>
          </div>
        </div>
      </div>

      {/* Main Stat Cards */}
      <div className="dash-stats-grid">
        <div className="dash-white-card">
          <div className="dash-wc-icon blue"><ShoppingCart size={20} /></div>
          <div className="dash-wc-label">Total Pesanan</div>
          <div className="dash-wc-value">37</div>
        </div>
        <div className="dash-white-card">
          <div className="dash-wc-icon orange"><AlertTriangle size={20} /></div>
          <div className="dash-wc-label">Stok Hampir Habis</div>
          <div className="dash-wc-value">5 produk</div>
        </div>
        <div className="dash-white-card">
          <div className="dash-wc-icon green"><ReceiptText size={20} /></div>
          <div className="dash-wc-label">Laba Bersih</div>
          <div className="dash-wc-value">Rp 820.000</div>
        </div>
        <div className="dash-white-card">
          <div className="dash-wc-icon purple"><Users size={20} /></div>
          <div className="dash-wc-label">Pelanggan Baru</div>
          <div className="dash-wc-value">+8 hari ini</div>
        </div>
      </div>

      {/* Aksi Cepat */}
      <div className="dash-section" style={{ paddingBottom: '0' }}>
        <div className="dash-white-card" style={{ padding: '20px 16px' }}>
          <div className="dash-section-title" style={{ marginTop: 0, marginBottom: '16px' }}>Aksi Cepat</div>
          <div className="quick-actions-scroll">
            <div className="quick-action-item" onClick={() => navigate('/kasir')}>
              <div className="qa-icon-wrapper primary"><Plus size={28} /></div>
              <div className="qa-label">Catat<br />Penjualan</div>
            </div>
            <div className="quick-action-item" onClick={() => navigate('/pesanan-wa')}>
              <div className="qa-icon-wrapper wa">
                <MessageCircle size={28} />
                <div className="qa-badge">2</div>
              </div>
              <div className="qa-label">Pesanan<br />WhatsApp</div>
            </div>
            <div className="quick-action-item" onClick={() => navigate('/stok', { state: { openAddModal: true } })}>
              <div className="qa-icon-wrapper blue-light"><Package size={28} /></div>
              <div className="qa-label">Tambah<br />Produk</div>
            </div>
            <div className="quick-action-item" onClick={() => navigate('/stok-kritis')}>
              <div className="qa-icon-wrapper orange-light"><RefreshCw size={28} /></div>
              <div className="qa-label">Update<br />Stok</div>
            </div>
            <div className="quick-action-item" onClick={() => navigate('/sales')}>
              <div className="qa-icon-wrapper purple-light"><BarChart2 size={28} /></div>
              <div className="qa-label">Laporan<br />Keuangan</div>
            </div>
          </div>
        </div>
      </div>

      {/* Tren Pendapatan */}
      <div className="dash-section" onClick={() => navigate('/sales')} style={{ cursor: 'pointer' }}>
        <div className="chart-card">
          <div className="chart-header">
            <div>
              <div className="chart-title">Tren Pendapatan</div>
              <div className="chart-subtitle">7 hari terakhir</div>
            </div>
            <div className="chart-pill" style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              Mingguan <BarChart2 size={12} style={{ marginLeft: 2 }} />
            </div>
          </div>

          {/* SVG Line Chart — sama persis dengan Sales.jsx */}
          <div style={{ height: 140, position: 'relative', margin: '8px 0 4px' }}>
            {(() => {
              const maxVal = getMaxValue(weeklyData);
              const W = 300, H = 110;
              const points = weeklyData.map((d, i) => ({
                x: (i / (weeklyData.length - 1)) * W,
                y: H - (d.pendapatan / maxVal) * H * 0.9
              }));
              const pointsExp = weeklyData.map((d, i) => ({
                x: (i / (weeklyData.length - 1)) * W,
                y: H - (d.pengeluaran / maxVal) * H * 0.9
              }));
              const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
              const toArea = (pts) => `${toPath(pts)} L${W},${H} L0,${H} Z`;
              return (
                <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: '100%', overflow: 'visible' }} preserveAspectRatio="none">
                  <defs>
                    <linearGradient id="dashBlueFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(37,99,235,0.25)" />
                      <stop offset="100%" stopColor="rgba(37,99,235,0)" />
                    </linearGradient>
                    <linearGradient id="dashRedFill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="rgba(239,68,68,0.15)" />
                      <stop offset="100%" stopColor="rgba(239,68,68,0)" />
                    </linearGradient>
                  </defs>
                  {[0.25, 0.5, 0.75, 1].map(r => (
                    <line key={r} x1="0" y1={H * r} x2={W} y2={H * r} stroke="#F3F4F6" strokeWidth="1" />
                  ))}
                  <path d={toArea(pointsExp)} fill="url(#dashRedFill)" />
                  <path d={toPath(pointsExp)} fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="5,3" />
                  <path d={toArea(points)} fill="url(#dashBlueFill)" />
                  <path d={toPath(points)} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                  {points.map((p, i) => (
                    <circle key={i} cx={p.x} cy={p.y} r={i === points.length - 1 ? 5 : 3}
                      fill={i === points.length - 1 ? '#2563EB' : 'white'}
                      stroke="#2563EB" strokeWidth="2" />
                  ))}
                </svg>
              );
            })()}
          </div>

          {/* X-axis labels */}
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10, color: '#9CA3AF', padding: '0 2px', marginBottom: 12 }}>
            {weeklyData.map((d, i) => (
              <span key={i} style={{ color: i === weeklyData.length - 1 ? '#2563EB' : '#9CA3AF', fontWeight: i === weeklyData.length - 1 ? 700 : 400 }}>{d.short}</span>
            ))}
          </div>

          {/* Legend */}
          <div style={{ display: 'flex', gap: 16, borderTop: '1px solid #F3F4F6', paddingTop: 10 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6B7280' }}>
              <div style={{ width: 16, height: 3, background: '#2563EB', borderRadius: 2 }}></div> Pendapatan
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6B7280' }}>
              <div style={{ width: 16, height: 3, background: '#EF4444', borderRadius: 2 }}></div> Pengeluaran
            </div>
            <div style={{ flex: 1, textAlign: 'right', fontSize: 11, color: '#2563EB', fontWeight: 600 }}>Lihat detail →</div>
          </div>
        </div>
      </div>

      {/* Pesanan Terbaru */}
      <div className="dash-section" style={{ paddingTop: '0' }}>
        <div className="dash-section-title">
          Pesanan Terbaru
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/pesanan-wa'); }} className="dash-section-link">Lihat semua</a>
        </div>
        <div className="order-list">
          <div className="order-card">
            <div className="order-avatar">AP</div>
            <div className="order-info">
              <div className="order-name">Andi Pratama</div>
              <div className="order-desc">Nasi Goreng x2 · 5 menit lalu</div>
            </div>
            <div className="order-right">
              <div className="order-price">Rp 50.000</div>
              <div className="order-badge baru">Baru</div>
            </div>
          </div>
          <div className="order-card">
            <div className="order-avatar" style={{ background: '#F5F3FF', color: '#8B5CF6' }}>SA</div>
            <div className="order-info">
              <div className="order-name">Siti Aminah</div>
              <div className="order-desc">Es Teh Manis x3 · 12 menit lalu</div>
            </div>
            <div className="order-right">
              <div className="order-price">Rp 21.000</div>
              <div className="order-badge diproses">Diproses</div>
            </div>
          </div>
          <div className="order-card">
            <div className="order-avatar" style={{ background: '#EFF6FF', color: '#2563EB' }}>BS</div>
            <div className="order-info">
              <div className="order-name">Budi Santoso</div>
              <div className="order-desc">Ayam Geprek x1 · 1 jam lalu</div>
            </div>
            <div className="order-right">
              <div className="order-price">Rp 22.000</div>
              <div className="order-badge selesai">Selesai</div>
            </div>
          </div>
        </div>
      </div>

      {/* Stok Kritis */}
      <div className="dash-section" style={{ paddingTop: '0' }}>
        <div className="dash-section-title" style={{ color: '#D97706' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertTriangle size={18} /> Stok Kritis
          </div>
          <a href="#" onClick={(e) => { e.preventDefault(); navigate('/stok-kritis'); }} className="dash-section-link" style={{ color: '#D97706' }}>Lihat semua</a>
        </div>
        <div className="stock-card">
          <div className="stock-left">
            <div className="stock-icon-box"><Package size={20} /></div>
            <div>
              <div className="stock-name">Beras Premium 5kg</div>
              <div className="stock-desc">Tersisa 2 pcs</div>
            </div>
          </div>
          <button className="btn-restock">Restock</button>
        </div>
        <div className="stock-card">
          <div className="stock-left">
            <div className="stock-icon-box"><Package size={20} /></div>
            <div>
              <div className="stock-name">Minyak Goreng 1L</div>
              <div className="stock-desc">Tersisa 3 pcs</div>
            </div>
          </div>
          <button className="btn-restock">Restock</button>
        </div>
      </div>
      <NaviBotWidget />
      <BottomNav />
    </div>
  );
}
