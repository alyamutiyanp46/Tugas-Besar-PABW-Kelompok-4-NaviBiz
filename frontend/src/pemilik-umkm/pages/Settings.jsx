import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Store, MessageCircle, Users, Clock, Bell, AlertTriangle, 
  Moon, Lock, Shield, HelpCircle, FileText, Info, LogOut, 
  ChevronRight, Edit2 
} from 'lucide-react';
import BottomNav from '../components/BottomNav';
import api from '../services/api.js';
import '../styles/settings.css';

export default function Settings() {
  const navigate = useNavigate();
  const [notifPesanan, setNotifPesanan] = useState(false);
  const [notifWa, setNotifWa] = useState(false);
  const [alertStok, setAlertStok] = useState(false);
  const [modeGelap, setModeGelap] = useState(false);
  
  const [store, setStore] = useState(null);
  const [user, setUser] = useState({});

  useEffect(() => {
    const localUser = JSON.parse(localStorage.getItem('navibiz_user') || '{}');
    const localStore = JSON.parse(localStorage.getItem('navibiz_store') || '{}');
    setUser(localUser);
    setStore(localStore);

    api.get('/store')
      .then((res) => { if (res.data?.data) setStore(res.data.data); })
      .catch(() => { });
  }, []);

  return (
    <div className="phone-shell set-bg">
      <div className="set-header">
        <div className="set-title">Akun & Pengaturan</div>
      </div>

      <div className="set-profile-card">
        <div className="set-profile-top">
          <div className="set-avatar">{user?.full_name ? user.full_name.substring(0, 2).toUpperCase() : 'BS'}</div>
          <div className="set-profile-info">
            <div className="set-profile-name">{user?.full_name || 'Bu Sari'}</div>
            <div className="set-profile-role">{store?.store_name || 'Warung Bu Sari'} · Pemilik</div>
            <div className="set-profile-premium">
              <span className="premium-badge">⭐ Premium</span>
              <span className="premium-date">Aktif hingga Des 2026</span>
            </div>
          </div>
          <button className="set-edit-btn">
            <Edit2 size={16} color="white" />
          </button>
        </div>
        <div className="set-profile-stats">
          <div className="set-stat-item">
            <div className="set-stat-val">1.248</div>
            <div className="set-stat-label">Total Penjualan</div>
          </div>
          <div className="set-stat-item">
            <div className="set-stat-val">156</div>
            <div className="set-stat-label">Produk Aktif</div>
          </div>
          <div className="set-stat-item">
            <div className="set-stat-val">4.9 ★</div>
            <div className="set-stat-label">Rating Toko</div>
          </div>
        </div>
      </div>

      <div className="set-section">
        <div className="set-section-title">TOKO & BISNIS</div>
        <div className="set-list-card">
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-blue-light">
              <Store size={18} color="#2563EB" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Profil Toko</div>
              <div className="set-list-sub">{store?.store_name || 'Warung Bu Sari'}</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-green-light">
              <MessageCircle size={18} color="#10B981" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Integrasi Nomor Telepon</div>
              <div className="set-list-sub" style={{ color: '#10B981' }}>Terhubung ✓</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>

          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-blue-light">
              <Clock size={18} color="#3B82F6" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Jam Operasional</div>
              <div className="set-list-sub">07:00 - 22:00</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>
        </div>
      </div>


      <div className="set-section">
        <div className="set-section-title">BANTUAN</div>
        <div className="set-list-card">
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-blue-light">
              <HelpCircle size={18} color="#3B82F6" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Bantuan & FAQ</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-blue-light">
              <MessageCircle size={18} color="#3B82F6" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Hubungi Support</div>
              <div className="set-list-sub">navibizsupport@gmail.com</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-blue-light">
              <FileText size={18} color="#3B82F6" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Syarat & Privasi</div>
            </div>
            <ChevronRight size={18} color="#D1D5DB" />
          </div>
          <div className="set-list-item">
            <div className="set-list-icon-wrapper bg-gray-light">
              <Info size={18} color="#6B7280" />
            </div>
            <div className="set-list-content">
              <div className="set-list-name">Versi Aplikasi</div>
              <div className="set-list-sub">v2.4.1 (Build 2026.06)</div>
            </div>
          </div>
        </div>
      </div>

      <div className="set-section" style={{ paddingBottom: 100 }}>
        <button className="set-logout-btn" onClick={() => { localStorage.removeItem('navibiz_token'); localStorage.removeItem('navibiz_user'); localStorage.removeItem('navibiz_store'); navigate('/role-selection'); }}>
          <LogOut size={20} color="#EF4444" />
          Keluar dari Akun
        </button>
      </div>

      <BottomNav />
    </div>
  );
}
