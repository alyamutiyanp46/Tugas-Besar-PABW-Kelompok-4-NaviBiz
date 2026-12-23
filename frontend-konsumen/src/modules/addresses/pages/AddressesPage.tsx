import { useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { Input } from '../../../shared/components/Field';
import { Badge } from '../../../shared/components/Primitives';
import { LoadingState, ErrorState, EmptyState } from '../../../shared/components/States';
import { BottomSheet } from '../../../shared/components/BottomSheet';
import { useAsync } from '../../../shared/hooks/useAsync';
import { useToast } from '../../../shared/context/ToastContext';
import { addressService } from '../services/addressService';
import { ApiError, getErrorMessage } from '../../../shared/services/api';
import type { Address, AddressInput } from '../../../shared/types/entities';

const EMPTY_FORM: AddressInput = {
  label: '',
  recipient: '',
  phone: '',
  street: '',
  city: '',
  province: '',
  postalCode: '',
  isPrimary: false,
};

type FormErrors = Partial<Record<keyof AddressInput | 'general', string>>;

/** Sub-halaman profil — Alamat Tersimpan. */
export default function AddressesPage() {
  const { toast } = useToast();
  const { data, loading, error, reload, setData } = useAsync<Address[]>(() => addressService.listAddresses(), []);

  const [sheetOpen, setSheetOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | undefined>(undefined);
  const [form, setForm] = useState<AddressInput>(EMPTY_FORM);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState<string | null>(null);

  const openCreate = () => {
    setEditingId(undefined);
    setForm({ ...EMPTY_FORM, isPrimary: (data?.length ?? 0) === 0 });
    setErrors({});
    setSheetOpen(true);
  };

  const openEdit = (address: Address) => {
    setEditingId(address.id);
    setForm({
      label: address.label,
      recipient: address.recipient,
      phone: address.phone,
      street: address.street,
      city: address.city,
      province: address.province,
      postalCode: address.postalCode,
      isPrimary: address.isPrimary,
    });
    setErrors({});
    setSheetOpen(true);
  };

  const updateField = (key: keyof AddressInput, value: string | boolean) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (!form.label.trim()) next.label = 'Label alamat wajib diisi (mis. Rumah, Kantor).';
    if (form.recipient.trim().length < 3) next.recipient = 'Nama penerima minimal 3 karakter.';
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 14) next.phone = 'Nomor HP harus 9-14 digit angka.';
    if (form.street.trim().length < 5) next.street = 'Alamat jalan minimal 5 karakter.';
    if (!form.city.trim()) next.city = 'Kota wajib diisi.';
    if (!form.province.trim()) next.province = 'Provinsi wajib diisi.';
    if (!/^\d{5}$/.test(form.postalCode.trim())) next.postalCode = 'Kode pos harus 5 digit angka.';
    return next;
  };

  const handleSave = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      const saved = await addressService.saveAddress(
        {
          ...form,
          label: form.label.trim(),
          recipient: form.recipient.trim(),
          phone: form.phone.replace(/\D/g, ''),
          street: form.street.trim(),
          city: form.city.trim(),
          province: form.province.trim(),
          postalCode: form.postalCode.trim(),
        },
        editingId,
      );
      setData((prev) => {
        const list = prev ?? [];
        if (editingId) {
          const updatedList = list.map((a) => (a.id === saved.id ? saved : saved.isPrimary ? { ...a, isPrimary: false } : a));
          return saved.isPrimary ? updatedList.map((a) => ({ ...a, isPrimary: a.id === saved.id })) : updatedList;
        }
        const base = saved.isPrimary ? list.map((a) => ({ ...a, isPrimary: false })) : list;
        return [...base, saved];
      });
      setSheetOpen(false);
      toast(editingId ? 'Alamat berhasil diperbarui.' : 'Alamat berhasil ditambahkan.', 'success');
    } catch (err) {
      if (err instanceof ApiError && err.fieldErrors) {
        setErrors({ ...err.fieldErrors, general: getErrorMessage(err) });
      } else {
        setErrors({ general: getErrorMessage(err) });
      }
      toast(getErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (address: Address) => {
    setBusyId(address.id);
    try {
      await addressService.deleteAddress(address.id);
      setData((prev) => (prev ?? []).filter((a) => a.id !== address.id));
      toast('Alamat dihapus.', 'success');
      reload();
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  const handleSetPrimary = async (address: Address) => {
    setBusyId(address.id);
    try {
      await addressService.setPrimaryAddress(address.id);
      setData((prev) => (prev ?? []).map((a) => ({ ...a, isPrimary: a.id === address.id })));
      toast('Alamat utama diperbarui.', 'success');
    } catch (err) {
      toast(getErrorMessage(err), 'error');
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="page">
      <TopBar
        title="Alamat Tersimpan"
        right={
          <button type="button" className="icon-btn" aria-label="Tambah alamat" onClick={openCreate}>
            <Icon name="add" size={24} />
          </button>
        }
      />

      <main className="page-content stack" style={{ gap: 12 }}>
        {loading && <LoadingState label="Memuat alamat" rows={2} />}
        {error && !loading && <ErrorState message={error} onRetry={reload} />}

        {!loading && !error && data && (
          <>
            {data.length === 0 ? (
              <EmptyState
                icon="location_off"
                title="Belum ada alamat tersimpan"
                description="Tambahkan alamat pengiriman agar checkout lebih cepat."
                actionLabel="Tambah Alamat"
                onAction={openCreate}
              />
            ) : (
              data.map((address) => (
                <article className="subpage-card" key={address.id}>
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div className="grow">
                      <div className="row" style={{ gap: 8 }}>
                        <p className="weight-bold text-md">{address.label}</p>
                        {address.isPrimary && <Badge tone="blue">UTAMA</Badge>}
                      </div>
                      <p className="text-sm text-secondary" style={{ marginTop: 2 }}>
                        {address.recipient} • {address.phone}
                      </p>
                      <p className="text-sm text-secondary" style={{ marginTop: 4, lineHeight: 1.5 }}>
                        {address.street}, {address.city}, {address.province} {address.postalCode}
                      </p>
                    </div>
                    <Icon name="location_on" size={22} className="text-primary" />
                  </div>
                  <div className="row" style={{ gap: 8, marginTop: 12, flexWrap: 'wrap' }}>
                    {!address.isPrimary && (
                      <Button
                        size="sm"
                        variant="outline"
                        icon="star"
                        disabled={busyId === address.id}
                        onClick={() => handleSetPrimary(address)}
                      >
                        Jadikan Utama
                      </Button>
                    )}
                    <Button size="sm" variant="secondary" icon="edit" onClick={() => openEdit(address)}>
                      Edit
                    </Button>
                    <Button
                      size="sm"
                      variant="danger"
                      icon="delete"
                      disabled={busyId === address.id}
                      onClick={() => handleDelete(address)}
                    >
                      Hapus
                    </Button>
                  </div>
                </article>
              ))
            )}
          </>
        )}
      </main>

      <BottomSheet
        open={sheetOpen}
        onClose={() => setSheetOpen(false)}
        title={editingId ? 'Edit Alamat' : 'Tambah Alamat'}
      >
        <form className="form-grid" onSubmit={handleSave} noValidate>
          <Input
            label="Label Alamat"
            requiredMark
            placeholder="Contoh: Rumah, Kantor"
            value={form.label}
            onChange={(event) => updateField('label', event.target.value)}
            error={errors.label}
          />
          <Input
            label="Nama Penerima"
            requiredMark
            value={form.recipient}
            onChange={(event) => updateField('recipient', event.target.value)}
            error={errors.recipient}
          />
          <Input
            label="Nomor HP Penerima"
            requiredMark
            inputMode="numeric"
            value={form.phone}
            onChange={(event) => updateField('phone', event.target.value)}
            error={errors.phone}
          />
          <Input
            label="Alamat Lengkap"
            requiredMark
            placeholder="Jalan, nomor rumah, kecamatan"
            value={form.street}
            onChange={(event) => updateField('street', event.target.value)}
            error={errors.street}
          />
          <div className="row" style={{ gap: 10 }}>
            <Input
              label="Kota"
              requiredMark
              value={form.city}
              onChange={(event) => updateField('city', event.target.value)}
              error={errors.city}
              containerClassName="grow"
            />
            <Input
              label="Provinsi"
              requiredMark
              value={form.province}
              onChange={(event) => updateField('province', event.target.value)}
              error={errors.province}
              containerClassName="grow"
            />
          </div>
          <Input
            label="Kode Pos"
            requiredMark
            inputMode="numeric"
            maxLength={5}
            value={form.postalCode}
            onChange={(event) => updateField('postalCode', event.target.value.replace(/\D/g, ''))}
            error={errors.postalCode}
          />
          <button
            type="button"
            className="toggle-row"
            onClick={() => updateField('isPrimary', !form.isPrimary)}
            aria-pressed={Boolean(form.isPrimary)}
          >
            <span>
              <span className="toggle-row__label" style={{ display: 'block' }}>
                Jadikan alamat utama
              </span>
              <span className="toggle-row__desc">Dipakai otomatis saat checkout</span>
            </span>
            <span className={`switch${form.isPrimary ? ' is-on' : ''}`} aria-hidden="true" />
          </button>
          {errors.general && (
            <p className="field-error" role="alert">
              <Icon name="error" size={14} />
              {errors.general}
            </p>
          )}
          <div className="row" style={{ gap: 10 }}>
            <Button variant="secondary" block onClick={() => setSheetOpen(false)} disabled={saving}>
              Batal
            </Button>
            <Button type="submit" block loading={saving} icon="save">
              Simpan
            </Button>
          </div>
        </form>
      </BottomSheet>
    </div>
  );
}
