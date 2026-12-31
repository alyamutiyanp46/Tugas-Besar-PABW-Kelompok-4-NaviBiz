import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AppContainer, PageHeader, BottomNav, Card, Button, Input, Toast } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';
import { calonPemilikService } from '../services/calonPemilikService.js';

const EMPTY = { current: '', next: '', confirm: '' };

export function EditProfilPage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const [editForm, setEditForm] = useState({ name: user?.name || '', phone: user?.phone || '', address: user?.address || '', city: user?.city || '', district: user?.district || '' });
  const [pwForm, setPwForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [toast, setToast] = useState('');

  const handleSaveProfile = async () => {
    if (!editForm.name.trim()) return setToast('Nama wajib diisi.');
    setSaving(true);
    try {
      setUser(await calonPemilikService.updateProfile(editForm));
      setToast('Profil berhasil diperbarui!');
    } catch (err) {
      setToast(err?.message || 'Gagal menyimpan profil.');
    } finally {
      setSaving(false);
    }
  };

  const handleSavePassword = () => {
    if (!pwForm.current || pwForm.next.length < 8) return setToast('Password baru minimal 8 karakter.');
    if (pwForm.next !== pwForm.confirm) return setToast('Konfirmasi password tidak cocok.');
    setPwForm(EMPTY);
    setToast('Password berhasil diperbarui (mode simulasi).');
  };

  return (
    <AppContainer>
      <PageHeader title="Edit Profil" backTo="/profil" />
      <main className="nb-main-content">
        <Card>
        <div className="stack-3">
          <Input
            label="Nama Lengkap"
            required
            value={editForm.name}
            onChange={(e) => setEditForm((p) => ({ ...p, name: e.target.value }))}
          />
          <Input
            label="Nomor Telepon"
            prefix="+62"
            value={editForm.phone}
            onChange={(e) => setEditForm((p) => ({ ...p, phone: e.target.value }))}
          />
          <Input
            label="Kecamatan"
            value={editForm.district}
            onChange={(e) => setEditForm((p) => ({ ...p, district: e.target.value }))}
          />
          <Input
            label="Kota"
            value={editForm.city}
            onChange={(e) => setEditForm((p) => ({ ...p, city: e.target.value }))}
          />
          <Input
            label="Alamat Usaha/Rumah"
            multiline
            rows={2}
            value={editForm.address}
            onChange={(e) => setEditForm((p) => ({ ...p, address: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => navigate('/profil')}>Batal</Button>
            <Button variant="primary" loading={saving} onClick={handleSaveProfile}>Simpan</Button>
          </div>
        </div>
        </Card>
        <p className="nb-section-label">Ubah Password</p>
        <Card>
        <div className="stack-3">
          <Input
            label="Password Saat Ini"
            type="password"
            value={pwForm.current}
            onChange={(e) => setPwForm((p) => ({ ...p, current: e.target.value }))}
          />
          <Input
            label="Password Baru"
            type="password"
            placeholder="Minimal 8 karakter"
            value={pwForm.next}
            onChange={(e) => setPwForm((p) => ({ ...p, next: e.target.value }))}
          />
          <Input
            label="Konfirmasi Password Baru"
            type="password"
            value={pwForm.confirm}
            onChange={(e) => setPwForm((p) => ({ ...p, confirm: e.target.value }))}
          />
          <div className="mini-grid-2">
            <Button variant="secondary" onClick={() => setPwForm(EMPTY)}>Reset</Button>
            <Button variant="primary" onClick={handleSavePassword}>Simpan</Button>
          </div>
        </div>
        </Card>
      </main>
      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}