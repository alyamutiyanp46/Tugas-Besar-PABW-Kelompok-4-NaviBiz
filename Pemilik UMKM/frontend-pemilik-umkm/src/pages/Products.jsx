import React, { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Plus, Package, Pencil, Trash2, X } from 'lucide-react';
import PageShell from '../components/PageShell.jsx';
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

const EMPTY = { product_name: '', price: '', stock: '', description: '', image_path: '' };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const { register, handleSubmit, reset, formState: { errors } } = useForm({ defaultValues: EMPTY });

  const load = () => api.get('/products')
    .then((r) => setProducts(r.data?.data || []))
    .catch((err) => { setProducts([]); alert(err.response?.data?.message || 'Produk gagal dimuat dari backend.'); });

  useEffect(() => { load(); }, []);

  const openAdd = () => {
    setEditing(null);
    reset(EMPTY);
    setShowModal(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    reset({ product_name: p.product_name, price: p.price, stock: p.stock, description: p.description || '', image_path: p.image_path || '' });
    setShowModal(true);
  };

  const onSubmit = async (values) => {
    try {
      if (editing) {
        await api.put(`/products/${editing.id}`, values);
      } else {
        await api.post('/products', values);
      }
      setShowModal(false);
      setEditing(null);
      reset(EMPTY);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menyimpan produk');
    }
  };

  const del = async (id) => {
    if (!window.confirm('Nonaktifkan produk ini?')) return;
    try {
      await api.delete(`/products/${id}`);
      load();
    } catch (err) {
      alert(err.response?.data?.message || 'Gagal menghapus produk');
    }
  };

  return (
    <PageShell title="Produk" subtitle="Kelola stok dan harga">
      {/* Add button */}
      <button id="add-product-btn" className="add-product-btn" type="button" onClick={openAdd}>
        <Plus size={18} /> Tambah Produk
      </button>

      {/* Product list */}
      {products.length === 0 && (
        <div className="empty-state">Belum ada produk. Tambahkan produk pertama Anda!</div>
      )}
      {products.map((p) => (
        <div className="product-card" key={p.id}>
          <div className="product-thumb" style={p.image_path ? { backgroundImage: `url(${getImageUrl(p.image_path)})`, backgroundSize: 'cover', backgroundPosition: 'center', fontSize: 0 } : {}}>
            {!p.image_path && <span style={{fontSize: 24}}>{getEmoji(p.product_name)}</span>}
          </div>
          <div className="product-info">
            <div className="product-name">{p.product_name}</div>
            <div className="product-price">
              {Number(p.price).toLocaleString('id-ID', {
                style: 'currency',
                currency: 'IDR',
                maximumFractionDigits: 0,
              })}
            </div>
            <div className="product-stock">Stok: {p.stock}</div>
          </div>
          <div className="product-actions">
            <button
              id={`edit-product-${p.id}`}
              className="icon-btn-sm"
              onClick={() => openEdit(p)}
              aria-label="Edit"
            >
              <Pencil size={15} />
            </button>
            <button
              id={`delete-product-${p.id}`}
              className="icon-btn-sm danger"
              onClick={() => del(p.id)}
              aria-label="Hapus"
            >
              <Trash2 size={15} />
            </button>
          </div>
        </div>
      ))}

      {/* Modal */}
      {showModal && (
        <div className="modal-overlay" onClick={() => setShowModal(false)}>
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-handle" />
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
              <h2 className="modal-title" style={{ margin: 0 }}>{editing ? 'Edit Produk' : 'Tambah Produk'}</h2>
              <button className="header-icon-btn" onClick={() => setShowModal(false)} aria-label="Tutup">
                <X size={18} />
              </button>
            </div>

            <form onSubmit={handleSubmit(onSubmit)}>
              <div className="field-group">
                <div>
                  <label className="field-label">Nama Produk</label>
                  <input
                    id="product-name"
                    className={`field-input${errors.product_name ? ' error' : ''}`}
                    placeholder="cth: Nasi Goreng Spesial"
                    {...register('product_name', { required: true })}
                  />
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  <div>
                    <label className="field-label">Harga (Rp)</label>
                    <input
                      id="product-price"
                      className={`field-input${errors.price ? ' error' : ''}`}
                      type="number"
                      placeholder="25000"
                      {...register('price', { required: true })}
                    />
                  </div>
                  <div>
                    <label className="field-label">Stok</label>
                    <input
                      id="product-stock"
                      className={`field-input${errors.stock ? ' error' : ''}`}
                      type="number"
                      placeholder="50"
                      {...register('stock', { required: true })}
                    />
                  </div>
                </div>
                <div>
                  <label className="field-label" htmlFor="product-description">Deskripsi Produk <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(opsional)</span></label>
                  <textarea
                    id="product-description"
                    className="field-input"
                    rows={4}
                    placeholder="Tulis deskripsi produk, misalnya bahan, ukuran, atau keunggulan."
                    {...register('description')}
                  />
                </div>
                <div>
                  <label className="field-label">URL Foto Produk <span style={{ color: '#9CA3AF', fontWeight: 400 }}>(opsional)</span></label>
                  <input
                    id="product-image"
                    className="field-input"
                    placeholder="https://..."
                    {...register('image_path')}
                  />
                </div>
              </div>

              <button id="save-product-btn" className="btn-primary-full" type="submit">
                {editing ? 'Simpan Perubahan' : 'Tambah Produk'}
              </button>
            </form>
          </div>
        </div>
      )}
    </PageShell>
  );
}
