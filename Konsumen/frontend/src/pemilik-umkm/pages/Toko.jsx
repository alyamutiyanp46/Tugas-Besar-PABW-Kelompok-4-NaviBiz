import React, { useEffect, useState } from 'react';
import { ChevronDown, LogOut, Store } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import PageShell from '../components/PageShell.jsx';
import api from '../services/api.js';

const CATEGORIES_FALLBACK = [
  { id: 1, name: 'Kuliner & Makan' },
  { id: 2, name: 'Fashion & Pakaian' },
  { id: 3, name: 'Sembako & Kebutuhan' },
  { id: 4, name: 'Elektronik' },
  { id: 5, name: 'Lainnya' },
];

export default function Toko() {
  const navigate = useNavigate();
  const [categories, setCategories] = useState(CATEGORIES_FALLBACK);
  const [form, setForm] = useState({
    store_name: '',
    address: '',
    whatsapp_number: '',
    business_category_id: '',
    business_category_other: '',
  });
  const [loading, setLoading] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const localStore = JSON.parse(localStorage.getItem('navibiz_store') || '{}');
    if (Object.keys(localStore).length) {
      setForm((prev) => ({ ...prev, ...localStore }));
    }

    api.get('/store/categories').then((r) => {
      if (r.data?.data?.length) setCategories(r.data.data);
    }).catch(() => {});

    api.get('/store').then((r) => {
      if (r.data?.data) {
        const s = r.data.data;
        setForm({
          store_name: s.store_name || '',
          address: s.address || '',
          whatsapp_number: s.whatsapp_number || '',
          business_category_id: s.business_category_id || '',
          business_category_other: localStore.business_category_other || s.business_category_other || '',
        });
      }
    }).catch(() => {});
  }, []);

  const set = (key) => (e) => setForm((prev) => ({ ...prev, [key]: e.target.value }));
  const selectedCategory = categories.find((category) => String(category.id) === String(form.business_category_id));
  const isOtherCategory = selectedCategory?.name?.trim().toLowerCase() === 'lainnya';

  const onSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    const payload = {
      ...form,
      business_category_other: isOtherCategory ? form.business_category_other.trim() : '',
      setup_step: 4,
      setup_status: 'completed',
    };
    try {
      const response = await api.put('/store', payload);
      localStorage.setItem('navibiz_store', JSON.stringify({ ...(response.data?.data || {}), ...payload }));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } catch (err) {
      localStorage.setItem('navibiz_store', JSON.stringify(payload));
      setSaved(true);
      setTimeout(() => setSaved(false), 2000);
    } finally {
      setLoading(false);
    }
  };

  const logout = () => {
    localStorage.removeItem('navibiz_token');
    localStorage.removeItem('navibiz_user');
    localStorage.removeItem('navibiz_store');
    navigate('/role-selection', { replace: true });
  };

  return (
    <PageShell title="Profil Toko" subtitle="Pengaturan dan informasi toko" showLogout>
      <form onSubmit={onSave}>
        <div className="field-group">
          <div>
            <label className="field-label">Nama Toko</label>
            <input
              id="toko-name"
              className="field-input"
              placeholder="cth: Warung Bu Sari"
              value={form.store_name}
              onChange={set('store_name')}
            />
          </div>
          <div>
            <label className="field-label">Alamat Toko</label>
            <input
              id="toko-address"
              className="field-input"
              placeholder="Jl. Merdeka No. 12, Jakarta"
              value={form.address}
              onChange={set('address')}
            />
          </div>
          <div>
            <label className="field-label">Nomor Telepon</label>
            <div className="wa-input-wrapper">
              <span className="wa-prefix">+62</span>
              <input
                id="toko-wa"
                className="field-input"
                type="tel"
                placeholder="812 3456 7890"
                value={form.whatsapp_number}
                onChange={set('whatsapp_number')}
              />
            </div>
          </div>
          <div>
            <label className="field-label">Kategori Usaha</label>
            <div className="custom-select-wrapper">
              <select
                id="toko-category"
                className="custom-select"
                value={form.business_category_id}
                onChange={set('business_category_id')}
              >
                <option value="">Pilih kategori...</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>{cat.name}</option>
                ))}
              </select>
              <ChevronDown size={18} className="custom-select-icon" />
            </div>
          </div>
          {isOtherCategory && (
            <div>
              <label className="field-label" htmlFor="toko-category-other">Nama Kategori Usaha</label>
              <input
                id="toko-category-other"
                className="field-input"
                placeholder="Ketik kategori usaha Anda"
                value={form.business_category_other || ''}
                onChange={set('business_category_other')}
              />
            </div>
          )}
        </div>

        <button
          id="toko-save-btn"
          className="btn-primary-full"
          type="submit"
          disabled={loading}
        >
          {loading ? 'Menyimpan...' : saved ? '✓ Tersimpan' : 'Simpan Perubahan'}
        </button>
      </form>

      {/* Logout */}
      <div className="card" style={{ marginTop: 8 }}>
        <button
          id="logout-btn"
          type="button"
          onClick={logout}
          style={{
            width: '100%',
            display: 'flex',
            alignItems: 'center',
            gap: 12,
            padding: '12px 0',
            border: 'none',
            background: 'none',
            cursor: 'pointer',
            color: '#EF4444',
            fontSize: 15,
            fontWeight: 700,
            fontFamily: 'inherit',
          }}
        >
          <LogOut size={18} /> Keluar dari Akun
        </button>
      </div>
    </PageShell>
  );
}
