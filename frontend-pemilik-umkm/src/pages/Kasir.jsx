import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Search, Plus, Check } from 'lucide-react';
import api, { getImageUrl } from '../services/api.js';
import { dummyProducts } from '../data/revenueData.js';

const CATEGORIES = ['Semua', 'Makanan', 'Minuman', 'Snack', 'Lainnya'];

// Helper for UI emoji placeholders based on name
const getEmoji = (name) => {
  const n = name.toLowerCase();
  if (n.includes('nasi') || n.includes('mie')) return '🍛';
  if (n.includes('ayam')) return '🍗';
  if (n.includes('teh') || n.includes('kopi') || n.includes('minum')) return '🥤';
  if (n.includes('snack') || n.includes('keripik')) return '🍟';
  if (n.includes('beras')) return '🍚';
  if (n.includes('minyak')) return '🛢️';
  return '📦';
};

export default function Kasir() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState('Semua');
  const [showSuccess, setShowSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    // For demo purposes, if API returns empty, we'll mock some data to match the screenshot
    api.get('/products')
      .then((r) => {
        const data = r.data.data || [];
        setProducts([...data, ...dummyProducts.filter(p => !p.is_raw_material)]);
      })
      .catch(() => {
        setProducts(dummyProducts.filter(p => !p.is_raw_material));
      });
  }, []);

  const filteredProducts = useMemo(() => {
    return products.filter(p => {
      const matchSearch = p.product_name.toLowerCase().includes(search.toLowerCase());
      const matchCat = activeCategory === 'Semua' || p.category_name === activeCategory || (!p.category_name && activeCategory === 'Lainnya');
      return matchSearch && matchCat;
    });
  }, [products, search, activeCategory]);

  const total = useMemo(() => cart.reduce((sum, i) => sum + i.price * i.quantity, 0), [cart]);
  const totalItems = useMemo(() => cart.reduce((sum, i) => sum + i.quantity, 0), [cart]);

  const adjustQty = (product, delta) => {
    setCart((curr) => {
      const idx = curr.findIndex((i) => i.product_id === product.id);
      if (idx >= 0) {
        const updated = [...curr];
        const newQty = updated[idx].quantity + delta;
        if (newQty <= 0) {
          updated.splice(idx, 1);
        } else if (newQty <= Number(product.stock)) {
          updated[idx] = { ...updated[idx], quantity: newQty };
        }
        return updated;
      } else if (delta > 0 && Number(product.stock) > 0) {
        return [...curr, {
          product_id: product.id,
          price: Number(product.price),
          quantity: 1,
        }];
      }
      return curr;
    });
  };

  const getQty = (product_id) => {
    const item = cart.find(i => i.product_id === product_id);
    return item ? item.quantity : 0;
  };

  const handleSimpan = async () => {
    if (cart.length === 0) return;
    setLoading(true);
    
    // Create description from cart items
    const description = cart.map(item => {
      const product = products.find(p => p.id === item.product_id);
      return `${product ? product.product_name : 'Item'} (${item.quantity}x)`;
    }).join(', ');

    const txPayload = {
      type: 'income',
      amount: total,
      category: 'Penjualan',
      description: description,
      transaction_date: new Date().toISOString().split('T')[0]
    };

    try {
      await api.post('/transactions', txPayload);
      setShowSuccess(true);
    } catch (err) {
      alert((err.response?.data?.message) || `Gagal menyimpan: ${err.message || String(err)}`);
    } finally {
      setLoading(false);
    }
  };

  const finishTransaction = () => {
    setCart([]);
    setShowSuccess(false);
  };

  return (
    <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', position: 'relative' }}>
      {/* Header */}
      <div className="pos-header">
        <button className="pos-back-btn" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={20} />
        </button>
        <div>
          <div className="pos-title">Catat Penjualan</div>
          <div className="pos-subtitle">Pilih produk yang dibeli</div>
        </div>
      </div>

      {/* Search */}
      <div className="pos-search-wrapper">
        <Search size={18} className="pos-search-icon" />
        <input
          type="text"
          className="pos-search-input"
          placeholder="Cari produk..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
      </div>

      {/* Categories */}
      <div className="pos-categories">
        {CATEGORIES.map(cat => (
          <button
            key={cat}
            className={`pos-cat-pill ${activeCategory === cat ? 'active' : ''}`}
            onClick={() => setActiveCategory(cat)}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Product Grid */}
      <div className="pos-product-grid">
        {filteredProducts.map(p => {
          const qty = getQty(p.id);
          return (
            <div className="pos-card" key={p.id}>
              <div className="pos-card-img" style={p.image_path ? { backgroundImage: `url(${getImageUrl(p.image_path)})`, backgroundSize: 'cover', backgroundPosition: 'center', fontSize: 0 } : {}}>{!p.image_path && (p.icon || getEmoji(p.product_name))}</div>
              <div style={{ flex: 1 }}>
                <div className="pos-card-name">{p.product_name}</div>
                <div className="pos-card-price">
                  Rp {Number(p.price).toLocaleString('id-ID')}
                </div>
              </div>
              
              {qty === 0 ? (
                <button className="pos-btn-add" onClick={() => adjustQty(p, 1)}>
                  <Plus size={14} /> Tambah
                </button>
              ) : (
                <div className="pos-qty-control">
                  <button className="pos-qty-btn" onClick={() => adjustQty(p, -1)}>−</button>
                  <span className="pos-qty-num">{qty}</span>
                  <button className="pos-qty-btn" onClick={() => adjustQty(p, 1)}>+</button>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Bottom Bar */}
      <div className="pos-bottom-bar" style={{ position: 'absolute' }}>
        <div className="pos-bot-left">
          <div className="pos-bot-items">{totalItems} item · Tunai</div>
          <div className="pos-bot-total">Rp {total.toLocaleString('id-ID')}</div>
        </div>
        <button 
          className={`pos-btn-simpan ${cart.length > 0 ? 'active' : ''}`}
          disabled={cart.length === 0 || loading}
          onClick={handleSimpan}
        >
          {loading ? 'Menyimpan...' : (
            <>
              <Check size={18} /> Simpan
            </>
          )}
        </button>
      </div>

      {/* Success Modal/Sheet */}
      {showSuccess && (
        <div className="sheet-overlay">
          <div className="sheet-modal">
            <div className="sheet-handle" />
            <div className="sheet-title">Transaksi Berhasil!</div>
            <div className="sheet-subtitle">Pendapatan telah masuk ke laporan hari ini</div>
            
            <div className="sheet-summary-box">
              <div className="sheet-sum-label">Total transaksi</div>
              <div className="sheet-sum-val">Rp {total.toLocaleString('id-ID')}</div>
            </div>

            <div className="sheet-btn-row">
              <button className="btn-outline-full" onClick={finishTransaction}>Selesai</button>
              <button className="btn-primary-full-sheet" onClick={finishTransaction}>Cetak Struk</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
