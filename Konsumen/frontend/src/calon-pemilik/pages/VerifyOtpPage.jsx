import { useEffect, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { PhoneCall } from 'lucide-react';
import { AppContainer, PageHeader, Button } from '../shared/components/index.js';
import { useAuth } from '../shared/auth/AuthContext.jsx';

export function VerifyOtpPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { verifyOtp } = useAuth();
  const phone = location.state?.phone || '812-3456-7890';

  const [digits, setDigits] = useState(['', '', '', '', '', '']);
  const [countdown, setCountdown] = useState(60);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const refs = useRef([]);

  useEffect(() => {
    if (countdown <= 0) return;
    const timer = setInterval(() => setCountdown((c) => Math.max(0, c - 1)), 1000);
    return () => clearInterval(timer);
  }, [countdown]);

  const handleChange = (idx, value) => {
    const clean = value.replace(/\D/g, '').slice(-1);
    const next = [...digits];
    next[idx] = clean;
    setDigits(next);
    setError('');
    if (clean && idx < 5) refs.current[idx + 1]?.focus();
  };

  const handleKeyDown = (idx, e) => {
    if (e.key === 'Backspace' && !digits[idx] && idx > 0) {
      refs.current[idx - 1]?.focus();
    }
  };

  const handleVerify = async () => {
    const code = digits.join('');
    if (code.length < 6) {
      setError('Masukkan 6 digit kode OTP.');
      return;
    }
    setLoading(true);
    try {
      await verifyOtp({ otp: code });
      navigate('/register-success', { replace: true });
    } catch (err) {
      setError(err?.message || 'Kode OTP tidak valid.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppContainer white>
      <PageHeader transparent onBack={() => navigate('/register')} />
      <div className="auth-body" style={{ alignItems: 'center', textAlign: 'center', paddingTop: 28 }}>
        <span
          className="role-card__icon role-card__icon--blue"
          style={{ width: 64, height: 64 }}
          aria-hidden="true"
        >
          <PhoneCall size={28} />
        </span>

        <div className="auth-heading">
          <h1 className="auth-title">Verifikasi OTP</h1>
          <p className="auth-subtitle">
            Kode OTP 6 digit telah dikirim ke WhatsApp
            <br />
            <strong style={{ color: 'var(--color-text-primary)' }}>+62 {phone}</strong>
          </p>
        </div>

        <div className="otp-row w-full" aria-label="Kode OTP 6 digit">
          {digits.map((digit, idx) => (
            <input
              key={idx}
              ref={(el) => {
                refs.current[idx] = el;
              }}
              type="text"
              inputMode="numeric"
              maxLength={1}
              className="otp-box"
              value={digit}
              onChange={(e) => handleChange(idx, e.target.value)}
              onKeyDown={(e) => handleKeyDown(idx, e)}
              aria-label={`Digit OTP ${idx + 1}`}
            />
          ))}
        </div>

        <p className="text-muted m-0">
          Tidak menerima kode?{' '}
          {countdown > 0 ? (
            <strong style={{ color: 'var(--color-primary-600)' }}>Kirim ulang ({countdown}s)</strong>
          ) : (
            <button type="button" className="auth-link" onClick={() => setCountdown(60)}>
              Kirim ulang
            </button>
          )}
        </p>

        {error && <div className="auth-error-banner w-full">{error}</div>}

        <Button variant="primary" size="lg" fullWidth loading={loading} onClick={handleVerify}>
          Verifikasi
        </Button>

        <p className="text-muted m-0">Mode mock: masukkan 6 angka bebas (mis. 123456).</p>
      </div>
    </AppContainer>
  );
}
