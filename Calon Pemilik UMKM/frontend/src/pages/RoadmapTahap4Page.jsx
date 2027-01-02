import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ExternalLink } from 'lucide-react';
import { AppContainer, PageHeader, BottomNav, Card, Badge, Button, FileUpload, LoadingState, ErrorState, Toast } from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const REQUIRED = ['nib', 'npwp'];
const BADGE = { Disetujui: 'success', 'Menunggu verifikasi': 'warning', Ditolak: 'danger' };

// Panduan proses tiap dokumen. Dua langkah terakhir selalu: unggah, lalu verifikasi.
const GUIDE = {
  nib: [
    'Siapkan NIK/KTP, email, nomor HP, dan alamat usaha',
    'Buat akun di portal OSS (oss.go.id)',
    'Isi data usaha: nama, jenis usaha (kode KBLI), lokasi, dan modal',
    'Setujui pernyataan, terbitkan, lalu unduh NIB',
  ],
  npwp: [
    'Siapkan NIK/KTP, KK, email, dan nomor HP',
    'Buka Coretax DJP, lalu daftar atau aktivasi akun (NIK dipakai sebagai NPWP orang pribadi)',
    'Lengkapi data diri dan usaha, lalu kirim',
    'Unduh kartu atau bukti NPWP',
  ],
  rekening: [
    'Pilih bank dan cek syarat rekening usahanya',
    'Siapkan KTP, NPWP, dan NIB',
    'Buka rekening di cabang atau aplikasi bank',
    'Simpan bukti pembukaan rekening',
  ],
};
const PORTAL = { npwp: 'https://coretaxdjp.pajak.go.id/' };

function Steps({ doc }) {
  const steps = [...(GUIDE[doc.key] || []), 'Unggah dokumen di sini', 'Verifikasi pemda'];
  // Langkah yang sedang berjalan, mengikuti status dokumen
  const active = { Disetujui: steps.length, 'Menunggu verifikasi': steps.length - 1, Ditolak: steps.length - 2 }[doc.status] ?? 0;
  return (
    <div className="stack-2">
      <span className="text-sm" style={{ fontWeight: 700 }}>Langkah pengurusan:</span>
      <div className="legal-stepper">
        {steps.map((label, i) => (
          <div key={label} className="legal-step">
            <span className={`legal-step__dot is-${i < active ? 'done' : i === active ? 'active' : 'pending'}`} />
            <span style={{ fontWeight: i === active ? 700 : 500 }}>{label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

export function RoadmapTahap4Page() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [uploadingKey, setUploadingKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      setDocs(await calonPemilikService.getLegalDocs());
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 4.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpload = async (docKey, file) => {
    setUploadingKey(docKey);
    try {
      const res = await calonPemilikService.uploadLegalProof(docKey, file);
      setDocs(res.documents);
      setToast('Dokumen terkirim, menunggu verifikasi pemda.');
    } catch (err) {
      setToast(err?.message || 'Gagal mengunggah bukti.');
    } finally {
      setUploadingKey('');
    }
  };

  const handleNext = async () => {
    setSaving(true);
    try {
      await calonPemilikService.saveLegalDocs(docs, true);
      navigate('/roadmap/tahap/5');
    } catch (err) {
      setToast(err?.message || 'Belum bisa lanjut ke Tahap 5.');
    } finally {
      setSaving(false);
    }
  };

  const approved = REQUIRED.every((key) => docs.some((d) => d.key === key && d.status === 'Disetujui'));
  // Urutkan: NIB, NPWP, lalu yang opsional
  const sorted = [...docs].sort((a, b) => ((REQUIRED.indexOf(a.key) + 3) % 3) - ((REQUIRED.indexOf(b.key) + 3) % 3));

  return (
    <AppContainer>
      <PageHeader title="Legal & Perizinan" backTo="/roadmap" />

      <main className="nb-main-content">
        <p className="text-muted m-0">
          Tahap 4 dari 5. Ajukan di portal resmi, lalu unggah dokumen yang sudah terbit untuk diverifikasi pemda.
        </p>

        {loading && <LoadingState message="Memuat daftar dokumen..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && (
          <>
            {sorted.map((doc) => (
              <Card key={doc.key} className="stack-3">
                <div className="row-between">
                  <div>
                    <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{doc.title}</strong>
                    <span className="text-muted">{REQUIRED.includes(doc.key) ? 'Wajib' : 'Opsional'}</span>
                  </div>
                  <Badge variant={BADGE[doc.status] || 'neutral'}>{doc.status}</Badge>
                </div>

                {doc.status === 'Ditolak' && (
                  <div
                    role="alert"
                    style={{ padding: 'var(--space-4)', borderRadius: 'var(--radius-lg)', background: 'var(--color-danger-50)', border: '1px solid var(--color-danger-100)' }}
                  >
                    <strong style={{ fontSize: 'var(--text-sm)', color: 'var(--color-danger-700)' }}>Catatan dari pemda</strong>
                    <p className="m-0 text-sm" style={{ whiteSpace: 'pre-wrap' }}>
                      {doc.reviewNote || 'Belum ada catatan.'}
                    </p>
                    <p className="text-muted m-0">Perbaiki dokumen, lalu unggah ulang.</p>
                  </div>
                )}

                <Steps doc={doc} />

                {doc.status !== 'Disetujui' && (
                  <>
                    {doc.portalUrl && (
                      <a href={PORTAL[doc.key] || doc.portalUrl} target="_blank" rel="noopener noreferrer" className="nb-btn nb-btn--outline nb-btn--full">
                        <span>{doc.portalLabel || 'Buka Portal Resmi'}</span>
                        <ExternalLink size={16} />
                      </a>
                    )}
                    <FileUpload
                      compact
                      label="Unggah Dokumen (PDF / Foto)"
                      accept=".pdf,image/*"
                      existingFileName={doc.fileName}
                      uploading={uploadingKey === doc.key}
                      onUpload={(file) => handleUpload(doc.key, file)}
                    />
                  </>
                )}
              </Card>
            ))}

            <div className="stack-2">
              <Button variant="outline" fullWidth onClick={loadData}>Cek Status Verifikasi</Button>
              <Button variant="primary" size="lg" fullWidth disabled={!approved} loading={saving} onClick={handleNext}>
                Lanjut ke Tahap 5
              </Button>
              {!approved && <p className="text-muted text-center m-0">Terbuka setelah NIB dan NPWP disetujui.</p>}
            </div>
          </>
        )}
      </main>

      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}