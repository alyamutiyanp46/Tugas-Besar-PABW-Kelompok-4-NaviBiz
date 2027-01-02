import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, MessageCircle, Star } from 'lucide-react';

const pesananMock = [
  {
    id: 1001,
    status: 'Baru',
    customer_name: 'Andi Pratama',
    phone: '+62 812-3456-7890',
    items: 'Nasi Goreng Spesial x2, Es Teh Manis x1',
    time: '5 menit lalu',
    total: 57000,
    avatarColor: 'teal',
    initial: 'AP'
  },
  {
    id: 1002,
    status: 'Diproses',
    customer_name: 'Siti Aminah',
    phone: '+62 821-1122-3344',
    items: 'Ayam Geprek x3',
    time: '12 menit lalu',
    total: 66000,
    avatarColor: 'teal',
    initial: 'SA'
  },
  {
    id: 1003,
    status: 'Selesai',
    customer_name: 'Budi Santoso',
    phone: '+62 813-9988-7766',
    items: 'Mie Goreng Jawa x1, Kopi Susu Gula Aren x2',
    time: '1 jam lalu',
    total: 56000,
    rating: 5.0,
    avatarColor: 'teal',
    initial: 'BS'
  },
  {
    id: 1004,
    status: 'Baru',
    customer_name: 'Dewi Lestari',
    phone: '+62 856-5544-3322',
    items: 'Roti Bakar Coklat x4',
    time: '2 jam lalu',
    total: 60000,
    avatarColor: 'teal',
    initial: 'DL'
  },
  {
    id: 1005,
    status: 'Ditolak',
    customer_name: 'Rudi Hartono',
    phone: '+62 877-9876-5432',
    items: 'Nasi Goreng Spesial x1, Ayam Geprek x1',
    time: '3 jam lalu',
    total: 47000,
    reason: 'Ditolak: Stok produk habis',
    avatarColor: 'teal',
    initial: 'RH'
  }
];

const FILTERS = ['Semua', 'Baru', 'Diproses', 'Selesai', 'Ditolak'];

export default function PesananWA() {
  const navigate = useNavigate();
  const [activeFilter, setActiveFilter] = useState('Semua');

  const filtered = pesananMock.filter(p => activeFilter === 'Semua' || p.status === activeFilter);

  return (
    <div className="phone-shell" style={{ backgroundColor: '#F9FAFB', minHeight: '100vh' }}>
      <div className="wa-header">
        <div className="wa-header-left">
          <button className="pos-back-btn" onClick={() => navigate('/dashboard')}>
            <ArrowLeft size={20} />
          </button>
          <div>
            <div className="wa-header-title">Pesanan</div>
            <div className="wa-header-sub">2 pesanan baru masuk</div>
          </div>
        </div>
        <button className="wa-icon-btn" type="button" aria-label="Buka chat pelanggan" onClick={() => navigate('/chat')}>
          <MessageCircle size={20} />
        </button>
      </div>

      <div className="wa-summary-row">
        <div className="wa-sum-item">
          <div className="wa-sum-val orange">2</div>
          <div className="wa-sum-label">Baru</div>
        </div>
        <div className="wa-sum-item">
          <div className="wa-sum-val blue">1</div>
          <div className="wa-sum-label">Diproses</div>
        </div>
        <div className="wa-sum-item">
          <div className="wa-sum-val green">1</div>
          <div className="wa-sum-label">Selesai</div>
        </div>
        <div className="wa-sum-item">
          <div className="wa-sum-val red">1</div>
          <div className="wa-sum-label">Ditolak</div>
        </div>
      </div>

      <div className="wa-filter-scroll">
        {FILTERS.map(f => (
          <button 
            key={f}
            className={`wa-filter-pill ${activeFilter === f ? 'active' : ''}`}
            onClick={() => setActiveFilter(f)}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="wa-list-container">
        {filtered.map(p => (
          <div className="wa-card" key={p.id} onClick={() => navigate(`/pesanan-wa/${p.id}`)}>
            <div className="wa-card-top">
              <div className="wa-customer">
                <div className={`wa-avatar ${p.avatarColor}`}>{p.initial}</div>
                <div>
                  <div className="wa-cust-name">{p.customer_name}</div>
                  <div className="wa-cust-phone">{p.phone}</div>
                </div>
              </div>
              <div className={`wa-badge ${p.status.toLowerCase()}`}>{p.status}</div>
            </div>

            <div className="wa-card-body">
              <div className="wa-items">{p.items}</div>
              <div className="wa-body-bottom">
                <div className="wa-time">{p.time}</div>
                <div className="wa-total">Rp {p.total.toLocaleString('id-ID')}</div>
              </div>
            </div>

            {p.rating && (
              <div className="wa-rating">
                <Star size={12} fill="#F59E0B" stroke="#F59E0B" />
                <Star size={12} fill="#F59E0B" stroke="#F59E0B" />
                <Star size={12} fill="#F59E0B" stroke="#F59E0B" />
                <Star size={12} fill="#F59E0B" stroke="#F59E0B" />
                <Star size={12} fill="#F59E0B" stroke="#F59E0B" />
                <span style={{ marginLeft: '4px' }}>{p.rating.toFixed(1)}</span>
              </div>
            )}
            {p.reason && (
              <div className="wa-reason">{p.reason}</div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
