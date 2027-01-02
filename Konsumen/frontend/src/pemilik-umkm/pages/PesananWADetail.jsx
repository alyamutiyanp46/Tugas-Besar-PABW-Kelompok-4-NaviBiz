import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, Package, Check, X, AlertCircle, Truck, Phone, Star } from 'lucide-react';
import { toast } from 'react-toastify';
import { chatService } from '../services/chatService.js';

const pesananMock = {
  1001: {
    id: 1001,
    status: 'Baru',
    customer_name: 'Andi Pratama',
    phone: '+62 812-3456-7890',
    address: 'Jl. Merdeka No. 5, Jakarta',
    time: '5 menit lalu',
    total: 57000,
    avatarColor: 'cyan',
    initial: 'AP',
    items: [
      { name: 'Nasi Goreng Spesial', qty: 2, price: 25000 },
      { name: 'Es Teh Manis', qty: 1, price: 7000 }
    ],
    delivery: {
      courier: 'Pengiriman Toko',
      fee: 8000,
      est: '30 menit',
    }
  },
  1003: {
    id: 1003,
    status: 'Selesai',
    customer_name: 'Budi Santoso',
    phone: '+62 813-9988-7766',
    address: 'Jl. Sudirman Blok B, Bogor',
    time: '1 jam lalu',
    total: 56000,
    avatarColor: 'cyan',
    initial: 'BS',
    items: [
      { name: 'Mie Goreng Jawa', qty: 1, price: 20000 },
      { name: 'Kopi Susu Gula Aren', qty: 2, price: 18000 }
    ],
    rating: 5.0
  },
  1005: {
    id: 1005,
    status: 'Ditolak',
    customer_name: 'Rudi Hartono',
    phone: '+62 877-9876-5432',
    address: 'Jl. Kebayoran Baru No. 8',
    time: '3 jam lalu',
    total: 47000,
    avatarColor: 'cyan',
    initial: 'RH',
    items: [
      { name: 'Nasi Goreng Spesial', qty: 1, price: 25000 },
      { name: 'Ayam Geprek', qty: 1, price: 22000 }
    ],
    reason: 'Stok produk habis'
  }
};

