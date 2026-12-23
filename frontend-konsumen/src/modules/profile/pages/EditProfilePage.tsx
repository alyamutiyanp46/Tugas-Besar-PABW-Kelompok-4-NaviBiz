import { useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { Input } from '../../../shared/components/Field';
import { Avatar } from '../../../shared/components/Primitives';
import { FileUpload } from '../../../shared/components/FileUpload';
import type { UploadedFile } from '../../../shared/components/FileUpload';
import { useAuth } from '../../auth/context/AuthContext';
import { useToast } from '../../../shared/context/ToastContext';
import { profileService } from '../services/profileService';
import { uploadService } from '../../../shared/services/uploadService';
import { ApiError, getErrorMessage } from '../../../shared/services/api';

interface FormErrors {
  name?: string;
  email?: string;
  phone?: string;
  location?: string;
  general?: string;
}

/** Sub-halaman profil — edit profil (menu "Profil Saya"). */
export default function EditProfilePage() {
  const navigate = useNavigate();
  const { user, setUser } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [location, setLocation] = useState(user?.location ?? '');
  const [avatar, setAvatar] = useState<UploadedFile | null>(null);
  const [rawFile, setRawFile] = useState<File | null>(null);
  const [errors, setErrors] = useState<FormErrors>({});
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (name.trim().length < 3) next.name = 'Nama minimal 3 karakter.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) next.email = 'Format email tidak valid.';
    const digits = phone.replace(/\D/g, '');
    if (digits.length < 9 || digits.length > 14) next.phone = 'Nomor HP harus 9-14 digit angka.';
    if (location.trim().length < 3) next.location = 'Lokasi wajib diisi.';
    return next;
  };

  const handleSubmit = async (event: FormEvent) => {
    event.preventDefault();
    const nextErrors = validate();
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    setSaving(true);
    try {
      let avatarUrl = user.avatarUrl ?? null;
      if (rawFile) {
        const uploaded = await uploadService.uploadImage(rawFile);
        avatarUrl = uploaded.url;
      }
      const updated = await profileService.updateProfile({
        name: name.trim(),
        email: email.trim(),
        phone: phone.replace(/\D/g, ''),
        location: location.trim(),
        avatarUrl,
      });
      setUser(updated);
      toast('Profil berhasil diperbarui.', 'success');
      navigate(-1);
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        setErrors({ ...error.fieldErrors, general: getErrorMessage(error) });
      } else {
        setErrors({ general: getErrorMessage(error) });
      }
      toast(getErrorMessage(error), 'error');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="page">
      <TopBar title="Edit Profil" />

      <form className="page-content" onSubmit={handleSubmit} noValidate>
        <div className="stack" style={{ alignItems: 'center', marginBottom: 20 }}>
          <Avatar name={name || user.name} size="xl" ring />
          <div style={{ width: '100%' }}>
            <FileUpload
              value={avatar}
              onChange={setAvatar}
              onRawFile={setRawFile}
              maxSizeMB={2}
              title="Unggah foto profil baru"
            />
          </div>
        </div>

        <div className="form-grid">
          <Input
            label="Nama Lengkap"
            requiredMark
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setErrors((prev) => ({ ...prev, name: undefined }));
            }}
            error={errors.name}
            autoComplete="name"
          />
          <Input
            label="Email"
            type="email"
            requiredMark
            value={email}
            onChange={(event) => {
              setEmail(event.target.value);
              setErrors((prev) => ({ ...prev, email: undefined }));
            }}
            error={errors.email}
            autoComplete="email"
          />
          <Input
            label="Nomor HP"
            prefix="+62"
            inputMode="numeric"
            requiredMark
            value={phone}
            onChange={(event) => {
              setPhone(event.target.value);
              setErrors((prev) => ({ ...prev, phone: undefined }));
            }}
            error={errors.phone}
            autoComplete="tel-national"
          />
          <Input
            label="Lokasi"
            requiredMark
            icon="location_on"
            value={location}
            onChange={(event) => {
              setLocation(event.target.value);
              setErrors((prev) => ({ ...prev, location: undefined }));
            }}
            error={errors.location}
            placeholder="Contoh: Bandung, Jawa Barat"
          />
          {errors.general && (
            <p className="field-error" role="alert">
              <Icon name="error" size={14} />
              {errors.general}
            </p>
          )}
        </div>

        <div style={{ marginTop: 20 }}>
          <Button type="submit" size="lg" block icon="save" loading={saving}>
            Simpan Perubahan
          </Button>
        </div>
      </form>
    </div>
  );
}
