import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Store, ChevronDown, PackageOpen, ArrowLeft } from 'lucide-react';
import api from '../services/api.js';

export default function SetupStore() {
  const navigate = useNavigate();

  const [step, setStep] = useState(1);
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    store_name: '',
    address: '',
    whatsapp_number: '',
    business_category_id: '',
    business_category_other: '',
    product_name: '',
    product_price: '',
    product_stock: '',
    product_cost: '',
    product_category: '',
    product_sku: '',
    product_description: ''
  });
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [categoryError, setCategoryError] = useState('');
  const [errors, setErrors] = useState({});
  const selectedCategory = categories.find((category) => String(category.id) === String(form.business_category_id));
  const isOtherCategory = selectedCategory?.name?.trim().toLowerCase() === 'lainnya';

  useEffect(() => {
    api.get('/store/categories')
      .then((res) => { if (res.data?.data?.length) setCategories(res.data.data); })
      .catch((error) => setCategoryError(error.response?.data?.message || 'Kategori usaha gagal dimuat dari server. Pastikan backend aktif.'));
  }, []);

  useEffect(() => {
    if (!imagePreview) return;
    return () => URL.revokeObjectURL(imagePreview);
  }, [imagePreview]);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));

  const onNextStep1 = () => {
    const errs = {};
    if (!form.store_name.trim()) errs.store_name = 'Wajib diisi';
    if (!form.address.trim()) errs.address = 'Wajib diisi';
    if (!form.whatsapp_number.trim()) errs.whatsapp_number = 'Wajib diisi';
    if (!form.business_category_id) errs.business_category_id = 'Pilih kategori';
    if (isOtherCategory && !form.business_category_other.trim()) errs.business_category_other = 'Isi kategori usaha Anda';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    setStep(2);
  };

  const onNextStep2 = async () => {
    const errs = {};
    if (!form.product_name.trim()) errs.product_name = 'Wajib diisi';
    if (!form.product_price.trim()) errs.product_price = 'Wajib diisi';
    if (!form.product_stock.trim()) errs.product_stock = 'Wajib diisi';
    if (form.product_price && (!Number.isFinite(Number(form.product_price)) || Number(form.product_price) < 0)) errs.product_price = 'Harga harus 0 atau lebih';
    if (form.product_stock && (!Number.isInteger(Number(form.product_stock)) || Number(form.product_stock) < 0)) errs.product_stock = 'Stok harus bilangan bulat 0 atau lebih';
    if (form.product_cost && (!Number.isFinite(Number(form.product_cost)) || Number(form.product_cost) < 0)) errs.product_cost = 'Harga modal harus 0 atau lebih';
    if (Object.keys(errs).length) { setErrors(errs); return; }
    setErrors({});
    const saved = await saveStore();
    if (saved) navigate('/dashboard', { replace: true });
  };

  const skipStep2 = async () => {
    setErrors({});
    const saved = await saveStore(false);
    if (saved) navigate('/dashboard', { replace: true });
  };

  // Save the store first, then its initial product. Stay on this form if either
  // request fails so a product is never silently skipped.
  const saveStore = async (includeProduct = true) => {
    setLoading(true);
    setErrors({});
    const storePayload = {
      store_name: form.store_name,
      address: form.address,
      whatsapp_number: form.whatsapp_number,
      business_category_id: form.business_category_id,
      setup_step: 2,
      setup_status: 'draft',
      business_category_other: isOtherCategory ? form.business_category_other.trim() : '',
    };
    try {
      const res = await api.post('/store', storePayload);
      const savedStore = res.data?.data || storePayload;
      localStorage.setItem('navibiz_store', JSON.stringify({ ...savedStore, ...storePayload }));

      // Save product if filled
      if (includeProduct && form.product_name.trim()) {
        const productPayload = {
          product_name: form.product_name.trim(),
          price: Number(form.product_price || 0),
          stock: Number(form.product_stock || 0),
          category_name: form.product_category.trim() || (isOtherCategory ? form.business_category_other.trim() : (selectedCategory?.name || '')),
          ...(form.product_cost.trim() ? { cost: Number(form.product_cost) } : {}),
          ...(form.product_sku.trim() ? { sku: form.product_sku.trim() } : {}),
          description: form.product_description.trim(),
        };
        if (imageFile) {
          const formData = new FormData();
          Object.entries(productPayload).forEach(([key, value]) => formData.append(key, String(value)));
          formData.append('image', imageFile);
          await api.post('/products', formData);
        } else {
          await api.post('/products', productPayload);
        }
      }
      await api.post('/store', { ...storePayload, setup_status: 'done' });
      return true;
    } catch (e) {
      console.error(e);
      const message = e.response?.data?.message;
      setErrors({ general: (Array.isArray(message) ? message.join(' ') : message) || 'Data toko/produk gagal disimpan. Periksa koneksi backend lalu coba lagi.' });
      return false;
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="setup-screen">
      <div className="setup-header">
        <div style={{ display: 'flex', alignItems: 'center', marginBottom: '16px', gap: '16px' }}>
          {step > 1 ? (
            <button onClick={() => setStep(step - 1)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
              <ArrowLeft size={20} color="#111827" />
            </button>
          ) : (
            <div style={{ width: 20 }} />
          )}
          <div style={{ flex: 1, fontSize: '14px', fontWeight: '600', textAlign: 'center', color: '#111827', marginRight: 36 }}>
            Langkah {step} dari 2
          </div>
        </div>

        <div className="progress-container" style={{ padding: '0 0 24px' }}>
          <div className={`progress-bar ${step >= 1 ? 'active' : ''}`} />
          <div className={`progress-bar ${step >= 2 ? 'active' : ''}`} />
        </div>

        {step === 1 && (
          <>
            <div className="setup-icon"><Store size={22} /></div>
            <h1 className="auth-title-new" style={{ marginBottom: '4px' }}>Profil Toko</h1>
            <p className="auth-subtitle-new" style={{ marginBottom: '24px' }}>Lengkapi informasi toko Anda</p>
          </>
        )}
        {step === 2 && (
          <>
            <div className="setup-icon"><PackageOpen size={22} /></div>
            <h1 className="auth-title-new" style={{ marginBottom: '4px' }}>Tambahkan Produk Pertama</h1>
            <p className="auth-subtitle-new" style={{ marginBottom: '24px' }}>Mulai dengan 1 produk andalanmu</p>
          </>
        )}
      </div>

      <div className="setup-body">
        {step === 1 && (
          <form onSubmit={(e) => { e.preventDefault(); onNextStep1(); }}>
            {categoryError && <div className="weak-text" role="alert">{categoryError}</div>}
            <div className="input-group-new">
              <label className="label-new">Nama Toko</label>
              <input
                className="input-new"
                type="text"
                placeholder="cth: Warung Bu Sari"
                value={form.store_name}
                onChange={set('store_name')}
                style={{ borderColor: errors.store_name ? '#EF4444' : '#E5E7EB' }}
              />
              {errors.store_name && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.store_name}</div>}
            </div>

            <div className="input-group-new">
              <label className="label-new">Alamat Toko</label>
              <input
                className="input-new"
                type="text"
                placeholder="Jl. Merdeka No. 12, Jakarta"
                value={form.address}
                onChange={set('address')}
                style={{ borderColor: errors.address ? '#EF4444' : '#E5E7EB' }}
              />
              {errors.address && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.address}</div>}
            </div>

            <div className="input-group-new">
              <label className="label-new">Nomor Telepon</label>
              <div className="wa-group-new" style={{ borderColor: errors.whatsapp_number ? '#EF4444' : '' }}>
                <div className="wa-prefix-new">+62</div>
                <input
                  className="wa-input-new"
                  type="tel"
                  placeholder="812 3456 7890"
                  value={form.whatsapp_number}
                  onChange={set('whatsapp_number')}
                />
              </div>
              {errors.whatsapp_number && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.whatsapp_number}</div>}
            </div>

            <div className="input-group-new">
              <label className="label-new">Kategori Usaha</label>
              <div className="custom-select-wrapper">
                <select
                  className="custom-select"
                  value={form.business_category_id}
                  onChange={(event) => {
                    setForm((prev) => ({ ...prev, business_category_id: event.target.value }));
                    setErrors((prev) => ({ ...prev, business_category_id: '', business_category_other: '' }));
                  }}
                  style={{ borderColor: errors.business_category_id ? '#EF4444' : '#E5E7EB' }}
                >
                  <option value="" disabled>{categories.length ? 'Pilih Kategori' : 'Memuat kategori...'}</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>{cat.name}</option>
                  ))}
                </select>
                <ChevronDown size={18} className="custom-select-icon" />
              </div>
              {errors.business_category_id && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.business_category_id}</div>}
            </div>

            {isOtherCategory && (
              <div className="input-group-new">
                <label className="label-new" htmlFor="business-category-other">Nama Kategori Usaha</label>
                <input
                  id="business-category-other"
                  className="input-new"
                  type="text"
                  placeholder="Ketik kategori usaha Anda"
                  value={form.business_category_other}
                  onChange={set('business_category_other')}
                  style={{ borderColor: errors.business_category_other ? '#EF4444' : '#E5E7EB' }}
                />
                {errors.business_category_other && <div className="weak-text" style={{ textAlign: 'left' }}>{errors.business_category_other}</div>}
              </div>
            )}

            <div style={{ marginTop: '32px' }}>
              {errors.general && <div className="weak-text" role="alert">{errors.general}</div>}
              <button className="btn-primary-full" type="submit" disabled={loading || !categories.length}>{loading ? 'Menyimpan...' : 'Lanjutkan'}</button>
            </div>
          </form>
        )}

        {step === 2 && (
          <form onSubmit={(e) => { e.preventDefault(); onNextStep2(); }}>
            <div 
              className="upload-box" 
              onClick={() => document.getElementById('file-upload').click()} 
              style={{ cursor: 'pointer', backgroundImage: imagePreview ? `url(${imagePreview})` : 'none', backgroundSize: 'cover', backgroundPosition: 'center', borderColor: imagePreview ? 'transparent' : '#E5E7EB' }}
            >
              {!imagePreview && (
                <>
                  <div className="upload-icon"><PackageOpen size={24} /></div>
                  <div className="upload-text">Upload Foto Produk</div>
                  <div className="upload-subtext">Format JPG/PNG, Maks. 2MB</div>
                </>
              )}
              <input 
                id="file-upload" 
                type="file" 
                accept="image/jpeg,image/png" 
                style={{ display: 'none' }} 
                onChange={(e) => {
                  const file = e.target.files[0];
                  if (file) {
                    if (!['image/jpeg', 'image/png'].includes(file.type) || file.size > 2 * 1024 * 1024) {
                      setErrors((prev) => ({ ...prev, general: 'Foto harus JPG atau PNG, maksimal 2 MB.' }));
                      e.target.value = '';
                      return;
                    }
                    setErrors((prev) => ({ ...prev, general: '' }));
                    setImageFile(file);
                    setImagePreview(URL.createObjectURL(file));
                  }
                }} 
              />
            </div>

            <div className="input-group-new">
              <label className="label-new">Nama Produk</label>
              <input
                className="input-new"
                type="text"
                placeholder="cth: Kopi Susu Aren"
                aria-label="Nama Produk" value={form.product_name}
                onChange={set('product_name')}
                style={{ borderColor: errors.product_name ? '#EF4444' : '#E5E7EB' }}
              />
            </div>

            <div style={{ display: 'flex', gap: '16px' }}>
              <div className="input-group-new" style={{ flex: 1 }}>
                <label className="label-new">Harga Jual</label>
                <div style={{ position: 'relative' }}>
                  <div style={{ position: 'absolute', left: '16px', top: '15px', fontSize: '14px', color: '#6B7280' }}>Rp</div>
                  <input
                    className="input-new"
                    type="number"
                    placeholder="0"
                    style={{ paddingLeft: '44px', borderColor: errors.product_price ? '#EF4444' : '#E5E7EB' }}
                    aria-label="Harga Jual" value={form.product_price}
                    onChange={set('product_price')}
                  />
                </div>
              </div>
              <div className="input-group-new" style={{ flex: 1 }}>
                <label className="label-new">Stok Awal</label>
                <input
                  className="input-new"
                  type="number"
                  placeholder="0"
                  aria-label="Stok Awal" value={form.product_stock}
                  onChange={set('product_stock')}
                  style={{ borderColor: errors.product_stock ? '#EF4444' : '#E5E7EB' }}
                />
              </div>
            </div>

            <div className="input-group-new">
              <label className="label-new" htmlFor="initial-product-category">Kategori Produk (opsional)</label>
              <input id="initial-product-category" className="input-new" placeholder="cth: Minuman" value={form.product_category} onChange={set('product_category')} />
            </div>
            <div className="input-group-new">
              <label className="label-new" htmlFor="initial-product-cost">Harga Modal (opsional)</label>
              <div style={{ position: 'relative' }}>
                <span style={{ position: 'absolute', left: 16, top: 15, color: '#6B7280' }}>Rp</span>
                <input id="initial-product-cost" className="input-new" type="number" min="0" placeholder="0" style={{ paddingLeft: 44 }} value={form.product_cost} onChange={set('product_cost')} />
              </div>
              {errors.product_cost && <div className="weak-text">{errors.product_cost}</div>}
            </div>
            <div className="input-group-new">
              <label className="label-new" htmlFor="initial-product-sku">Kode SKU (opsional)</label>
              <input id="initial-product-sku" className="input-new" placeholder="cth: KSA-001" value={form.product_sku} onChange={set('product_sku')} />
            </div>
            <div className="input-group-new">
              <label className="label-new" htmlFor="initial-product-description">Deskripsi Produk (opsional)</label>
              <textarea id="initial-product-description" className="input-new" rows={4} placeholder="Tulis bahan, ukuran, atau keunggulan produk" value={form.product_description} onChange={set('product_description')} style={{ resize: 'vertical' }} />
            </div>
            <div style={{ marginTop: '32px' }}>
              {errors.general && <div className="weak-text" role="alert">{errors.general}</div>}
              <button className="btn-primary-full" type="submit" disabled={loading}>{loading ? 'Menyimpan...' : 'Lanjutkan'}</button>
              <button className="skip-btn" type="button" onClick={skipStep2} disabled={loading}>{loading ? 'Menyimpan...' : 'Lewati untuk sekarang'}</button>
            </div>
          </form>
        )}

      </div>
    </main>
  );
}
