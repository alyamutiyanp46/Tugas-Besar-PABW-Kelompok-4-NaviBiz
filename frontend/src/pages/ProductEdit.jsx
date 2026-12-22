import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Edit3 } from 'lucide-react';
import api from '../services/api.js';
import { dummyProducts } from '../data/revenueData.js';

export default function ProductEdit() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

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
          icon: p.icon || '📦',
          image_path: p.image_path || '',
          desc: ''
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
          icon: p.icon || '📦',
          image_path: p.image_path || '',
          desc: p.description || ''
        });
        setLoading(false);
      })
      .catch(err => {
        alert('Gagal memuat produk');
        navigate('/stok');
      });
  }, [id, navigate]);

  if (loading || !data) return <div style={{ padding: 24 }}>Memuat...</div>;

  const marginVal = data.price - data.cost;
  const marginPct = data.cost > 0 ? Math.round((marginVal / data.cost) * 100) : 0;

  return (
    <div className="phone-shell" style={{ backgroundColor: '#E2E8F0', minHeight: '100vh', position: 'relative' }}>
      <div style={{ padding: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'white' }}>
        <button className="pd-header-btn" onClick={() => navigate(`/product/${id}`)} style={{ background: '#F1F5F9' }}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 16, fontWeight: 700, color: '#111827' }}>Edit Produk</div>
          <div style={{ fontSize: 11, color: '#6B7280' }}>Perubahan disimpan ke daftar produk</div>
        </div>
        <button className="pd-header-btn" style={{ background: '#EFF6FF' }}>
          <Edit3 size={18} color="#2563EB" />
        </button>
      </div>

      <div style={{ padding: '24px 24px 120px' }}>
        <label className="stok-form-label">Foto Produk (opsional)</label>
        <input 
          type="file" 
          accept="image/*"
          className="stok-input" 
          style={{ background: 'white', color: '#111827', padding: '10px' }}
          onChange={e => setData({...data, image_file: e.target.files[0]})}
        />

        <label className="stok-form-label">Nama Produk <span>*</span></label>
        <input 
          type="text" 
          className="stok-input" 
          style={{ background: 'white', fontWeight: 600, color: '#111827' }}
          value={data.name}
          onChange={e => setData({...data, name: e.target.value})}
        />

        <div className="stok-form-label">Kategori</div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
          {['Makanan', 'Minuman', 'Sembako', 'Snack', 'Bumbu', 'Kebutuhan Rumah', 'Lainnya'].map(cat => (
            <div 
              key={cat} 
              className={`stok-category-pill ${data.category === cat ? 'active' : ''}`}
              onClick={() => setData({...data, category: cat})}
            >{cat}</div>
          ))}
        </div>

        <div className="stok-input-row">
          <div>
            <label className="stok-form-label">Harga Jual <span>*</span></label>
            <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
              <input type="number" className="stok-input" style={{ paddingLeft: 44, background: 'white', fontWeight: 500, marginBottom: 0 }} value={data.price} onChange={e => setData({...data, price: Number(e.target.value)})} />
            </div>
          </div>
          <div>
            <label className="stok-form-label">Harga Modal</label>
            <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
              <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
              <input type="number" className="stok-input" style={{ paddingLeft: 44, background: 'white', fontWeight: 500, marginBottom: 0 }} value={data.cost} onChange={e => setData({...data, cost: Number(e.target.value)})} />
            </div>
          </div>
        </div>

        <div className="pd-margin-card">
          <div>
            <div className="pd-margin-label">Margin per produk</div>
            <div className="pd-margin-val">Rp {marginVal.toLocaleString('id-ID')}</div>
          </div>
          <div style={{ textAlign: 'right' }}>
            <div className="pd-margin-label">Persentase</div>
            <div className="pd-margin-pct">{marginPct}%</div>
          </div>
        </div>

        <div className="stok-input-row">
          <div>
            <label className="stok-form-label">Stok Saat Ini</label>
            <input type="number" className="stok-input" style={{ background: 'white', fontWeight: 500 }} value={data.stock} onChange={e => setData({...data, stock: Number(e.target.value)})} />
          </div>
          <div>
            <label className="stok-form-label">Kode SKU</label>
            <input type="text" className="stok-input" style={{ background: 'white', fontWeight: 500 }} value={data.id} disabled />
          </div>
        </div>

        <label className="stok-form-label">Deskripsi Produk</label>
        <textarea 
          className="stok-input" 
          style={{ background: 'white', height: '100px', paddingTop: '12px', resize: 'none' }}
          value={data.desc}
          onChange={e => setData({...data, desc: e.target.value})}
        />
      </div>

      <div style={{ position: 'fixed', bottom: 0, left: 'max(0px, calc(50vw - 195px))', width: 'min(100vw, 390px)', background: 'white', padding: '16px 24px', borderTop: '1px solid #E5E7EB', zIndex: 50, display: 'flex', gap: '16px' }}>
        <button className="wa-btn-outline" style={{ flex: 1 }} onClick={() => navigate(`/product/${id}`)}>Batal</button>
        <button className="wa-btn-solid-blue" style={{ flex: 2 }} onClick={async () => {
          if (id && String(id).startsWith('mock-')) {
            alert('Produk contoh tidak dapat disimpan. Tambahkan produk asli terlebih dahulu.');
            return;
          }
          try {
            const formData = new FormData();
            formData.append('product_name', data.name);
            formData.append('price', data.price);
            formData.append('cost', data.cost);
            formData.append('stock', data.stock);
            formData.append('category_name', data.category);
            formData.append('icon', '📦');
            formData.append('description', data.desc);
            
            if (data.image_file) {
              formData.append('image', data.image_file);
            }

            await api.post(`/products/${id}`, formData, {
              headers: { 'Content-Type': 'multipart/form-data' }
            });
            navigate(`/product/${id}`);
          } catch (err) {
            alert('Gagal menyimpan perubahan');
          }
        }}>Simpan Perubahan</button>
      </div>
    </div>
  );
}
