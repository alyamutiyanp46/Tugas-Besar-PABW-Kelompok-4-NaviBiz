import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Star, MessageCircle, AlertCircle, CheckCircle } from 'lucide-react';
import { ordersService, initials } from '../services/orders.js';

export default function FeedbackPemilik() {
  const navigate = useNavigate();
  const [tab, setTab] = useState('ulasan');
  const [data, setData] = useState({ toko: null, rating: 0, totalUlasan: 0, ulasan: [], laporan: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [solutions, setSolutions] = useState({});
  const [processingId, setProcessingId] = useState('');
  const [actionError, setActionError] = useState('');

  const load = useCallback(async () => {
    try {
      const feedback = await ordersService.getFeedback();
      setData({
        toko: feedback.toko || null,
        rating: Number(feedback.rating || 0),
        totalUlasan: Number(feedback.totalUlasan || 0),
        ulasan: Array.isArray(feedback.ulasan) ? feedback.ulasan : [],
        laporan: Array.isArray(feedback.laporan) ? feedback.laporan : [],
      });
      setError('');
    } catch (err) {
      setError(err.message || 'Gagal memuat ulasan dan laporan.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { load(); }, [load]);

  const submitSolution = async (id) => {
    const solusi = (solutions[id] || '').trim();
    if (solusi.length < 3) {
      setActionError('Solusi minimal 3 karakter.');
      return;
    }
    setProcessingId(id);
    setActionError('');
    try {
      await ordersService.processReport(id, solusi);
      setSolutions((prev) => ({ ...prev, [id]: '' }));
      await load();
    } catch (err) {
      setActionError(err.message || 'Gagal mengirim solusi.');
    } finally {
      setProcessingId('');
    }
  };

  return (
    <div className="phone-shell incoming-page" style={{ paddingBottom: 40 }}>
      <header className="wa-header">
        <div className="wa-header-left">
          <button className="pos-back-btn" aria-label="Kembali" onClick={() => navigate(-1)}><ArrowLeft size={20} /></button>
          <div><div className="wa-header-title">Ulasan & Laporan</div><div className="wa-header-sub">Feedback pelanggan untuk toko Anda</div></div>
        </div>
        <MessageCircle size={20} color="#2563eb" />
      </header>

      <div style={{ display: 'flex', gap: 8, padding: '12px 16px' }}>
        {[
          { id: 'ulasan', label: `Ulasan (${data.ulasan.length})` },
          { id: 'laporan', label: `Laporan (${data.laporan.length})` },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            className={'wa-filter-pill' + (tab === item.id ? ' active' : '')}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      {loading && <p style={{ padding: '16px 24px' }}>Memuat feedback…</p>}
      {!loading && error && <p role="alert" style={{ padding: '16px 24px', color: '#b91c1c' }}>{error}</p>}

      {!loading && !error && tab === 'ulasan' && (
        <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
          <section className="wa-dcard" style={{ margin: 0 }}>
            <div className="wa-dcard-title">RINGKASAN TOKO</div>
            <div style={{ fontSize: 28, fontWeight: 800, color: '#111827', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Star size={24} fill="#f59e0b" color="#f59e0b" /> {data.rating.toFixed(1)}
            </div>
            <div style={{ fontSize: 13, color: '#6b7280' }}>{data.totalUlasan} ulasan pelanggan</div>
          </section>
          {data.ulasan.length === 0 && <p style={{ color: '#9ca3af', textAlign: 'center', padding: 24 }}>Belum ada ulasan dari pelanggan.</p>}
          {data.ulasan.map((ulasan) => (
            <section className="wa-dcard" style={{ margin: 0 }} key={ulasan.id}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <div className="wa-avatar teal">{initials(ulasan.authorName || 'P')}</div>
                <div style={{ flex: 1 }}>
                  <div className="wa-cust-name">{ulasan.authorName || 'Pelanggan'}</div>
                  <div style={{ color: '#f59e0b', fontSize: 12 }}>{'★'.repeat(Number(ulasan.rating) || 0)}{'☆'.repeat(Math.max(0, 5 - (Number(ulasan.rating) || 0)))}</div>
                </div>
                <span className="wa-time">{ulasan.timeAgo || (ulasan.createdAt ? new Date(ulasan.createdAt).toLocaleDateString('id-ID') : '')}</span>
              </div>
              <p style={{ margin: 0, fontSize: 14, color: '#374151', lineHeight: 1.5 }}>{ulasan.body || '-'}</p>
            </section>
          ))}
        </div>
      )}

      {!loading && !error && tab === 'laporan' && (
        <div style={{ padding: '0 16px', display: 'grid', gap: 12 }}>
          {actionError && <p role="alert" style={{ color: '#b91c1c', margin: 0 }}>{actionError}</p>}
          {data.laporan.length === 0 && <p style={{ color: '#9ca3af', textAlign: 'center', padding: 24 }}>Belum ada laporan masalah dari pelanggan.</p>}
          {data.laporan.map((laporan) => (
            <section className="wa-dcard" style={{ margin: 0 }} key={laporan.id}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <div className="wa-dcard-title" style={{ margin: 0 }}><AlertCircle size={14} style={{ verticalAlign: -2 }} /> LAPORAN PESANAN</div>
                <span className={'wa-badge ' + (laporan.status === 'selesai' ? 'selesai' : 'diproses')}>{laporan.status === 'selesai' ? 'Selesai' : 'Diproses'}</span>
              </div>
              <p style={{ margin: '0 0 8px', fontSize: 14, color: '#374151' }}><strong>Pesanan:</strong> {laporan.pesananId}</p>
              <p style={{ margin: '0 0 12px', fontSize: 14, color: '#374151', lineHeight: 1.5 }}>{laporan.uraian}</p>
              {laporan.status === 'selesai' ? (
                <div style={{ background: '#ecfdf5', borderRadius: 10, padding: 10, fontSize: 13, color: '#065f46' }}>
                  <CheckCircle size={14} style={{ verticalAlign: -2 }} /> Solusi: {laporan.solusi || '-'}
                </div>
              ) : (
                <>
                  <textarea
                    placeholder="Tulis solusi untuk pelanggan..."
                    value={solutions[laporan.id] || ''}
                    onChange={(e) => setSolutions((prev) => ({ ...prev, [laporan.id]: e.target.value }))}
                    style={{ width: '100%', minHeight: 72, border: '1px solid #e5e7eb', borderRadius: 10, padding: 10, fontSize: 14, boxSizing: 'border-box' }}
                  />
                  <button
                    type="button"
                    className="wa-btn-solid-blue"
                    style={{ width: '100%', marginTop: 8 }}
                    disabled={processingId === laporan.id}
                    onClick={() => submitSolution(laporan.id)}
                  >
                    {processingId === laporan.id ? 'Mengirim…' : 'Kirim Solusi'}
                  </button>
                </>
              )}
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
