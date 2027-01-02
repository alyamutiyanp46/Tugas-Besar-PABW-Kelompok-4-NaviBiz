import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Check, MessageCircle, MapPin, Package, Truck, X } from 'lucide-react';
import { ordersService, initials, orderTime, orderTotal, rupiah } from '../services/orders.js';

const reasons = ['Stok produk habis', 'Toko sedang tutup', 'Alamat tidak dapat dijangkau', 'Lainnya'];

export default function PesananWADetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState('');
  const [actionError, setActionError] = useState('');
  const [busy, setBusy] = useState(false);
  const [modal, setModal] = useState('');
  const [reason, setReason] = useState('');
  const [customReason, setCustomReason] = useState('');
  const [modalError, setModalError] = useState('');
  const [delivery, setDelivery] = useState({ alamatTujuan: '', estimasiMenit: 30, catatan: '', kurir: '' });

  const load = useCallback(async () => {
    try {
      const data = await ordersService.getOrder(id);
      setOrder(data);
      setLoadError('');
    } catch (err) {
      setLoadError(err.message || 'Pesanan tidak ditemukan.');
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    load();
    const timer = window.setInterval(load, 10000);
    window.addEventListener('focus', load);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener('focus', load);
    };
  }, [load]);

  const openConfirmModal = () => {
    if (!order) return;
    setDelivery({
      alamatTujuan: order.delivery.alamatTujuan || order.address,
      estimasiMenit: 30,
      catatan: '',
      kurir: order.raw?.courier?.name || '',
    });
    setModalError('');
    setModal('confirm');
  };

  const openEditDeliveryModal = () => {
    if (!order) return;
    setDelivery({
      alamatTujuan: order.delivery.alamatTujuan || order.address,
      estimasiMenit: 30,
      catatan: order.raw?.pengiriman?.catatan || '',
      kurir: order.raw?.courier?.name || order.delivery?.kurir || '',
    });
    setModalError('');
    setModal('delivery');
  };

  const confirmOrder = async () => {
    if (!order) return;
    if (!order.pickup && !delivery.alamatTujuan.trim()) {
      setModalError('Alamat tujuan wajib diisi.');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      const updated = await ordersService.confirmOrder(order.id, {
        pickup: order.pickup,
        alamatTujuan: delivery.alamatTujuan.trim(),
        estimasiMenit: Math.max(1, Number(delivery.estimasiMenit) || 30),
        catatan: delivery.catatan.trim(),
        kurir: delivery.kurir.trim() || undefined,
      });
      setOrder(updated);
      setModal('');
      setActionError('');
    } catch (err) {
      setModalError(err.message || 'Gagal mengonfirmasi pesanan.');
    } finally {
      setBusy(false);
    }
  };

  const saveDelivery = async () => {
    if (!order) return;
    if (!delivery.alamatTujuan.trim()) {
      setModalError('Alamat tujuan wajib diisi.');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      const payload = {
        alamatTujuan: delivery.alamatTujuan.trim(),
        estimasiTiba: Math.max(1, Number(delivery.estimasiMenit) || 30),
        catatan: delivery.catatan.trim(),
      };
      if (delivery.kurir.trim()) payload.kurir = delivery.kurir.trim();
      const updated = await ordersService.updateDelivery(order.id, payload);
      setOrder(updated);
      setModal('');
      setActionError('');
    } catch (err) {
      setModalError(err.message || 'Gagal menyimpan pengiriman.');
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    if (!order) return;
    const selected = reason === 'Lainnya' ? customReason.trim() : reason;
    if (!selected) {
      setModalError('Pilih atau isi alasan penolakan.');
      return;
    }
    setBusy(true);
    setModalError('');
    try {
      const updated = await ordersService.rejectOrder(order.id, selected);
      setOrder(updated);
      setModal('');
      setActionError('');
    } catch (err) {
      setModalError(err.message || 'Gagal menolak pesanan.');
    } finally {
      setBusy(false);
    }
  };

  const runAction = async (action, fallback) => {
    if (!order) return;
    setBusy(true);
    setActionError('');
    try {
      const updated = await action(order.id);
      setOrder(updated);
    } catch (err) {
      setActionError(err.message || fallback);
    } finally {
      setBusy(false);
    }
  };

  if (loading) return <div className="phone-shell incoming-page"><p style={{ padding: 24 }}>Memuat pesanan…</p></div>;
  if (loadError || !order) return <div className="phone-shell incoming-page"><p style={{ padding: 24 }}>{loadError || 'Pesanan tidak ditemukan.'}</p><button onClick={() => navigate('/pesanan-masuk')}>Kembali ke daftar</button></div>;

  const steps = ['Pesanan Masuk', 'Dikonfirmasi', 'Diproses', 'Selesai'];
  const active = order.rawStatus === 'selesai'
    ? 3
    : order.rawStatus === 'dibatalkan'
      ? -1
      : order.rawStatus === 'diproses' && !order.confirmedAt
        ? 0
        : 2;
  const isNew = order.rawStatus === 'diproses' && !order.confirmedAt;
  const isConfirmed = order.rawStatus === 'diproses' && Boolean(order.confirmedAt);
  const isShipping = order.rawStatus === 'dikirim';
  const isFinal = order.rawStatus === 'selesai' || order.rawStatus === 'dibatalkan';

  return <div className="phone-shell incoming-page">
    <header className="wa-header">
      <div className="wa-header-left"><button className="pos-back-btn" aria-label="Kembali" onClick={() => navigate('/pesanan-masuk')}><ArrowLeft size={20} /></button>
        <div><div className="wa-header-title">Pesanan {order.code || '#' + order.id}</div><div className="wa-header-sub">{orderTime(order.created_at)}{order.invoiceNo ? ` · ${order.invoiceNo}` : ''}</div></div>
      </div><div className={'wa-badge ' + order.status.toLowerCase()}>{order.status}</div>
    </header>
    <div className="wa-detail-body" style={{ paddingBottom: 110 }}>
      {actionError && <p role="alert" className="checkout-error" style={{ padding: '0 16px' }}>{actionError}</p>}
      <section className="wa-dcard"><div className="wa-dcard-title">DATA PELANGGAN</div>
        <div className="wa-customer"><div className="wa-avatar teal">{initials(order.customer_name)}</div>
          <div><div className="wa-cust-name">{order.customer_name}</div><div className="wa-cust-phone">{order.phone || '-'}</div></div>
        </div>
        <div className="wa-address-row"><MapPin size={16} />{order.address}</div>
        <button className="incoming-chat-link" onClick={() => navigate('/pesanan-masuk/' + id + '/chat')}><MessageCircle size={16} /> Chat dengan Pelanggan</button>
      </section>
      <section className="wa-dcard"><div className="wa-dcard-title">ITEM PESANAN</div>
        {order.items.map((item, index) => <div className="wa-item-row" key={index}>
          <div className="wa-item-left"><div className="wa-item-icon"><Package size={20} /></div>
            <div><div className="wa-item-name">{item.name}</div><div className="wa-item-qty">x{item.qty} × {rupiah(item.price)}</div>
              {item.notes && <div className="wa-item-qty">Catatan: {item.notes}</div>}
            </div>
          </div><div className="wa-item-price">{rupiah(item.qty * item.price)}</div>
        </div>)}
        <div className="wa-total-row"><span>Total produk</span><strong className="wa-total-val">{rupiah(order.raw?.subtotal ?? orderTotal(order))}</strong></div>
        {Number(order.discount) > 0 && <div className="wa-total-row"><span>Diskon</span><span>- {rupiah(order.discount)}</span></div>}
        {Number(order.shipping) > 0 && <div className="wa-total-row"><span>Ongkir</span><span>{rupiah(order.shipping)}</span></div>}
        <div className="wa-total-row"><span>Total pesanan</span><strong className="wa-total-val">{rupiah(orderTotal(order))}</strong></div>
        {order.notes && <div className="wa-address-row">Catatan pembeli: {order.notes}</div>}
      </section>
      {order.rawStatus !== 'diproses' || order.confirmedAt ? <section className="wa-dcard">
        <div className="wa-dcard-title">INFO PENGIRIMAN</div>
        <div className="wa-address-row"><Truck size={16} />{order.delivery.method}</div>
        <div className="wa-address-row">Status pengiriman: {order.delivery.stage}</div>
        <div className="wa-address-row">Ongkir: {rupiah(order.delivery.fee)}</div>
        <div className="wa-address-row">Estimasi: {order.delivery.estimate || '30 menit'}</div>
        {order.rawStatus === 'diproses' && order.confirmedAt && !order.pickup && <button className="incoming-chat-link" onClick={openEditDeliveryModal}>Ubah Pengiriman</button>}
      </section> : null}
      <section className="wa-dcard"><div className="wa-dcard-title">STATUS PESANAN</div>
        <div className="wa-timeline"><div className="wa-tl-line" />
          {steps.map((step, index) => <div className="wa-tl-step" key={step}><div className={'wa-tl-dot' + (index <= active && order.rawStatus !== 'dibatalkan' ? ' active' : '')}>{index < active && <Check size={13} />}</div><div className="wa-tl-label">{step}</div></div>)}
        </div>
      </section>
      {order.rawStatus === 'dibatalkan' && <section className="wa-rejected-card"><div className="wa-rej-title"><X size={16} /> Pesanan Ditolak</div><div className="wa-rej-reason">Alasan: {order.reason || 'Dibatalkan'}</div></section>}
    </div>
    <div className="wa-bottom-actions">
      {isNew && <><button className="wa-btn-outline-red" disabled={busy} onClick={() => { setReason(''); setCustomReason(''); setModalError(''); setModal('reject'); }}><X size={16} /> Tolak</button>
        <button className="wa-btn-solid-blue" disabled={busy} onClick={openConfirmModal}><Check size={16} /> Konfirmasi Pesanan</button></>}
      {(isConfirmed || isShipping) && <>
        <button className="wa-btn-outline" onClick={() => navigate('/pesanan-masuk/' + id + '/chat')}>Chat Pelanggan</button>
        {isConfirmed && order.pickup && <button className="wa-btn-solid-blue" disabled={busy} onClick={() => runAction(ordersService.completeOrder, 'Gagal menyelesaikan pesanan.')}><Check size={16} /> Selesaikan</button>}
        {isConfirmed && !order.pickup && <button className="wa-btn-solid-blue" disabled={busy} onClick={() => runAction(ordersService.shipOrder, 'Gagal mengubah status pengiriman.')}><Truck size={16} /> Kirim Sekarang</button>}
        {isShipping && <button className="wa-btn-solid-blue" disabled={busy} onClick={() => runAction(ordersService.completeOrder, 'Gagal menyelesaikan pesanan.')}><Truck size={16} /> Konfirmasi Terkirim</button>}
      </>}
      {isFinal && <button className="wa-btn-solid-blue" onClick={() => navigate('/pesanan-masuk')}>Kembali ke Daftar</button>}
    </div>
    {modal && <div className="incoming-overlay"><section className="incoming-dialog" role="dialog" aria-modal="true" aria-label="Pengaturan pesanan">
      <button className="incoming-close" aria-label="Tutup" onClick={() => { setModal(''); setModalError(''); }}><X size={20} /></button>
      {modal === 'reject' && <><h2>Tolak Pesanan?</h2><p>Pilih alasan penolakan untuk dicatat pada pesanan.</p>
        {reasons.map((item) => <label className="incoming-choice" key={item}><input type="radio" name="reason" checked={reason === item} onChange={() => { setReason(item); setModalError(''); }} />{item}</label>)}
        {reason === 'Lainnya' && <textarea placeholder="Tulis alasan penolakan" value={customReason} onChange={(e) => setCustomReason(e.target.value)} />}
        {modalError && <p role="alert" className="checkout-error">{modalError}</p>}
        <button className="wa-btn-solid-red" disabled={busy} onClick={reject}>{busy ? 'Memproses…' : 'Tolak Pesanan'}</button></>}
      {modal === 'confirm' && <><h2>Konfirmasi Pesanan</h2>
        <p>Metode pengiriman dipilih pembeli: <strong>{order.delivery.method}</strong>.</p>
        {!order.pickup && <>
          <label className="incoming-label">Alamat Tujuan<textarea value={delivery.alamatTujuan} onChange={(e) => setDelivery({ ...delivery, alamatTujuan: e.target.value })} /></label>
          <label className="incoming-label">Estimasi (menit)<input type="number" min="1" value={delivery.estimasiMenit} onChange={(e) => setDelivery({ ...delivery, estimasiMenit: Math.max(1, Number(e.target.value) || 1) })} /></label>
          <label className="incoming-label">Nama Kurir (opsional)<input value={delivery.kurir} onChange={(e) => setDelivery({ ...delivery, kurir: e.target.value })} /></label>
          <label className="incoming-label">Catatan (opsional)<input value={delivery.catatan} onChange={(e) => setDelivery({ ...delivery, catatan: e.target.value })} /></label>
        </>}
        {modalError && <p role="alert" className="checkout-error">{modalError}</p>}
        <button className="wa-btn-solid-blue" disabled={busy} onClick={confirmOrder}>{busy ? 'Memproses…' : 'Konfirmasi Pesanan'}</button></>}
      {modal === 'delivery' && <><h2>Atur Pengiriman</h2>
        <label className="incoming-label">Alamat Tujuan<textarea value={delivery.alamatTujuan} onChange={(e) => setDelivery({ ...delivery, alamatTujuan: e.target.value })} /></label>
        <label className="incoming-label">Estimasi (menit)<input type="number" min="1" value={delivery.estimasiMenit} onChange={(e) => setDelivery({ ...delivery, estimasiMenit: Math.max(1, Number(e.target.value) || 1) })} /></label>
        <label className="incoming-label">Nama Kurir (opsional)<input value={delivery.kurir} onChange={(e) => setDelivery({ ...delivery, kurir: e.target.value })} /></label>
        <label className="incoming-label">Catatan (opsional)<input value={delivery.catatan} onChange={(e) => setDelivery({ ...delivery, catatan: e.target.value })} /></label>
        {modalError && <p role="alert" className="checkout-error">{modalError}</p>}
        <button className="wa-btn-solid-blue" disabled={busy} onClick={saveDelivery}>{busy ? 'Menyimpan…' : 'Simpan Pengiriman'}</button></>}
    </section></div>}
  </div>;
}
