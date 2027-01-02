import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Icon } from '../../../shared/components/Icon';
import { Button } from '../../../shared/components/Button';
import { TopBar } from '../../../shared/components/AppHeader';
import { Input } from '../../../shared/components/Field';
import { useToast } from '../../../shared/context/ToastContext';
import { authService } from '../../auth/services/authService';
import { ApiError, getErrorMessage } from '../../../shared/services/api';

/** Sub-halaman profil — ubah password akun yang sedang login. */
export default function ChangePasswordPage() {
    const navigate = useNavigate();
    const { toast } = useToast();
    const [form, setForm] = useState({
        currentPassword: '',
        newPassword: '',
        newPassword_confirmation: '',
    });
    const [errors, setErrors] = useState({});
    const [saving, setSaving] = useState(false);

    const setField = (key) => (event) => {
        const value = event.target.value;
        setForm((prev) => ({ ...prev, [key]: value }));
        setErrors((prev) => ({ ...prev, [key]: undefined, general: undefined }));
    };

    const validate = () => {
        const next = {};
        if (!form.currentPassword) next.currentPassword = 'Password saat ini wajib diisi.';
        if (form.newPassword.length < 8) next.newPassword = 'Password baru minimal 8 karakter.';
        if (form.newPassword && form.newPassword === form.currentPassword) {
            next.newPassword = 'Password baru harus berbeda dari password saat ini.';
        }
        if (form.newPassword !== form.newPassword_confirmation) {
            next.newPassword_confirmation = 'Konfirmasi password tidak cocok.';
        }
        return next;
    };

    const handleSubmit = async (event) => {
        event.preventDefault();
        const nextErrors = validate();
        setErrors(nextErrors);
        if (Object.keys(nextErrors).length > 0) return;

        setSaving(true);
        try {
            await authService.changePassword(form);
            toast('Password berhasil diubah.', 'success');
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

    return (<div className="page">
      <TopBar title="Ubah Password"/>

      <form className="page-content" onSubmit={handleSubmit} noValidate>
        <div className="subpage-card" style={{ marginBottom: 14 }}>
          <p className="text-sm text-secondary" style={{ margin: 0, lineHeight: 1.6 }}>
            Gunakan password yang kuat dan mudah kamu ingat. Setelah berhasil diubah, gunakan password baru saat masuk berikutnya.
          </p>
        </div>

        <div className="form-grid">
          <Input label="Password Saat Ini" type="password" requiredMark value={form.currentPassword}
            onChange={setField('currentPassword')} error={errors.currentPassword} autoComplete="current-password"/>
          <Input label="Password Baru" type="password" requiredMark value={form.newPassword}
            onChange={setField('newPassword')} error={errors.newPassword} hint="Minimal 8 karakter." autoComplete="new-password"/>
          <Input label="Konfirmasi Password Baru" type="password" requiredMark value={form.newPassword_confirmation}
            onChange={setField('newPassword_confirmation')} error={errors.newPassword_confirmation} autoComplete="new-password"/>
          {errors.general && (<p className="field-error" role="alert">
              <Icon name="error" size={14}/>
              {errors.general}
            </p>)}
        </div>

        <div style={{ marginTop: 20 }}>
          <Button type="submit" size="lg" block icon="lock_reset" loading={saving}>
            Simpan Password
          </Button>
        </div>
      </form>
    </div>);
}
