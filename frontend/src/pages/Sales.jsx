import React, { useState, useEffect, useCallback } from 'react';
import { Plus, Download, ArrowUp, TrendingUp, TrendingDown, X, Trash2, RefreshCw } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import api from '../services/api.js';
import { weeklyData, dailyData, monthlyData, getMaxValue, formatRupiah, fallbackTotals, dummyTransactions } from '../data/revenueData.js';

// ── Fallback static data ──────────────────────────────────────
const FALLBACK = { Harian: dailyData, Mingguan: weeklyData, Bulanan: monthlyData };

const PERIOD_MAP = { Harian: 'daily', Mingguan: 'weekly', Bulanan: 'monthly' };

// ── Kategori options ──────────────────────────────────────────
const CATEGORIES_IN  = ['Penjualan', 'Jasa', 'Komisi', 'Lainnya'];
const CATEGORIES_OUT = ['Bahan Baku', 'Gaji', 'Sewa', 'Operasional', 'Lainnya'];

export default function Sales() {
  const [segment, setSegment] = useState('Mingguan');
  const [showModal, setShowModal]   = useState(false);
  const [modalType, setModalType]   = useState('in');
  const [kategori, setKategori]     = useState('Penjualan');
  const [amount, setAmount]         = useState('');
  const [tanggal, setTanggal]       = useState(new Date().toISOString().split('T')[0]);
  const [keterangan, setKeterangan] = useState('');
  const [saving, setSaving]         = useState(false);

  const [transactions, setTransactions]   = useState([]);
  const [chartData, setChartData]         = useState(weeklyData);
  const [totals, setTotals]               = useState(fallbackTotals['Mingguan']);
  const [loading, setLoading]             = useState(false);
  const [apiAvail, setApiAvail]           = useState(true);

  // ── Fetch chart + totals ──────────────────────────────────
  const fetchChart = useCallback(async (seg) => {
    setLoading(true);
    try {
      const period = PERIOD_MAP[seg];
      const res = await api.get(`/transactions/chart?period=${period}`);
      const apiTotals = res.data?.data?.totals;
      const apiChart  = res.data?.data?.chart;

      if (apiTotals) {
        // Merge real and dummy data
        const mergedTotals = {
          total_income: apiTotals.total_income + fallbackTotals[seg].total_income,
          total_expense: apiTotals.total_expense + fallbackTotals[seg].total_expense,
          total_profit: apiTotals.total_profit + fallbackTotals[seg].total_profit,
        };

        let mergedChart = FALLBACK[seg].map((fb, i) => {
           const real = apiChart && apiChart[i] ? apiChart[i] : { pendapatan: 0, pengeluaran: 0 };
           return {
             ...fb,
             pendapatan: fb.pendapatan + real.pendapatan,
             pengeluaran: fb.pengeluaran + real.pengeluaran
           };
        });

        setChartData(mergedChart);
        setTotals(mergedTotals);
        setApiAvail(true);
      } else {
        // No real data yet — use static fallback
        setChartData(FALLBACK[seg]);
        setTotals(fallbackTotals[seg]);
      }
    } catch {
      setApiAvail(false);
      setChartData(FALLBACK[seg]);
      setTotals(fallbackTotals[seg]);
    } finally {
      setLoading(false);
    }
  }, []);

  // ── Fetch transaction list ────────────────────────────────
  const fetchList = useCallback(async () => {
    try {
      const res = await api.get('/transactions');
      const realData = res.data?.data || [];
      setTransactions([...realData, ...dummyTransactions]);
    } catch {
      setTransactions(dummyTransactions);
    }
  }, []);

  useEffect(() => {
    fetchChart(segment);
    fetchList();
  }, [segment, fetchChart, fetchList]);

  // ── Modal helpers ─────────────────────────────────────────
  const openModal = () => {
    setAmount('');
    setKategori('Penjualan');
    setTanggal(new Date().toISOString().split('T')[0]);
    setKeterangan('');
    setModalType('in');
    setShowModal(true);
  };

  // ── Save transaction ──────────────────────────────────────
  const handleSave = async () => {
    if (!amount || parseFloat(amount) <= 0) return alert('Jumlah harus lebih dari 0.');
    setSaving(true);
    try {
      await api.post('/transactions', {
        type:             modalType === 'in' ? 'income' : 'expense',
        amount:           parseFloat(amount),
        category:         kategori,
        description:      keterangan,
        transaction_date: tanggal,
      });
      setShowModal(false);
      await fetchList();
      await fetchChart(segment);
    } catch (err) {
      alert((err.response?.data?.message) || `Error: ${err.message || String(err)}`);
    } finally {
      setSaving(false);
    }
  };

  // ── Delete transaction ────────────────────────────────────
  const handleDelete = async (id) => {
    if (!window.confirm('Hapus transaksi ini?')) return;
    try {
      await api.delete(`/transactions/${id}`);
      await fetchList();
      await fetchChart(segment);
    } catch { alert('Gagal menghapus.'); }
  };

  // ── Chart SVG helpers ─────────────────────────────────────
  const W = 300, H = 120, PAD_TOP = 10;
  const maxVal = getMaxValue(chartData);

  const buildPoints = (key) => chartData.map((d, i) => ({
    x: (i / Math.max(chartData.length - 1, 1)) * W,
    y: PAD_TOP + (H - PAD_TOP) - (d[key] / (maxVal || 1)) * (H - PAD_TOP) * 0.9
  }));

  const toPath = (pts) => pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  const toArea = (pts) => `${toPath(pts)} L${W},${H} L0,${H} Z`;

  const incomePoints = buildPoints('pendapatan');
  const expPoints    = buildPoints('pengeluaran');

  return (
    <div className="phone-shell lap-bg">
      {/* ── Header ── */}
      <div className="lap-header">
        <div>
          <div className="lap-title">Laporan Keuangan</div>
          <div className="lap-subtitle">Periode: {segment}</div>
        </div>
        <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
          {loading && <RefreshCw size={16} color="#2563EB" style={{ animation: 'spin 1s linear infinite' }} />}
          <button className="lap-btn-blue" onClick={openModal}><Plus size={20} /></button>
        </div>
      </div>

      {/* ── Segment tabs ── */}
      <div className="lap-segment-wrapper">
        {['Harian', 'Mingguan', 'Bulanan'].map(seg => (
          <button
            key={seg}
            className={`lap-segment-btn ${segment === seg ? 'active' : ''}`}
            onClick={() => setSegment(seg)}
          >{seg}</button>
        ))}
      </div>

      {/* ── Summary cards ── */}
      <div className="lap-summary-wrapper">
        <div className="lap-summary-card">
          <div className="lap-sum-title">Pendapatan</div>
          <div className="lap-sum-amount" style={{ color: '#10B981' }}>{formatRupiah(totals.total_income)}</div>
          <div className="lap-sum-trend green"><ArrowUp size={12} /> 12%</div>
        </div>
        <div className="lap-summary-card">
          <div className="lap-sum-title">Pengeluaran</div>
          <div className="lap-sum-amount" style={{ color: '#EF4444' }}>{formatRupiah(totals.total_expense)}</div>
          <div className="lap-sum-trend red"><ArrowUp size={12} /> 5%</div>
        </div>
        <div className="lap-summary-card">
          <div className="lap-sum-title">Laba Bersih</div>
          <div className="lap-sum-amount" style={{ color: '#2563EB' }}>{formatRupiah(totals.total_profit)}</div>
          <div className="lap-sum-trend green"><ArrowUp size={12} /> 18%</div>
        </div>
      </div>

      {/* ── Chart card ── */}
      <div className="lap-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 16 }}>
          <div>
            <div className="lap-card-title">Tren Keuangan</div>
            <div className="lap-card-sub">Pendapatan vs Pengeluaran</div>
          </div>
          <div className="lap-pill">{segment}</div>
        </div>

        <div style={{ position: 'relative', margin: '20px 0 30px', overflow: 'visible' }}>
          <svg viewBox={`0 0 ${W} ${H}`} style={{ width: '100%', height: 160, overflow: 'visible', display: 'block' }} preserveAspectRatio="none">
            <defs>
              <linearGradient id="salesBlueFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(37,99,235,0.25)" />
                <stop offset="100%" stopColor="rgba(37,99,235,0)" />
              </linearGradient>
              <linearGradient id="salesRedFill" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="rgba(239,68,68,0.2)" />
                <stop offset="100%" stopColor="rgba(239,68,68,0)" />
              </linearGradient>
            </defs>
            {[0.25, 0.5, 0.75, 1].map(r => (
              <line key={r} x1="0" y1={H * r} x2={W} y2={H * r} stroke="#F3F4F6" strokeWidth="1" />
            ))}
            <path d={toArea(expPoints)} fill="url(#salesRedFill)" />
            <path d={toPath(expPoints)} fill="none" stroke="#EF4444" strokeWidth="2" strokeDasharray="5,3" />
            <path d={toArea(incomePoints)} fill="url(#salesBlueFill)" />
            <path d={toPath(incomePoints)} fill="none" stroke="#2563EB" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
            {incomePoints.map((p, i) => (
              <circle key={i} cx={p.x} cy={p.y} r={i === incomePoints.length - 1 ? 5 : 3}
                fill={i === incomePoints.length - 1 ? '#2563EB' : 'white'}
                stroke="#2563EB" strokeWidth="2" />
            ))}
          </svg>
          <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 12, fontSize: 10, color: '#9CA3AF' }}>
            {chartData.map((d, i) => (
              <span key={i} style={{ color: i === chartData.length - 1 ? '#2563EB' : '#9CA3AF', fontWeight: i === chartData.length - 1 ? 700 : 400 }}>{d.short}</span>
            ))}
          </div>
          <div style={{ display: 'flex', gap: 16, marginTop: 16 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6B7280' }}>
              <div style={{ width: 12, height: 3, background: '#2563EB', borderRadius: 2 }}></div> Pendapatan
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 11, color: '#6B7280' }}>
              <div style={{ width: 12, height: 3, background: '#EF4444', borderRadius: 2 }}></div> Pengeluaran
            </div>
          </div>
        </div>
      </div>

      {/* ── Transaction list ── */}
      <div className="lap-card" style={{ marginBottom: 100 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 12 }}>
          <div className="lap-card-title">Transaksi Manual</div>
          <div style={{ fontSize: 12, color: '#9CA3AF' }}>{transactions.length} entri</div>
        </div>

        {transactions.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '24px 0', color: '#9CA3AF', fontSize: 13 }}>
            Belum ada transaksi.<br />Klik + untuk menambahkan.
          </div>
        ) : (
          <div>
            {transactions.slice(0, 20).map(tx => (
              <div className="lap-tx-item" key={tx.id}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center', flex: 1 }}>
                  <div className={`lap-tx-icon ${tx.type === 'income' ? 'green' : 'red'}`}>
                    {tx.type === 'income' ? <TrendingUp size={20} /> : <TrendingDown size={20} />}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div className="lap-tx-name">{tx.description || tx.category}</div>
                    <div className="lap-tx-sub">
                      {tx.category} · {tx.transaction_date}
                      {String(tx.id).startsWith('d') && (
                        <span style={{ marginLeft: 6, fontSize: 10, color: '#9CA3AF', background: '#F3F4F6', borderRadius: 4, padding: '1px 5px' }}>contoh</span>
                      )}
                    </div>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                  <div className={`lap-tx-amount ${tx.type === 'income' ? 'green' : 'red'}`}>
                    {tx.type === 'income' ? '+' : '-'}{formatRupiah(parseFloat(tx.amount))}
                  </div>
                  {!String(tx.id).startsWith('d') && (
                    <button
                      onClick={() => handleDelete(tx.id)}
                      style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 4, color: '#EF4444' }}
                    >
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

        )}

        <div style={{ marginTop: 24 }}>
          <button className="lap-btn-add" onClick={openModal}>
            <Plus size={18} /> Tambah Transaksi Manual
          </button>
        </div>
      </div>

      {/* ── Modal ── */}
      {showModal && (
        <div className="sheet-overlay" onClick={() => setShowModal(false)} style={{ alignItems: 'flex-end', zIndex: 100 }}>
          <div className="stok-bottom-sheet" style={{ maxHeight: '90vh', padding: 24, paddingBottom: 48 }} onClick={e => e.stopPropagation()}>
            <div style={{ width: 40, height: 4, background: '#E5E7EB', borderRadius: 2, margin: '0 auto 20px' }}></div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
              <div style={{ fontSize: 18, fontWeight: 800, color: '#111827' }}>Tambah Transaksi</div>
              <button className="sk-header-btn" onClick={() => setShowModal(false)}>
                <X size={20} color="#6B7280" />
              </button>
            </div>

            {/* Type switch */}
            <div className="lap-type-switch">
              <button
                className={`lap-type-btn ${modalType === 'in' ? 'green' : 'inactive'}`}
                onClick={() => { setModalType('in'); setKategori('Penjualan'); }}
              >
                <TrendingUp size={18} /> Pemasukan
              </button>
              <button
                className={`lap-type-btn ${modalType === 'out' ? 'red' : 'inactive'}`}
                style={{ background: modalType === 'out' ? '#EF4444' : 'transparent', color: modalType === 'out' ? 'white' : '#6B7280' }}
                onClick={() => { setModalType('out'); setKategori('Bahan Baku'); }}
              >
                <TrendingDown size={18} /> Pengeluaran
              </button>
            </div>

            {/* Amount */}
            <label className="stok-form-label">Jumlah (Rp)</label>
            <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
              <input
                type="number"
                className="stok-input"
                style={{ paddingLeft: 44, marginBottom: 0 }}
                placeholder="0"
                value={amount}
                onChange={e => setAmount(e.target.value)}
              />
            </div>

            {/* Category */}
            <div className="stok-form-label">Kategori</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {(modalType === 'in' ? CATEGORIES_IN : CATEGORIES_OUT).map(cat => (
                <div
                  key={cat}
                  className={`stok-category-pill ${kategori === cat ? 'active' : ''}`}
                  onClick={() => setKategori(cat)}
                >{cat}</div>
              ))}
            </div>

            {/* Date */}
            <label className="stok-form-label">Tanggal</label>
            <input
              type="date"
              className="stok-input"
              style={{ marginBottom: 20 }}
              value={tanggal}
              onChange={e => setTanggal(e.target.value)}
            />

            {/* Note */}
            <label className="stok-form-label">Keterangan (opsional)</label>
            <input
              type="text"
              className="stok-input"
              placeholder="cth: Penjualan nasi goreng hari ini"
              style={{ marginBottom: 32 }}
              value={keterangan}
              onChange={e => setKeterangan(e.target.value)}
            />

            <div style={{ display: 'flex', gap: 12 }}>
              <button className="sk-btn-orange-outline" onClick={() => setShowModal(false)}>Batal</button>
              <button className="lap-btn-green" onClick={handleSave} disabled={saving}>
                {saving ? 'Menyimpan...' : 'Simpan'}
              </button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
