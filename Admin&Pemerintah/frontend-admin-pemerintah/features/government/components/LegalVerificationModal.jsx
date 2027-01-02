import { useCallback, useEffect, useState } from 'react'
import { Badge, BottomSheet, Button, Modal, Textarea } from '../../../shared/components'
import { governmentService, LEGAL_DOC_LABEL, LEGAL_STATUS_LABEL, LEGAL_STATUS_TONE } from '../../../services/governmentService'

const STATUS_ACCOUNT_LABEL = { pending: 'Menunggu', verified: 'Terverifikasi', suspended: 'Ditangguhkan' }
const STATUS_ACCOUNT_TONE = { pending: 'warning', verified: 'success', suspended: 'danger' }

function useIsMobile() {
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia('(max-width: 1023px)').matches)
  useEffect(() => {
    const query = window.matchMedia('(max-width: 1023px)')
    const handler = (event) => setMobile(event.matches)
    query.addEventListener('change', handler)
    return () => query.removeEventListener('change', handler)
  }, [])
  return mobile
}

function DocNumbers({ doc }) {
  if (doc.type === 'rekening') {
    return (
      <dl className="grid gap-1 text-caption text-ink-soft">
        <div className="flex justify-between gap-3"><dt>Bank</dt><dd className="font-medium text-ink">{doc.bankName || '-'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Nomor rekening</dt><dd className="font-medium tabular-nums text-ink">{doc.number || '-'}</dd></div>
        <div className="flex justify-between gap-3"><dt>Pemilik</dt><dd className="font-medium text-ink">{doc.holderName || '-'}</dd></div>
      </dl>
    )
  }
  return (
    <dl className="grid gap-1 text-caption text-ink-soft">
      <div className="flex justify-between gap-3">
        <dt>Nomor {LEGAL_DOC_LABEL[doc.type]}</dt>
        <dd className="font-medium tabular-nums text-ink">{doc.number || '-'}</dd>
      </div>
    </dl>
  )
}

function LegalDocCard({ doc, busyType, onVerify }) {
  const [rejecting, setRejecting] = useState(false)
  const [note, setNote] = useState('')
  const [noteError, setNoteError] = useState('')
  const busy = busyType === doc.type

  const submitReject = async () => {
    if (!note.trim()) { setNoteError('Alasan penolakan wajib diisi.'); return }
    setNoteError('')
    const ok = await onVerify(doc.type, 'rejected', note)
    if (ok) { setRejecting(false); setNote('') }
  }

  return (
    <li className="rounded-control border border-line p-3">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 space-y-1">
          <p className="text-body font-semibold text-ink">{LEGAL_DOC_LABEL[doc.type]}</p>
          <DocNumbers doc={doc} />
        </div>
        <Badge tone={LEGAL_STATUS_TONE[doc.status]}>{LEGAL_STATUS_LABEL[doc.status]}</Badge>
      </div>

      <div className="mt-2 text-caption text-ink-soft">
        {doc.fileUrl ? (
          <a href={doc.fileUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-primary hover:underline">
            Lihat dokumen: {doc.fileName || 'file'}
          </a>
        ) : (
          <span>Dokumen: {doc.fileName || 'belum diunggah'}</span>
        )}
      </div>

      {doc.note && doc.status === 'rejected' && (
        <p className="mt-2 rounded-control bg-danger-light px-3 py-2 text-caption text-danger">Catatan: {doc.note}</p>
      )}

      {!rejecting ? (
        <div className="mt-3 grid grid-cols-2 gap-2">
          <Button variant="outline" full={false} loading={busy} disabled={doc.status === 'verified' || !!busyType} onClick={() => onVerify(doc.type, 'verified', '')}>
            Setujui
          </Button>
          <Button variant="danger" full={false} disabled={!!busyType} onClick={() => setRejecting(true)}>
            Tolak
          </Button>
        </div>
      ) : (
        <div className="mt-3 space-y-2">
          <Textarea
            label="Alasan penolakan"
            rows={2}
            value={note}
            error={noteError}
            placeholder="Contoh: Nomor NIB tidak sesuai dokumen."
            onChange={(event) => { setNote(event.target.value); if (noteError) setNoteError('') }}
          />
          <div className="grid grid-cols-2 gap-2">
            <Button variant="outline" full={false} disabled={busy} onClick={() => { setRejecting(false); setNote(''); setNoteError('') }}>Batal</Button>
            <Button variant="danger" full={false} loading={busy} onClick={submitReject}>Kirim Penolakan</Button>
          </div>
        </div>
      )}
    </li>
  )
}

export default function LegalVerificationModal({ businessId, open, onClose, onChanged }) {
  const mobile = useIsMobile()
  const [state, setState] = useState({ loading: false, data: null, error: null })
  const [busyType, setBusyType] = useState('')
  const [actionError, setActionError] = useState('')

  const load = useCallback(() => {
    if (!businessId) return
    setState((current) => ({ ...current, loading: true, error: null }))
    governmentService.getBusinessDetail(businessId)
      .then((data) => setState({ loading: false, data, error: null }))
      .catch((error) => setState({ loading: false, data: null, error: error.message }))
  }, [businessId])

  useEffect(() => {
    if (open) { setActionError(''); load() }
  }, [open, load])

  const verify = async (type, decision, note) => {
    setBusyType(type); setActionError('')
    try {
      await governmentService.verifyBusinessDocument(businessId, type, { decision, note })
      load()
      onChanged?.()
      return true
    } catch (error) {
      setActionError(error.message)
      return false
    } finally {
      setBusyType('')
    }
  }

  const detail = state.data
  const body = (
    <div className="space-y-4">
      {state.loading && !detail && <p className="py-6 text-center text-body text-ink-mute">Memuat data...</p>}
      {state.error && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{state.error}</p>}
      {detail && (
        <>
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-h3 text-ink">{detail.businessName}</p>
              <p className="text-caption text-ink-soft">{detail.ownerName} &middot; {detail.category} &middot; {detail.city}</p>
            </div>
            <Badge tone={STATUS_ACCOUNT_TONE[detail.status]}>{STATUS_ACCOUNT_LABEL[detail.status]}</Badge>
          </div>
          {actionError && <p role="alert" className="rounded-control bg-danger-light px-3 py-2 text-body text-danger">{actionError}</p>}
          <ul className="space-y-3">
            {detail.legalDocuments.map((doc) => (
              <LegalDocCard key={doc.type} doc={doc} busyType={busyType} onVerify={verify} />
            ))}
          </ul>
          {!detail.legalDocuments.length && <p className="py-4 text-center text-body text-ink-mute">Belum ada dokumen legalitas.</p>}
        </>
      )}
    </div>
  )

  if (mobile) {
    return <BottomSheet open={open} title="Verifikasi Legalitas" onClose={onClose}>{body}</BottomSheet>
  }
  return <Modal open={open} title="Verifikasi Legalitas" onClose={onClose}>{body}</Modal>
}