export default function PesananWADetail() {
  const navigate = useNavigate();
  const { id } = useParams();

  const data = pesananMock[id] || pesananMock[1001];

  const [currentStatus, setCurrentStatus] = useState(data.status);
  const [deliveryStep, setDeliveryStep] = useState('Disiapkan'); // Disiapkan, Dalam Pengiriman, Terkirim

  const [showTolakModal, setShowTolakModal] = useState(false);
  const [isRating, setIsRating] = useState(false);
  const [isNewlyCompleted, setIsNewlyCompleted] = useState(false);

  useEffect(() => {
    if (isRating) {
      const timer = setTimeout(() => {
        setIsRating(false);
        setCurrentStatus('Selesai');
        setIsNewlyCompleted(true);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [isRating]);

  // FULL SCREEN SCREENS
  if (isRating) {
    return (
      <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', position: 'relative' }}>
        <div className="wa-fullscreen-center">
          <div className="wa-load-circle"></div>
          <div className="wa-fs-title">Menunggu Penilaian</div>
          <div className="wa-fs-sub">Pelanggan sedang memberikan rating untuk pesanan ini...</div>
          <div className="wa-dots-loader">
            <div className="wa-dot"></div>
            <div className="wa-dot"></div>
            <div className="wa-dot"></div>
          </div>
        </div>
      </div>
    );
  }

  if (isNewlyCompleted) {
    return (
      <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', position: 'relative' }}>
        <div className="wa-fullscreen-center">
          <div className="wa-success-circle">
            <Check size={40} />
          </div>
          <div className="wa-fs-title">Pesanan Selesai! 🎉</div>
          <div className="wa-fs-sub">Pesanan #{data.id} dari {data.customer_name} berhasil diselesaikan</div>

          <div className="wa-success-card">
            <div style={{ fontSize: 12, fontWeight: 600, color: '#4B5563', marginBottom: 12 }}>Rating dari Pelanggan</div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 12 }}>
              <Star size={24} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={24} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={24} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={24} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={24} stroke="#D1D5DB" fill="transparent" />
            </div>
            <div style={{ fontSize: 24, fontWeight: 800, color: '#F59E0B', marginBottom: 12 }}>4.0 / 5.0</div>
            <div style={{ fontSize: 12, color: '#6B7280' }}>Bagus! Pelanggan puas dengan pesanan 👍</div>
          </div>

          <div className="wa-success-box-blue">
            <span style={{ fontWeight: 800, color: '#111827' }}>Rp {data.total.toLocaleString('id-ID')}</span> telah masuk ke laporan keuangan hari ini
          </div>

          <button className="wa-btn-solid-blue" style={{ width: '100%', flex: 'none' }} onClick={() => navigate('/pesanan-wa')}>
            Kembali ke Daftar Pesanan
          </button>
        </div>
      </div>
    );
  }

  // REGULAR DETAIL SCREEN
  const getTimelineDots = () => {
    const steps = ['Pesanan Masuk', 'Dikonfirmasi', 'Diproses', 'Selesai'];
    let currentIndex = 0;
    if (currentStatus === 'Dikonfirmasi') currentIndex = 1;
    if (currentStatus === 'Diproses') currentIndex = 2;
    if (currentStatus === 'Selesai') currentIndex = 3;

    return steps.map((label, index) => {
      let css = 'wa-tl-dot';
      if (index === currentIndex) css += ' active';
      else if (index < currentIndex) css += ' active'; // all past are blue too? In image 5 Selesai they are all blue with check

      return (
        <div key={label} className="wa-tl-step">
          <div className={css}>
            {index < currentIndex && <Check size={14} />}
            {index === currentIndex && currentStatus !== 'Selesai' && <div style={{ width: 8, height: 8, background: 'white', borderRadius: '50%' }} />}
            {index === currentIndex && currentStatus === 'Selesai' && <Check size={14} />}
          </div>
          <div className="wa-tl-label">{label}</div>
        </div>
      );
    });
  };

  const getDeliveryTimeline = () => {
    const steps = ['Disiapkan', 'Dalam Pengiriman', 'Terkirim'];
    let currentIndex = 0;
    if (deliveryStep === 'Dalam Pengiriman') currentIndex = 1;
    if (deliveryStep === 'Terkirim') currentIndex = 2;

    return steps.map((label, index) => {
      let css = 'wa-tl-dot';
      if (index === currentIndex) css += ' green';
      else if (index < currentIndex) css += ' green';

      return (
        <div key={label} className="wa-tl-step">
          <div className={css}>
            {index === currentIndex && <Package size={14} />}
            {index < currentIndex && <Check size={14} />}
          </div>
          <div className="wa-tl-label">{label}</div>
        </div>
      );
    });
  };

  const openChatWithCustomer = async () => {
    try {
      const conversation = await chatService.openConversation({ buyerPhone: data.phone });
      navigate(`/chat/${conversation.id}`);
    } catch (err) {
      toast.error(err?.response?.data?.message || err?.message || 'Gagal membuka chat pelanggan.');
    }
  };

  const hasBottomBar = currentStatus === 'Baru' || currentStatus === 'Diproses' || currentStatus === 'Selesai';

  return (
    <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh', position: 'relative' }}>
      <div className="wa-header">
        <div className="wa-header-left">
          <button className="pos-back-btn" onClick={() => navigate('/pesanan-wa')}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="wa-header-title">Pesanan #{data.id}</div>
            <div className="wa-header-sub">{data.time}</div>
          </div>
        </div>
        <div className={`wa-badge ${currentStatus.toLowerCase()}`}>{currentStatus}</div>
      </div>

      <div className="wa-detail-body" style={{ paddingBottom: hasBottomBar ? '120px' : '24px' }}>
        <div className="wa-dcard">
          <div className="wa-dcard-title">DATA PELANGGAN</div>
          <div className="wa-customer">
            <div className={`wa-avatar ${data.avatarColor}`}>{data.initial}</div>
            <div>
              <div className="wa-cust-name">{data.customer_name}</div>
              <div className="wa-cust-phone">{data.phone}</div>
            </div>
          </div>
          <div className="wa-address-row">
            <MapPin size={16} color="#9CA3AF" />
            {data.address}
          </div>
        </div>

        <div className="wa-dcard">
          <div className="wa-dcard-title">ITEM PESANAN</div>
          {data.items.map((item, i) => (
            <div className="wa-item-row" key={i}>
              <div className="wa-item-left">
                <div className="wa-item-icon"><Package size={20} /></div>
                <div>
                  <div className="wa-item-name">{item.name}</div>
                  <div className="wa-item-qty">x{item.qty} × Rp {item.price.toLocaleString('id-ID')}</div>
                </div>
              </div>
              <div className="wa-item-price">Rp {(item.qty * item.price).toLocaleString('id-ID')}</div>
            </div>
          ))}
          <div className="wa-total-row">
            <div className="wa-total-label">Total</div>
            <div className="wa-total-val">Rp {data.total.toLocaleString('id-ID')}</div>
          </div>
        </div>

        {currentStatus === 'Diproses' && data.delivery && (
          <div className="wa-dcard">
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <div className="wa-dcard-title" style={{ margin: 0 }}>INFO PENGIRIMAN</div>
              <div style={{ fontSize: '10px', background: '#F3F4F6', color: '#6B7280', padding: '2px 8px', borderRadius: '12px', fontWeight: 'bold' }}>NAV-1001</div>
            </div>

            <div className="wa-timeline">
              <div className="wa-tl-line"></div>
              {getDeliveryTimeline()}
            </div>

            <div style={{ marginTop: '24px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div className="wa-address-row" style={{ marginTop: 0, justifyContent: 'space-between' }}>
                <div style={{ display: 'flex', gap: '8px', color: '#111827', fontWeight: 500 }}><Truck size={16} color="#10B981" /> {data.delivery.courier}</div>
                <div>Ongkir: Rp {data.delivery.fee.toLocaleString('id-ID')}</div>
              </div>
              <div className="wa-address-row" style={{ marginTop: 0, color: '#4B5563' }}>
                <MapPin size={16} color="#2563EB" /> {data.address}
              </div>
              <div className="wa-address-row" style={{ marginTop: 0, color: '#4B5563' }}>
                <div style={{ display: 'flex', gap: '8px' }}><ArrowLeft size={16} color="#3B82F6" style={{ transform: 'rotate(180deg)', opacity: 0 }} /> Estimasi: <span style={{ fontWeight: 600, color: '#111827' }}>{data.delivery.est}</span></div>
              </div>
            </div>
          </div>
        )}

        <div className="wa-dcard">
          <div className="wa-dcard-title">STATUS PESANAN</div>
          <div className="wa-timeline">
            <div className="wa-tl-line"></div>
            {getTimelineDots()}
          </div>
        </div>

        {currentStatus === 'Selesai' && !isNewlyCompleted && (
          <div className="wa-rating-card">
            <div className="wa-rc-title">Rating Pelanggan</div>
            <div className="wa-rc-stars">
              <Star size={16} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={16} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={16} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={16} fill="#F59E0B" stroke="#F59E0B" />
              <Star size={16} fill="#F59E0B" stroke="#F59E0B" />
            </div>
            <div className="wa-rc-score">5.0 / 5.0 — Pelanggan puas dengan pesanan</div>
          </div>
        )}

        {currentStatus === 'Ditolak' && (
          <div className="wa-rejected-card">
            <div className="wa-rej-title"><X size={16} /> Pesanan Ditolak</div>
            <div className="wa-rej-reason">Alasan: {data.reason || 'Stok produk habis'}</div>
            <button className="wa-btn-wa-green">
              <Phone size={16} /> Hubungi via Telepon
            </button>
          </div>
        )}

      </div>

      {hasBottomBar && (
        <div className="wa-bottom-actions">
          {currentStatus === 'Baru' && (
            <>
              <button className="wa-btn-outline-red" onClick={() => setShowTolakModal(true)}>
                <X size={18} /> Tolak
              </button>
              <button className="wa-btn-solid-blue" onClick={() => setCurrentStatus('Diproses')}>
                <Check size={18} /> Konfirmasi Pesanan
              </button>
            </>
          )}
          {currentStatus === 'Diproses' && deliveryStep === 'Disiapkan' && (
            <>
              <button className="wa-btn-outline-orange" onClick={openChatWithCustomer}>
                Chat Dengan Pelanggan
              </button>
              <button className="wa-btn-solid-blue" onClick={() => setDeliveryStep('Dalam Pengiriman')}>
                <Truck size={18} /> Kirim Sekarang
              </button>
            </>
          )}
          {currentStatus === 'Diproses' && deliveryStep === 'Dalam Pengiriman' && (
            <>
              <button className="wa-btn-outline-orange" onClick={openChatWithCustomer}>
                Chat Dengan Pelanggan
              </button>
              <button className="wa-btn-solid-green" onClick={() => setIsRating(true)}>
                <Check size={18} /> Konfirmasi Terkirim
              </button>
            </>
          )}
          {currentStatus === 'Selesai' && !isNewlyCompleted && (
            <button className="wa-btn-solid-blue" style={{ width: '100%' }} onClick={() => navigate('/pesanan-wa')}>
              Kembali ke Daftar
            </button>
          )}
        </div>
      )}

      {showTolakModal && (
        <div className="sheet-overlay" style={{ alignItems: 'center', justifyContent: 'center' }}>
          <div className="red-modal">
            <div className="red-modal-header">
              <div className="red-modal-icon">
                <X size={28} color="#EF4444" style={{ background: 'white', borderRadius: '50%', padding: '4px' }} />
              </div>
              <div className="red-modal-title">Tolak Pesanan?</div>
              <div className="red-modal-sub">Tindakan ini tidak dapat dibatalkan</div>
            </div>
            <div className="red-modal-body">
              <div className="red-modal-list">
                <div className="red-modal-item">
                  <div className="red-modal-item-icon">!</div>
                  Pelanggan akan menerima notifikasi penolakan
                </div>
                <div className="red-modal-item">
                  <div className="red-modal-item-icon">!</div>
                  Pesanan tidak dapat dikembalikan ke status sebelumnya
                </div>
                <div className="red-modal-item">
                  <div className="red-modal-item-icon">!</div>
                  Riwayat pesanan tetap tersimpan dalam sistem
                </div>
              </div>
              <div className="red-modal-actions">
                <button className="wa-btn-outline" onClick={() => setShowTolakModal(false)}>Batal</button>
                <button className="wa-btn-solid-red" onClick={() => {
                  setCurrentStatus('Ditolak');
                  setShowTolakModal(false);
                }}>
                  <X size={18} /> Tolak Pesanan
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
