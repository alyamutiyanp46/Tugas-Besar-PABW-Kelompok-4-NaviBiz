import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ChevronDown, ChevronUp, FileText, ExternalLink } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Card,
  Badge,
  Button,
  FileUpload,
  LoadingState,
  ErrorState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const SUMMARY_ROWS = [
  { doc: 'NIB', prioritas: 'Utama', key: 'nib' },
  { doc: 'NPWP', prioritas: 'Pendukung', key: 'npwp' },
  { doc: 'Rekening Bisnis', prioritas: 'Pendukung', key: 'rekening' },
  { doc: 'PIRT', prioritas: 'Khusus', key: 'khusus' },
  { doc: 'Halal MUI', prioritas: 'Khusus', key: 'khusus' },
];

export function RoadmapTahap4Page() {
  const navigate = useNavigate();
  const [docs, setDocs] = useState([]);
  const [openKey, setOpenKey] = useState('nib');
  const [uploadingKey, setUploadingKey] = useState('');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await calonPemilikService.getLegalDocs();
      setDocs(res);
    } catch (err) {
      setError(err?.message || 'Gagal memuat Tahap 4.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUploadProof = async (docKey, file) => {
    setUploadingKey(docKey);
    try {
      const res = await calonPemilikService.uploadLegalProof(docKey, file);
      setDocs(res.documents);
      setToast(`Bukti "${file.name}" berhasil diunggah!`);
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
      setToast(err?.message || 'Gagal menyimpan Tahap 4.');
    } finally {
      setSaving(false);
    }
  };

  const getStatusByKey = (key) => docs.find((d) => d.key === key)?.status || 'On Progres';

  return (
    <AppContainer>
      <PageHeader title="Legal & Perizinan" backTo="/roadmap" />

      <main className="nb-main-content">
        <div className="stack-2">
          <div className="row-between">
            <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
              Tahap 4 dari 5
            </span>
            <span className="text-muted" style={{ fontWeight: 700 }}>80% Selesai</span>
          </div>
          <div className="step-segments" style={{ gridTemplateColumns: 'repeat(5, 1fr)' }}>
            {[1, 2, 3, 4, 5].map((n) => (
              <span key={n} className={`step-segment ${n < 4 ? 'is-done' : n === 4 ? 'is-active' : ''}`} />
            ))}
          </div>
        </div>

        {loading && <LoadingState message="Memuat daftar dokumen legalitas..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadData} />}

        {!loading && !error && (
          <>
            <div className="stack-3">
              {docs.map((doc) => {
                const isOpen = openKey === doc.key;
                const badgeVar = doc.status === 'Selesai' ? 'success' : doc.status === 'On Progres' ? 'warning' : 'neutral';

                return (
                  <Card key={doc.key} className="stack-3">
                    <button
                      type="button"
                      className="accordion-trigger"
                      onClick={() => setOpenKey(isOpen ? '' : doc.key)}
                      aria-expanded={isOpen}
                    >
                      <div className="row-center" style={{ minWidth: 0 }}>
                        <span className="smart-menu-card__icon tone-blue" style={{ width: 38, height: 38, flexShrink: 0 }}>
                          <FileText size={18} />
                        </span>
                        <div style={{ minWidth: 0 }}>
                          <strong style={{ display: 'block', fontSize: 'var(--text-sm)' }}>{doc.title}</strong>
                          <span className="text-muted" style={{ display: 'block' }}>{doc.subtitle}</span>
                        </div>
                      </div>
                      {isOpen ? <ChevronUp size={18} color="var(--color-text-tertiary)" /> : <ChevronDown size={18} color="var(--color-text-tertiary)" />}
                    </button>

                    {isOpen && (
                      <div className="stack-3" style={{ paddingTop: 6, borderTop: '1px solid var(--color-border-subtle)' }}>
                        <div>
                          <Badge variant={badgeVar}>{doc.status}</Badge>
                        </div>

                        {doc.steps && (
                          <div className="stack-2">
                            <span className="text-sm" style={{ fontWeight: 700 }}>Progres Pengurusan:</span>
                            <div className="nb-progress-bar" style={{ height: 6 }}>
                              <div className="nb-progress-bar__fill" style={{ width: '55%' }} />
                            </div>
                            <div className="legal-stepper">
                              {doc.steps.map((s) => (
                                <div key={s.label} className="legal-step">
                                  <span className={`legal-step__dot is-${s.status}`} />
                                  <span style={{ fontWeight: s.status === 'active' ? 700 : 500, color: s.status === 'active' ? 'var(--color-primary-700)' : 'inherit' }}>
                                    {s.label}
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {doc.notes && (
                          <p className="text-muted m-0" style={{ lineHeight: 1.5 }}>{doc.notes}</p>
                        )}

                        {doc.portalUrl && (
                          <a
                            href={doc.portalUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="nb-btn nb-btn--primary nb-btn--full"
                          >
                            <span>{doc.portalLabel || 'Buka Portal Resmi'}</span>
                            <ExternalLink size={16} />
                          </a>
                        )}

                        <FileUpload
                          compact
                          label="Unggah Bukti (PDF / Foto)"
                          accept=".pdf,image/*"
                          existingFileName={doc.fileName}
                          uploading={uploadingKey === doc.key}
                          onUpload={(file) => handleUploadProof(doc.key, file)}
                        />
                      </div>
                    )}
                  </Card>
                );
              })}
            </div>

            <Card className="stack-2">
              <h2 className="section-title" style={{ color: 'var(--color-primary-700)' }}>Ringkasan Legalitas</h2>
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Dokumen</th>
                    <th>Prioritas</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {SUMMARY_ROWS.map((r) => {
                    const st = getStatusByKey(r.key);
                    return (
                      <tr key={r.doc}>
                        <td><strong>{r.doc}</strong></td>
                        <td>{r.prioritas}</td>
                        <td>
                          <Badge variant={st === 'Selesai' ? 'success' : st === 'On Progres' ? 'warning' : 'neutral'}>
                            {st}
                          </Badge>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </Card>

            <div className="stack-2">
              <Button variant="primary" size="lg" fullWidth loading={saving} onClick={handleNext}>
                Simpan &amp; Lanjut ke Tahap 5
              </Button>
              <Button variant="outline" fullWidth onClick={() => navigate('/roadmap')}>
                Kembali
              </Button>
            </div>
          </>
        )}
      </main>

      <BottomNav />
      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
