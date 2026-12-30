import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { AlertTriangle, RotateCcw, UserPlus } from 'lucide-react';
import { Modal } from './Modal.jsx';
import { Button } from './Button.jsx';
import { calonPemilikService } from '../../services/calonPemilikService.js';
import { useAuth } from '../auth/AuthContext.jsx';

export function ResetQuizModal({ open, onClose, onConfirmed }) {
  const navigate = useNavigate();
  const { logout } = useAuth();
  const [resetting, setResetting] = useState(false);
  const [errMsg, setErrMsg] = useState('');

  const handleConfirmReset = async () => {
    setResetting(true);
    setErrMsg('');
    try {
      await calonPemilikService.resetQuizAndData();
      onClose?.();
      if (onConfirmed) {
        onConfirmed();
      } else {
        navigate('/quiz', { replace: true });
      }
    } catch (err) {
      setErrMsg(err?.message || 'Gagal mereset data quiz.');
    } finally {
      setResetting(false);
    }
  };

  const handleSwitchAccount = async () => {
    onClose?.();
    await logout();
    navigate('/login', { replace: true });
  };

  return (
    <Modal open={open} onClose={onClose} title="Ulang Quiz & Reset Data?">
      <div className="stack-4">
        <div
          className="stack-2"
          style={{
            padding: 'var(--space-3) var(--space-4)',
            borderRadius: 'var(--radius-md)',
            background: 'var(--color-danger-50)',
            border: '1px solid var(--color-danger-100)',
          }}
        >
          <div className="row-center" style={{ color: 'var(--color-danger-700)', fontWeight: 700, fontSize: 'var(--text-sm)' }}>
            <AlertTriangle size={18} />
            <span>Perhatian: Semua Progres Akan Direset</span>
          </div>
          <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
            Mengulang quiz akan <strong>mereset seluruh data perencanaan usaha</strong> pada akun ini:
            progres Roadmap (kembali ke Tahap 1 / 0%), Ide &amp; Validasi (Tahap 1), Kalkulator Modal (Tahap 2),
            Mini Business Plan (Tahap 3), Dokumen Legalitas (Tahap 4), Persiapan Buka (Tahap 5), serta Lokasi Tersimpan di Peta.
          </p>
        </div>

        <div className="bplan-info-box stack-2">
          <strong style={{ color: 'var(--color-primary-700)', fontSize: 'var(--text-xs)' }}>
            Ingin membandingkan bidang usaha lain?
          </strong>
          <p className="m-0" style={{ fontSize: 'var(--text-xs)', lineHeight: 1.5 }}>
            Supaya rencana usaha yang sekarang tidak hilang, silakan <strong>login menggunakan akun lain</strong> atau daftar akun baru.
          </p>
        </div>

        {errMsg && <div className="auth-error-banner">{errMsg}</div>}

        <div className="stack-2">
          <Button
            variant="danger"
            fullWidth
            loading={resetting}
            leftIcon={<RotateCcw size={16} />}
            onClick={handleConfirmReset}
          >
            Ya, Reset &amp; Ulang Quiz
          </Button>
          <Button
            variant="outline"
            fullWidth
            disabled={resetting}
            leftIcon={<UserPlus size={16} />}
            onClick={handleSwitchAccount}
          >
            Login dengan Akun Lain
          </Button>
          <Button variant="ghost" fullWidth disabled={resetting} onClick={onClose}>
            Batal
          </Button>
        </div>
      </div>
    </Modal>
  );
}
