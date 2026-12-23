import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit2, Package, Trash2 } from 'lucide-react';
import api from '../services/api.js';
import { dummyProducts } from '../data/revenueData.js';

export default function ProductDetail() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    if (id && String(id).startsWith('mock-')) {
      const p = dummyProducts.find(item => item.id === id);
      if (p) {
        setData({
          id: p.id,
          name: p.product_name,
          price: Number(p.price),
          cost: 0,
          stock: Number(p.stock),
          category: 'Lainnya',
          status: p.stock <= 5 ? 'Kritis' : (p.stock <= 15 ? 'Menipis' : 'Aman'),
          icon: p.icon || '📦',
          image_path: p.image_path,
          sold: 0,
          revenue: '0',
          rating: 0,
          reviews: 0,
          desc: '-',
          sku: p.id
        });
        setLoading(false);
        return;
      }
    }

    api.get(`/products/${id}`)
      .then(res => {
        const p = res.data.data;
        setData({
          id: p.id,
          name: p.product_name,
          price: Number(p.price),
          cost: p.cost ? Number(p.cost) : 0,
          stock: Number(p.stock),
          category: p.category_name || 'Lainnya',
          status: p.stock <= 5 ? 'Kritis' : (p.stock <= 15 ? 'Menipis' : 'Aman'),
          icon: p.icon || '📦',
          image_path: p.image_path,
          sold: 0,
          revenue: '0',
          rating: 0,
          reviews: 0,
          desc: p.description || '-',
          sku: p.sku || p.id
        });
        setLoading(false);
      })
      .catch(err => {
        alert('Gagal memuat produk');
        navigate('/stok');
      });
  }, [id, navigate]);

  const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `http://localhost:8080/TUBES_WEBPRO_ALYA_Gabungan/application/uploads/${path}`;
  };

  if (loading || !data) return <div style={{ padding: 24 }}>Memuat...</div>;

  const marginVal = data.price - data.cost;
  const marginPct = data.cost > 0 ? Math.round((marginVal / data.cost) * 100) : 100;

  return (
    <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', position: 'relative' }}>
      
      {/* NAVBAR */}
      <div style={{ padding: '16px 24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white', position: 'sticky', top: 0, zIndex: 100, borderBottom: '1px solid #E5E7EB' }}>
        <button className="pd-header-btn" onClick={() => navigate('/stok')} style={{ background: '#F9FAFB', boxShadow: 'none' }}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
        <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Detail Produk</div>
        <button className="pd-header-btn" onClick={() => navigate(`/product/${id}/edit`)} style={{ background: '#F9FAFB', boxShadow: 'none' }}>
          <Edit2 size={18} color="#4B5563" />
        </button>
      </div>

      <div className="pd-hero" style={{ height: '220px', borderRadius: '0 0 32px 32px', overflow: 'hidden', padding: 0 }}>
        {data.image_path ? (
          <img src={getImageUrl(data.image_path)} alt={data.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        ) : (
          <div className="pd-hero-img" style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{data.icon}</div>
        )}
      </div>

      <div style={{ padding: '0 24px 120px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
          <div>
            <div className="stok-badge aman" style={{ display: 'inline-block', marginBottom: 12 }}>{data.category}</div>
            <div className="pd-title">{data.name}</div>
            <div className="pd-price">Rp {data.price.toLocaleString('id-ID')}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="stok-badge aman" style={{ marginBottom: 12 }}>Stok {data.status}</div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#111827' }}>{data.stock}</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>tersisa</div>
          </div>
        </div>

        <div className="pd-stats-grid">
          <div className="pd-stat-card">
            <div className="pd-stat-label">Terjual</div>
            <div className="pd-stat-val">{data.sold}</div>
            <div className="pd-stat-sub">bulan ini</div>
          </div>
          <div className="pd-stat-card">
            <div className="pd-stat-label">Pendapatan</div>
            <div className="pd-stat-val">Rp {data.revenue}</div>
            <div className="pd-stat-sub">bulan ini</div>
          </div>
          <div className="pd-stat-card">
            <div className="pd-stat-label">Rating</div>
            <div className="pd-stat-val">{data.rating}</div>
            <div className="pd-stat-sub">{data.reviews} ulasan</div>
          </div>
        </div>

        <div className="pd-card">
          <div className="pd-card-title">Info Harga</div>
          <div className="pd-info-grid">
            <div className="pd-info-item">
              <div className="pd-info-item-label">Harga Jual</div>
              <div className="pd-info-item-val">Rp {data.price.toLocaleString('id-ID')}</div>
            </div>
            <div className="pd-info-item">
              <div className="pd-info-item-label">Modal</div>
              <div className="pd-info-item-val">Rp {data.cost.toLocaleString('id-ID')}</div>
            </div>
            <div className="pd-info-item" style={{ textAlign: 'right' }}>
              <div className="pd-info-item-label">Margin</div>
              <div className="pd-info-item-val green">{marginPct}%</div>
            </div>
          </div>
          <div className="pd-progress-bg">
            <div className="pd-progress-fill" style={{ width: `${marginPct}%` }}></div>
          </div>
        </div>

        <div className="pd-card">
          <div className="pd-card-title">Deskripsi</div>
          <div className="pd-desc-text">{data.desc}</div>
          <div className="pd-meta-row">
            <div>SKU: <span>{data.id}</span></div>
            <div>Modal: <span>Rp {data.cost.toLocaleString('id-ID')}</span></div>
          </div>
        </div>
      </div>

      <div className="pd-bottom-actions" style={{ position: 'fixed', bottom: 0, left: 'max(0px, calc(50vw - 195px))', width: 'min(100vw, 390px)', borderTop: '1px solid #E5E7EB', zIndex: 50, display: 'flex', gap: '12px', padding: '16px 24px', background: 'white' }}>
        <button className="wa-btn-solid-blue" style={{ flex: 1.5 }} onClick={() => navigate(`/product/${id}/edit`)}><Package size={18} /> Restock</button>
        <button className="wa-btn-outline" style={{ flex: 1 }} onClick={() => navigate(`/product/${id}/edit`)}><Edit2 size={18} /> Edit</button>
        <button className="wa-btn-solid-red" style={{ flex: 1 }} onClick={() => setShowDeleteModal(true)}><Trash2 size={18} /> Hapus</button>
      </div>

      {showDeleteModal && (
        <div className="sheet-overlay" style={{ alignItems: 'center', justifyContent: 'center', zIndex: 100 }}>
          <div className="red-modal" style={{ width: 'min(90vw, 340px)' }}>
            <div className="red-modal-header" style={{ textAlign: 'center' }}>
              <div className="red-modal-icon" style={{ margin: '0 auto 16px' }}>
                <Trash2 size={32} color="white" />
              </div>
              <div className="red-modal-title" style={{ color: 'white', marginBottom: 4 }}>Hapus Produk?</div>
              <div className="red-modal-sub" style={{ color: '#FEE2E2' }}>Tindakan ini tidak dapat dibatalkan</div>
            </div>
            <div className="red-modal-body">
              <div style={{ background: '#FEF2F2', padding: 12, borderRadius: 12, display: 'flex', gap: 12, alignItems: 'center', marginBottom: 20 }}>
                <div style={{ fontSize: 24 }}>{data.icon}</div>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, color: '#111827' }}>{data.name}</div>
                  <div style={{ fontSize: 12, color: '#6B7280' }}>{data.category} · Stok: {data.stock} · {data.id}</div>
                </div>
              </div>

              <div className="red-modal-list">
                <div className="red-modal-item"><div className="red-modal-item-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>!</div> Data produk akan dihapus permanen</div>
                <div className="red-modal-item"><div className="red-modal-item-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>!</div> Riwayat penjualan tetap tersimpan</div>
                <div className="red-modal-item"><div className="red-modal-item-icon" style={{ background: '#FEE2E2', color: '#EF4444' }}>!</div> Stok yang tersisa tidak dapat dikembalikan</div>
              </div>
              <div className="red-modal-actions">
                <button className="wa-btn-outline" onClick={() => setShowDeleteModal(false)}>Batal</button>
                <button className="wa-btn-solid-red" onClick={async () => {
                  if (id && String(id).startsWith('mock-')) {
                    alert('Produk contoh tidak dapat dihapus.');
                    setShowDeleteModal(false);
                    return;
                  }
                  try {
                    await api.delete(`/products/${id}`);
                    setShowDeleteModal(false);
                    navigate('/stok');
                  } catch (err) {
                    alert('Gagal menghapus produk');
                  }
                }}>
                  <Trash2 size={18} /> Hapus Produk
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
