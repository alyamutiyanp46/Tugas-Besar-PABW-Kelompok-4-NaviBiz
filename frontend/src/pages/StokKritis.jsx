import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, AlertTriangle, Package, Minus, Plus } from 'lucide-react';
import api from '../services/api.js';
import { dummyProducts } from '../data/revenueData.js';

export default function StokKritis() {
  const navigate = useNavigate();
  const [products, setProducts] = useState([]);
  const [selectedItem, setSelectedItem] = useState(null);
  const [restockAmount, setRestockAmount] = useState(20);
  const [supplier, setSupplier] = useState('Supplier Tetap A');
  const [unitPrice, setUnitPrice] = useState('');
  const [note, setNote] = useState('');
  const [loading, setLoading] = useState(false);

  const loadData = () => {
    api.get('/products')
      .then(res => {
        const realData = res.data?.data || [];
        setProducts([...realData, ...dummyProducts]);
      })
      .catch(() => {
        setProducts(dummyProducts);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const getImageUrl = (path) => {
    if (!path) return '';
    if (path.startsWith('http')) return path;
    return `http://localhost:8080/TUBES_WEBPRO_ALYA_Gabungan/application/uploads/${path}`;
  };

  const kritisProducts = useMemo(() => {
    return products.filter(p => Number(p.stock) <= 15).map(p => ({
      ...p,
      name: p.product_name,
      sisa: Number(p.stock),
      rec: Number(p.stock) <= 5 ? 20 : 10,
      icon: p.icon || '📦',
      image_path: p.image_path,
      time: 'Hari ini'
    }));
  }, [products]);

  const openSheet = (item) => {
    setSelectedItem(item);
    setRestockAmount(item.rec);
    setSupplier('Supplier Tetap A');
    setUnitPrice(item.cost || '');
    setNote('');
  };

  const adjustAmount = (delta) => {
    setRestockAmount(prev => Math.max(1, prev + delta));
  };

  const handleRestock = async () => {
    if (!selectedItem) return;
    setLoading(true);
    try {
      // 1. Update product stock and cost
      const newStock = selectedItem.sisa + restockAmount;
      const newCost = unitPrice ? Number(unitPrice) : selectedItem.cost;
      
      let isMock = String(selectedItem.id).startsWith('mock-');
      
      if (isMock) {
        const idx = dummyProducts.findIndex(p => p.id === selectedItem.id);
        if (idx >= 0) {
          dummyProducts[idx].stock = newStock;
        }
      } else {
        await api.put(`/products/${selectedItem.id}`, {
          product_name: selectedItem.name,
          price: selectedItem.price,
          stock: newStock,
          cost: newCost,
          category_name: selectedItem.category_name,
          icon: selectedItem.icon,
          description: selectedItem.description
        });
      }

      // 2. Create expense transaction if there is a price
      if (unitPrice && Number(unitPrice) > 0) {
        const totalExpense = restockAmount * Number(unitPrice);
        if (!isMock) {
          await api.post('/transactions', {
            type: 'expense',
            amount: totalExpense,
            category: 'Restock',
            description: `Restock ${selectedItem.name} (${restockAmount}x) dari ${supplier}${note ? ` - ${note}` : ''}`,
            transaction_date: new Date().toISOString().split('T')[0]
          });
        }
      }

      setSelectedItem(null);
      loadData();
    } catch (err) {
      alert('Gagal melakukan restock');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="phone-shell sk-bg">
      <div className="sk-header">
        <button className="sk-header-btn" onClick={() => navigate('/dashboard')}>
          <ArrowLeft size={20} color="#4B5563" />
        </button>
        <div>
          <div className="sk-title">Stok Kritis</div>
          <div className="sk-sub">{kritisProducts.length} produk perlu restock</div>
        </div>
      </div>

      <div className="sk-alert">
        <div className="sk-alert-circle"></div>
        <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', position: 'relative' }}>
          <AlertTriangle size={24} color="white" />
          <div>
            <div className="sk-alert-title">Perhatian!</div>
            <div className="sk-alert-desc">
              Beberapa produk hampir habis. Segera restock untuk hindari kehilangan penjualan.
            </div>
          </div>
        </div>
      </div>

      {kritisProducts.length === 0 && (
        <div style={{ padding: 24, textAlign: 'center', color: '#6B7280' }}>
          Semua stok dalam keadaan aman!
        </div>
      )}

      {kritisProducts.map(item => (
        <div className="sk-card" key={item.id}>
          <div className="sk-card-top">
            <div className="sk-card-icon" style={item.image_path ? { padding: 0, overflow: 'hidden' } : {}}>
              {item.image_path ? (
                <img src={getImageUrl(item.image_path)} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                item.icon
              )}
            </div>
            <div>
              <div className="sk-card-name">{item.name}</div>
              <div className="sk-card-time">Digunakan {item.time}</div>
              <div className="sk-card-stats">
                <span>Sisa: {item.sisa}</span>
                <span>Rekomendasi: +{item.rec}</span>
              </div>
            </div>
          </div>
          <button className="sk-btn-orange" onClick={() => openSheet(item)}>
            <Package size={18} /> Restock Sekarang
          </button>
        </div>
      ))}

      <div style={{ padding: '16px 24px 32px' }}>
        <button 
          className="sk-btn-orange-outline" 
          style={{ width: '100%', display: 'flex', justifyContent: 'center', gap: '8px' }}
          onClick={() => navigate('/stok')}
        >
          <Plus size={20} /> Tambah Stok Barang
        </button>
      </div>

      {selectedItem && (
        <div className="modal-overlay" onClick={() => setSelectedItem(null)}>
          <div className="modal-sheet" style={{ padding: '24px 0 48px', boxSizing: 'border-box' }} onClick={e => e.stopPropagation()}>
            <div className="modal-handle" style={{ marginBottom: 20 }}></div>
            
            <div style={{ padding: '0 24px', boxSizing: 'border-box', width: '100%' }}>
              <div className="sk-sheet-header">
                <div className="sk-sheet-header-icon" style={selectedItem.image_path ? { padding: 0, overflow: 'hidden' } : {}}>
                  {selectedItem.image_path ? (
                    <img src={getImageUrl(selectedItem.image_path)} alt={selectedItem.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                  ) : (
                    selectedItem.icon
                  )}
                </div>
                <div>
                  <div className="sk-sheet-name">{selectedItem.name}</div>
                  <div className="sk-sheet-stock">Stok saat ini: <span>{selectedItem.sisa}</span></div>
                </div>
              </div>

              <label className="stok-form-label">Jumlah Restock <span>*</span></label>
              <div className="sk-counter-row">
                <button className="sk-counter-btn" onClick={() => adjustAmount(-1)}><Minus size={20} /></button>
                <input type="number" className="sk-counter-input" style={{ minWidth: 0 }} value={restockAmount} onChange={e => setRestockAmount(Math.max(1, Number(e.target.value)))} />
                <button className="sk-counter-btn blue" onClick={() => adjustAmount(1)}><Plus size={20} /></button>
              </div>
              <div className="sk-counter-rec">Rekomendasi: {selectedItem.rec} unit</div>

              <div className="stok-form-label">Supplier <span>*</span></div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '20px' }}>
                {['Supplier Tetap A', 'Supplier B (Grosir)', 'Pasar Tradisional', 'Online (Tokopedia)', 'Lainnya'].map(sup => (
                  <div 
                    key={sup} 
                    className={`stok-category-pill ${supplier === sup ? 'active' : ''}`}
                    onClick={() => setSupplier(sup)}
                  >{sup}</div>
                ))}
              </div>

              <label className="stok-form-label">Harga Beli per Unit (opsional)</label>
              <div className="stok-search-input-wrapper" style={{ marginBottom: 20 }}>
                <span style={{ position: 'absolute', left: 16, top: '50%', transform: 'translateY(-50%)', color: '#9CA3AF', fontSize: 14 }}>Rp</span>
                <input type="number" className="stok-input" style={{ paddingLeft: 44, marginBottom: 0, minWidth: 0, boxSizing: 'border-box' }} placeholder="0" value={unitPrice} onChange={e => setUnitPrice(e.target.value)} />
              </div>

              <label className="stok-form-label">Catatan (opsional)</label>
              <input type="text" className="stok-input" placeholder="cth: Bayar COD, kualitas A" style={{ marginBottom: 32, boxSizing: 'border-box' }} value={note} onChange={e => setNote(e.target.value)} />

              <div style={{ display: 'flex', gap: 12 }}>
                <button className="sk-btn-orange-outline" onClick={() => setSelectedItem(null)} disabled={loading}>Batal</button>
                <button className="sk-btn-orange-light" onClick={handleRestock} disabled={loading}>
                  {loading ? 'Memproses...' : 'Konfirmasi Restock'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
