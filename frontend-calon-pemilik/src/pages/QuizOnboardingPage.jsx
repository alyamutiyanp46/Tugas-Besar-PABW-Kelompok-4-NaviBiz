import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, HelpCircle, Store, UtensilsCrossed, ShoppingBag, Croissant, Sparkles } from 'lucide-react';
import {
  AppContainer,
  PageHeader,
  BottomNav,
  Button,
  Badge,
  Card,
  Input,
  Modal,
  LoadingState,
  ErrorState,
  Toast,
} from '../shared/components/index.js';
import { calonPemilikService } from '../services/calonPemilikService.js';

const TONE_ICONS = {
  warning: UtensilsCrossed,
  primary: ShoppingBag,
  pink: Croissant,
};

export function QuizOnboardingPage() {
  const navigate = useNavigate();
  const [phase, setPhase] = useState('intro'); // 'intro' | 'questions' | 'result'
  const [questions, setQuestions] = useState([]);
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState({});
  const [customBidang, setCustomBidang] = useState('');
  const [recs, setRecs] = useState([]);
  const [detailRec, setDetailRec] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');

  const loadQuestions = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await calonPemilikService.getQuizQuestions();
      setQuestions(data);
    } catch (err) {
      setError(err?.message || 'Gagal memuat pertanyaan quiz.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadQuestions();
  }, []);

  const currentQ = questions[step];
  const pct = questions.length > 0 ? Math.round(((step + 1) / questions.length) * 100) : 0;

  const isOtherSelected = currentQ?.id === 'bidangUsaha' && answers.bidangUsaha === 'Lainnya';
  const canProceed = Boolean(answers[currentQ?.id]) && (!isOtherSelected || customBidang.trim().length > 0);

  const handleSelectOption = (option) => {
    setAnswers((prev) => ({ ...prev, [currentQ.id]: option }));
    if (currentQ.id === 'bidangUsaha' && option !== 'Lainnya') {
      setCustomBidang('');
    }
  };

  const handleNext = async () => {
    const finalAnswers =
      answers.bidangUsaha === 'Lainnya' && customBidang.trim()
        ? { ...answers, bidangUsaha: customBidang.trim() }
        : answers;

    if (step < questions.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    setSubmitting(true);
    try {
      const result = await calonPemilikService.submitQuiz(finalAnswers);
      setRecs(result);
      setPhase('result');
    } catch (err) {
      setError(err?.message || 'Gagal memproses hasil quiz.');
    } finally {
      setSubmitting(false);
    }
  };

  const handlePickRec = async (rec) => {
    await calonPemilikService.selectRecommendation(rec);
    setToast(`${rec.name} dipilih sebagai referensi usahamu!`);
    setTimeout(() => navigate('/dashboard'), 900);
  };

  if (phase === 'intro') {
    return (
      <AppContainer>
        <div className="splash-screen">
          <div />
          <div className="splash-center">
            <h1 className="splash-brand" style={{ fontSize: 'var(--text-2xl)', lineHeight: 1.3 }}>
              Sebelum memulai,
              <br />
              kenali dulu profil bisnismu!
            </h1>
            <div className="splash-illustration" aria-hidden="true">
              <Store size={76} strokeWidth={1.6} color="#ffffff" />
            </div>
            <p className="splash-tagline">
              Jawab 5 pertanyaan singkat dan AI kami akan merekomendasikan jenis usaha terbaik untukmu.
            </p>
          </div>
          <Button
            variant="secondary"
            size="lg"
            fullWidth
            onClick={() => setPhase('questions')}
          >
            Mulai Sekarang
          </Button>
        </div>
      </AppContainer>
    );
  }

  return (
    <AppContainer>
      <PageHeader
        title="NaviBiz"
        onBack={() => (phase === 'result' ? setPhase('questions') : step > 0 ? setStep(step - 1) : navigate('/dashboard'))}
        rightAction={
          <button
            type="button"
            className="nb-btn nb-btn--ghost nb-btn--sm"
            onClick={() => setHelpOpen(true)}
            rightIcon={null}
          >
            <HelpCircle size={16} /> Bantuan
          </button>
        }
      />

      <main className={`nb-main-content ${phase === 'result' ? '' : 'nb-main-content--no-nav'}`}>
        {loading && <LoadingState message="Menyiapkan quiz profil bisnis..." />}
        {!loading && error && <ErrorState description={error} onRetry={loadQuestions} />}

        {!loading && !error && phase === 'questions' && currentQ && (
          <div className="stack-4" style={{ flex: 1 }}>
            <div className="stack-2">
              <div className="row-between">
                <span style={{ fontSize: 'var(--text-xs)', fontWeight: 700, color: 'var(--color-primary-700)' }}>
                  Pertanyaan {currentQ.number} dari {questions.length}
                </span>
                <span className="text-muted" style={{ fontWeight: 700 }}>
                  {pct}% Selesai
                </span>
              </div>
              <div className="step-segments" style={{ gridTemplateColumns: `repeat(${questions.length}, 1fr)` }}>
                {questions.map((q, idx) => (
                  <span key={q.id} className={`step-segment ${idx < step ? 'is-done' : idx === step ? 'is-active' : ''}`} />
                ))}
              </div>
            </div>

            <div className="quiz-card">
              <span className="quiz-number">{currentQ.number}</span>
              <h2 className="m-0" style={{ fontSize: 'var(--text-lg)', fontWeight: 800, color: 'var(--color-text-primary)', lineHeight: 1.35 }}>
                {currentQ.question}
              </h2>
              <p className="text-muted m-0" style={{ lineHeight: 1.5 }}>{currentQ.helper}</p>
            </div>

            <div className="stack-2" role="radiogroup" aria-label={currentQ.question}>
              {currentQ.options.map((opt) => {
                const selected = answers[currentQ.id] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    role="radio"
                    aria-checked={selected}
                    className={`quiz-option ${selected ? 'is-selected' : ''}`}
                    onClick={() => handleSelectOption(opt)}
                  >
                    <span>{opt}</span>
                    <span className="quiz-radio" aria-hidden="true">
                      {selected && <Check size={13} color="#fff" strokeWidth={3} />}
                    </span>
                  </button>
                );
              })}

              {isOtherSelected && (
                <div style={{ marginTop: 4 }}>
                  <Input
                    label="Sebutkan bidang usaha yang kamu inginkan"
                    required
                    placeholder="cth: Kerajinan tangan, Coffee shop, Fotografi..."
                    value={customBidang}
                    onChange={(e) => setCustomBidang(e.target.value)}
                  />
                </div>
              )}
            </div>

            <div className="mini-grid-2" style={{ marginTop: 'auto', paddingTop: 12 }}>
              <Button
                variant="outline"
                onClick={() => (step > 0 ? setStep(step - 1) : setPhase('intro'))}
              >
                Sebelumnya
              </Button>
              <Button
                variant={step === questions.length - 1 ? 'success' : 'primary'}
                disabled={!canProceed}
                loading={submitting}
                onClick={handleNext}
              >
                {step === questions.length - 1 ? 'Selesai' : 'Berikutnya'}
              </Button>
            </div>
          </div>
        )}

        {!loading && !error && phase === 'result' && recs.length > 0 && (
          <div className="stack-4">
            <div className="text-center stack-2">
              <span style={{ fontSize: 'var(--text-xs)', fontWeight: 800, color: 'var(--color-primary-600)' }}>
                TOP 3
              </span>
              <h2 className="m-0" style={{ fontSize: 'var(--text-xl)', fontWeight: 800 }}>
                Rekomendasi Usahamu!
              </h2>
              <p className="text-muted m-0">Berdasarkan profilmu, ini usaha terbaik untukmu!</p>
            </div>

            {(() => {
              const top = recs[0];
              const TopIcon = TONE_ICONS[top.imageTone] || UtensilsCrossed;
              return (
                <Card className="stack-3">
                  <div className="rec-hero-visual">
                    <TopIcon size={48} strokeWidth={1.8} />
                    <Badge variant="success">
                      <Sparkles size={12} /> Pilihan Terbaik AI
                    </Badge>
                  </div>
                  <div className="row-between" style={{ alignItems: 'flex-start' }}>
                    <div>
                      <h3 className="m-0" style={{ fontSize: 'var(--text-lg)', fontWeight: 800 }}>{top.name}</h3>
                      <p className="text-muted m-0">Sektor: {top.sector}</p>
                    </div>
                    <Badge variant="success">{top.matchScore}% Cocok</Badge>
                  </div>
                  <ul className="stack-2" style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                    {top.reasons.map((r) => (
                      <li key={r} className="row-center" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-text-secondary)' }}>
                        <Check size={15} color="var(--color-success-600)" strokeWidth={2.5} />
                        <span>{r}</span>
                      </li>
                    ))}
                  </ul>
                  <div className="mini-grid-2">
                    <Button variant="primary" onClick={() => handlePickRec(top)}>
                      Pilih Ini
                    </Button>
                    <Button variant="outline" onClick={() => setDetailRec(top)}>
                      Lihat Detail
                    </Button>
                  </div>
                </Card>
              );
            })()}

            <div className="stack-2">
              <h3 className="section-title">Pilihan Lainnya</h3>
              {recs.slice(1).map((item) => {
                const AltIcon = TONE_ICONS[item.imageTone] || ShoppingBag;
                return (
                  <Card key={item.id} compact className="row-between">
                    <div className="row-center" style={{ minWidth: 0 }}>
                      <span className={`rec-alt-thumb tone-${item.imageTone === 'pink' ? 'pink' : 'blue'}`}>
                        <AltIcon size={22} />
                      </span>
                      <div>
                        <p className="m-0" style={{ fontSize: 'var(--text-sm)', fontWeight: 700 }}>{item.name}</p>
                        <p className="m-0" style={{ fontSize: 'var(--text-xs)', color: 'var(--color-warning-600)', fontWeight: 700 }}>
                          {item.matchScore}% Cocok
                        </p>
                      </div>
                    </div>
                    <Button variant="outline" size="sm" onClick={() => setDetailRec(item)}>
                      Detail
                    </Button>
                  </Card>
                );
              })}
            </div>

            <div className="stack-2">
              <Button variant="dark" size="lg" fullWidth pill onClick={() => navigate('/dashboard')}>
                Lanjut ke Beranda
              </Button>
              <p className="text-muted text-center m-0">
                Atau{' '}
                <button
                  type="button"
                  className="auth-link"
                  onClick={() => {
                    setStep(0);
                    setPhase('questions');
                  }}
                >
                  Ulangi Quiz
                </button>{' '}
                untuk hasil berbeda.
              </p>
            </div>
          </div>
        )}
      </main>

      {phase === 'result' && <BottomNav />}

      <Modal open={Boolean(detailRec)} onClose={() => setDetailRec(null)} title={detailRec?.name}>
        {detailRec && (
          <div className="stack-3">
            <Badge variant="success">{detailRec.matchScore}% Cocok • {detailRec.sector}</Badge>
            <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.55 }}>
              {detailRec.summary}
            </p>
            <div className="mini-grid-2">
              <Card compact variant="tinted">
                <span className="bplan-metric__label">Estimasi Modal</span>
                <span className="bplan-metric__value" style={{ color: 'var(--color-primary-700)', fontSize: 'var(--text-sm)' }}>
                  {detailRec.estimatedCapital}
                </span>
              </Card>
              <Card compact variant="tinted">
                <span className="bplan-metric__label">Estimasi BEP</span>
                <span className="bplan-metric__value" style={{ color: 'var(--color-success-700)', fontSize: 'var(--text-sm)' }}>
                  {detailRec.estimatedBep}
                </span>
              </Card>
            </div>
            <Button variant="primary" fullWidth onClick={() => handlePickRec(detailRec)}>
              Pilih Usaha Ini
            </Button>
          </div>
        )}
      </Modal>

      <Modal open={helpOpen} onClose={() => setHelpOpen(false)} title="Tentang Quiz Profil">
        <p className="text-sm m-0" style={{ color: 'var(--color-text-secondary)', lineHeight: 1.6 }}>
          Jawaban quiz membantu NaviBiz menyesuaikan rekomendasi jenis usaha, estimasi modal awal, dan isi checklist pada Tahap 1 Roadmap. Kamu dapat mengulanginya kapan saja.
        </p>
      </Modal>

      <Toast message={toast} tone="success" onClose={() => setToast('')} />
    </AppContainer>
  );
}
