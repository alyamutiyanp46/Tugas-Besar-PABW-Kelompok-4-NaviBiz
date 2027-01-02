import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { Search, Plus, X, AlertTriangle } from 'lucide-react';
import BottomNav from '../components/BottomNav';
import api, { getImageUrl } from '../services/api.js';

// Helper for UI emoji placeholders based on name
const getEmoji = (name) => {
  if (!name) return '📦';
  const n = name.toLowerCase();
  if (n.includes('nasi') || n.includes('mie')) return '🍛';
  if (n.includes('ayam')) return '🍗';
  if (n.includes('teh') || n.includes('kopi') || n.includes('minum')) return '🥤';
  if (n.includes('snack') || n.includes('keripik')) return '🍟';
  if (n.includes('beras')) return '🍚';
  if (n.includes('minyak')) return '🛢️';
  return '📦';
};

export default function Stok() {
  const navigate = useNavigate();
  const location = useLocation();
  const [filter, setFilter] = useState('Semua');
  const [showAddModal, setShowAddModal] = useState(false);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [addError, setAddError] = useState('');
  const [loadError, setLoadError] = useState('');
  const [newProduct, setNewProduct] = useState({ name: '', icon: '🥛', category: 'Minuman', price: '', cost: '', stock: '', sku: '' });

  const [products, setProducts] = useState([]);

  useEffect(() => {
    if (location.state?.openAddModal) {
      setShowAddModal(true);
      // Clear state to avoid reopening on reload
      window.history.replaceState({}, document.title);
    }
    
    setLoading(true);
    setLoadError('');
    api.get('/products')
      .then((res) => {
        const mapped = (res.data?.data || []).map(p => {
          let status = 'Aman';
          if (Number(p.stock) <= 5) status = 'Kritis';
          else if (Number(p.stock) <= 15) status = 'Menipis';
          return { ...p, status };
        });
        setProducts(mapped);
      })
      .catch((error) => { setProducts([]); setLoadError(error.response?.data?.message || 'Produk gagal dimuat dari server.'); })
      .finally(() => setLoading(false));
  }, [location]);

  const filteredProducts = products.filter(p => (filter === 'Semua' || p.status === filter)
    && String(p.product_name || '').toLowerCase().includes(search.toLowerCase()));
  const lowStockCount = products.filter(p => Number(p.stock) <= 15).length;

  const getStatusColor = (status) => {
    if (status === 'Aman') return 'green';
    if (status === 'Menipis') return 'yellow';
    return 'red';
  };

  return (
    <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', paddingBottom: '80px', position: 'relative' }}>
      <div className="stok-header">
        <div>
          <div className="stok-header-title">Produk & Stok</div>
          <div className="stok-header-sub">{products.length} produk · {lowStockCount} perlu restock</div>
        </div>
        <div className="stok-alert-icon">
          <AlertTriangle size={24} />
          {lowStockCount > 0 && <div className="stok-alert-badge">{lowStockCount}</div>}
        </div>
      </div>

      <div className="stok-search-box">
        <div className="stok-search-input-wrapper">
          <Search size={20} className="stok-search-icon" />
          <input type="text" className="stok-search-input" placeholder="Cari produk..." value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
      </div>

      <div style={{ display: 'flex', gap: '8px', padding: '0 24px 16px', overflowX: 'auto', scrollbarWidth: 'none' }}>
        <button 
          onClick={() => setFilter('Semua')}
          className={`stok-category-pill ${filter === 'Semua' ? 'active' : ''}`}
        >Semua ({products.length})</button>
        <button 
          onClick={() => setFilter('Aman')}
          className={`stok-category-pill ${filter === 'Aman' ? 'active' : ''}`}
          style={filter !== 'Aman' ? { color: '#4B5563', borderColor: '#E5E7EB' } : {}}
        >Aman</button>
        <button 
          onClick={() => setFilter('Menipis')}
          className={`stok-category-pill ${filter === 'Menipis' ? 'active' : ''}`}
          style={filter !== 'Menipis' ? { color: '#4B5563', borderColor: '#E5E7EB' } : {}}
        >Menipis ({products.filter(p => p.status === 'Menipis').length})</button>
        <button 
          onClick={() => setFilter('Kritis')}
          className={`stok-category-pill ${filter === 'Kritis' ? 'active' : ''}`}
          style={filter !== 'Kritis' ? { color: '#4B5563', borderColor: '#E5E7EB' } : {}}
        >Kritis ({products.filter(p => p.status === 'Kritis').length})</button>
      </div>

      <div style={{ padding: '0 24px' }}>
        {loadError && <div role="alert" style={{ padding: 16, color: '#B91C1C' }}>{loadError}</div>}
        {loading && <div style={{ padding: 24, textAlign: 'center', color: '#6B7280' }}>Memuat produk...</div>}
        {!loading && !loadError && filteredProducts.length === 0 && <div style={{ padding: 24, textAlign: 'center', color: '#6B7280' }}>{products.length ? 'Produk tidak ditemukan.' : 'Belum ada produk di toko ini. Tambahkan produk untuk mulai mengelola stok.'}</div>}
        {filteredProducts.map(item => (
          <div className="stok-card" key={item.id} onClick={() => navigate(`/product/${item.id}`)}>
            <div className="stok-card-left">
              <div className="stok-icon-box" style={item.image_path ? { backgroundImage: `url(${getImageUrl(item.image_path)})`, backgroundSize: 'cover', backgroundPosition: 'center', fontSize: 0 } : {}}>
                {!item.image_path && (item.icon || getEmoji(item.product_name))}
              </div>
              <div>
                <div className="stok-item-name">{item.product_name}</div>
                <div className="stok-item-price">Rp {Number(item.price).toLocaleString('id-ID')}</div>
                <div className="stok-status-row">
                  <div className={`stok-dot ${getStatusColor(item.status)}`}></div>
                  Stok: {item.stock}
                </div>
              </div>
            </div>
            <div className={`stok-badge ${item.status.toLowerCase()}`}>{item.status}</div>
          </div>
        ))}
      </div>

      <div style={{ position: 'fixed', bottom: 0, width: '100%', maxWidth: '390px', left: '50%', transform: 'translateX(-50%)', zIndex: 40, pointerEvents: 'none', height: '100vh' }}>
        <button className="stok-fab" onClick={() => { setAddError(''); setShowAddModal(true); }} style={{ pointerEvents: 'auto', position: 'absolute', bottom: '84px', right: '24px' }}>
          <Plus size={24} /> Produk Baru
        </button>
      </div>

      {showAddModal && (
        <div className="sheet-overlay" onClick={() => setShowAddModal(false)}>
          <div className="stok-bottom-sheet" onClick={e => e.stopPropagation()}>
            <div className="stok-sheet-header">
              <div>
                <div className="stok-sheet-title">Tambah Produk Baru</div>
                <div className="stok-sheet-sub">Isi detail produk dengan lengkap</div>
              </div>
              <button className="stok-sheet-close" onClick={() => setShowAddModal(false)}>
                <X size={20} color="#4B5563" />
              </button>
            </div>

            <label className="stok-form-label">Foto Produk (opsional)</label>
            <input 
              type="file" 
              accept="image/*"
              className="stok-input" 
              style={{ background: 'white', color: '#111827', padding: '10px' }}
              onChange={e => setNewProduct({...newProduct, image_file: e.target.files[0]})}
            />

            <label className="stok-form-label">Nama Produk <span>*</span></label>
            <input 
              type="text" 
              className="stok-input" 
              placeholder="cth: Nasi Goreng Spesial"
              value={newProduct.name}
              onChange={e => setNewProduct({...newProduct, name: e.target.value})}
            />

            <div className="stok-form-label">Kategori</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
              {['Makanan', 'Minuman', 'Sembako', 'Snack', 'Bumbu', 'Kebutuhan Rumah', 'Lainnya'].map(cat => (
                <div 
                  key={cat} 
                  className={`stok-category-pill ${newProduct.category === cat ? 'active' : ''}`}
                  onClick={() => setNewProduct({...newProduct, category: cat})}
                >{cat}</div>
              ))}
            </div>

            <div className="stok-input-row">
              <div>
                <label className="stok-form-label">Harga Jual <span>*</span></label>
                <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
                  <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
                  <input type="number" className="stok-input" style={{ paddingLeft: 44, marginBottom: 0 }} placeholder="25000" value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                </div>
              </div>
              <div>
                <label className="stok-form-label">Harga Modal</label>
                <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
                  <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
                  <input type="number" className="stok-input" style={{ paddingLeft: 44, marginBottom: 0 }} placeholder="12000" value={newProduct.cost} onChange={e => setNewProduct({...newProduct, cost: e.target.value})} />
                </div>
              </div>
            </div>

            <div className="stok-input-row">
              <div>
                <label className="stok-form-label">Stok Awal <span>*</span></label>
                <input type="number" className="stok-input" placeholder="50" value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
              </div>
              <div>
                <label className="stok-form-label">Kode SKU</label>
                <input type="text" className="stok-input" placeholder="NGS-001" value={newProduct.sku} onChange={e => setNewProduct({...newProduct, sku: e.target.value})} />
              </div>
            </div>

            {addError && (
              <div role="alert" style={{ marginBottom: 12, padding: '10px 12px', borderRadius: 10, background: '#FEF2F2', color: '#B91C1C', fontSize: 13, lineHeight: 1.4 }}>
                {addError}
              </div>
            )}

            <div className="stok-sheet-actions">
              <button className="wa-btn-outline" style={{ flex: 1 }} onClick={() => setShowAddModal(false)} disabled={saving}>Batal</button>
              <button className="wa-btn-solid-blue" style={{ flex: 1.5, opacity: saving ? 0.6 : 1 }} disabled={saving} onClick={async () => {
                if (saving) return;
                if (!newProduct.name || !newProduct.price || !newProduct.stock) {
                  setAddError('Mohon lengkapi Nama Produk, Harga Jual, dan Stok Awal.');
                  return;
                }
                setAddError('');
                setSaving(true);
                try {
                  const formData = new FormData();
                  formData.append('product_name', newProduct.name);
                  formData.append('price', newProduct.price);
                  formData.append('stock', newProduct.stock);
                  formData.append('icon', '📦');
                  formData.append('category_name', newProduct.category);
                  if (newProduct.cost) formData.append('cost', newProduct.cost);
                  if (newProduct.sku && newProduct.sku.trim()) formData.append('sku', newProduct.sku.trim());
                  if (newProduct.image_file) {
                    formData.append('image', newProduct.image_file);
                  }

                  const res = await api.post('/products', formData, {
                    headers: { 'Content-Type': 'multipart/form-data' }
                  });
                  const saved = res.data.data;
                  let status = 'Aman';
                  if (saved.stock <= 5) status = 'Kritis';
                  else if (saved.stock <= 15) status = 'Menipis';
                  setProducts([ { ...saved, status }, ...products ]);
                  setShowAddModal(false);
                  setNewProduct({ name: '', icon: '📦', image_file: null, category: 'Minuman', price: '', cost: '', stock: '', sku: '' });
                } catch (err) {
                  const raw = err.response?.data?.message;
                  const message = Array.isArray(raw) ? raw.join(' ') : raw;
                  setAddError(message || 'Gagal menyimpan produk. Coba lagi.');
                } finally {
                  setSaving(false);
                }
              }}>{saving ? 'Menyimpan...' : 'Simpan'}</button>
            </div>
          </div>
        </div>
      )}

      <BottomNav />
    </div>
  );
}
