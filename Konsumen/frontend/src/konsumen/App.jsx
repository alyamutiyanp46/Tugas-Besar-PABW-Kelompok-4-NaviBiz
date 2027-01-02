import { useEffect } from 'react';
import { Navigate, Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './modules/auth/context/AuthContext';
import { CartProvider } from './modules/cart/context/CartContext';
import { ToastProvider } from './shared/context/ToastContext';
import { ProtectedRoute } from './modules/auth/components/ProtectedRoute';
import { PortalRedirect } from './modules/auth/components/PortalRedirect';
import { Button } from './shared/components/Button';
import { Icon } from './shared/components/Icon';
import RegisterPage from './modules/auth/pages/RegisterPage';
import ForgotPasswordPage from './modules/auth/pages/ForgotPasswordPage';
import ResetPasswordPage from './modules/auth/pages/ResetPasswordPage';
import HomePage from './modules/home/pages/HomePage';
import SearchPage from './modules/catalog/pages/SearchPage';
import UmkmDetailPage from './modules/catalog/pages/UmkmDetailPage';
import ProductDetailPage from './modules/catalog/pages/ProductDetailPage';
import CartPage from './modules/cart/pages/CartPage';
import CheckoutPage from './modules/checkout/pages/CheckoutPage';
import OrdersPage from './modules/orders/pages/OrdersPage';
import TrackingPage from './modules/orders/pages/TrackingPage';
import NotificationsPage from './modules/notifications/pages/NotificationsPage';
import ProfilePage from './modules/profile/pages/ProfilePage';
import EditProfilePage from './modules/profile/pages/EditProfilePage';
import ChangePasswordPage from './modules/profile/pages/ChangePasswordPage';
import AddressesPage from './modules/addresses/pages/AddressesPage';
import FavoritesPage from './modules/favorites/pages/FavoritesPage';
import PaymentMethodsPage from './modules/payments/pages/PaymentMethodsPage';
import HelpPage from './modules/help/pages/HelpPage';
import SettingsPage from './modules/profile/pages/SettingsPage';
import ChatPage from './modules/chat/pages/ChatPage';
function ScrollToTop() {
    const { pathname } = useLocation();
    useEffect(() => {
        window.scrollTo({ top: 0, behavior: 'instant' });
    }, [pathname]);
    return null;
}
function KonsumenRoute({ children }) {
    return <ProtectedRoute allowedRoles={['konsumen']}>{children}</ProtectedRoute>;
}
function RootRedirect() {
    const { isAuthenticated } = useAuth();
    if (isAuthenticated) return <Navigate to="/beranda" replace/>;
    return <PortalRedirect to="/"/>;
}
function NotFoundPage() {
    const navigate = useNavigate();
    return (<div className="page">
      <div className="page-content">
        <div className="state">
          <span className="state__icon">
            <Icon name="explore_off" size={30}/>
          </span>
          <p className="state__title">Halaman tidak ditemukan</p>
          <p className="state__desc">Tautan yang kamu buka mungkin sudah tidak tersedia.</p>
          <Button onClick={() => navigate('/pilih-peran')}>Kembali ke Awal</Button>
        </div>
      </div>
    </div>);
}
export default function App() {
    return (<ToastProvider>
      <AuthProvider>
        <CartProvider>
          <div className="app-frame">
            <ScrollToTop />
            <Routes>
              <Route path="/" element={<RootRedirect />}/>
              <Route path="/pilih-peran" element={<PortalRedirect to="/pilih-peran"/>}/>
              <Route path="/masuk" element={<PortalRedirect to="/login"/>}/>
              <Route path="/daftar" element={<RegisterPage />}/>
              <Route path="/lupa-password" element={<ForgotPasswordPage />}/>
              <Route path="/reset-password" element={<ResetPasswordPage />}/>

              <Route path="/beranda" element={<KonsumenRoute><HomePage /></KonsumenRoute>}/>
              <Route path="/cari" element={<KonsumenRoute><SearchPage /></KonsumenRoute>}/>
              <Route path="/umkm/:umkmId" element={<KonsumenRoute><UmkmDetailPage /></KonsumenRoute>}/>
              <Route path="/umkm/:umkmId/produk/:productId" element={<KonsumenRoute><ProductDetailPage /></KonsumenRoute>}/>
              <Route path="/keranjang" element={<KonsumenRoute><CartPage /></KonsumenRoute>}/>
              <Route path="/checkout" element={<KonsumenRoute><CheckoutPage /></KonsumenRoute>}/>
              <Route path="/pesanan" element={<KonsumenRoute><OrdersPage /></KonsumenRoute>}/>
              <Route path="/pesanan/:orderId/lacak" element={<KonsumenRoute><TrackingPage /></KonsumenRoute>}/>
              <Route path="/chat/:umkmId" element={<KonsumenRoute><ChatPage /></KonsumenRoute>}/>
              <Route path="/notifikasi" element={<KonsumenRoute><NotificationsPage /></KonsumenRoute>}/>
              <Route path="/profil" element={<KonsumenRoute><ProfilePage /></KonsumenRoute>}/>
              <Route path="/profil/edit" element={<KonsumenRoute><EditProfilePage /></KonsumenRoute>}/>
              <Route path="/profil/ubah-password" element={<KonsumenRoute><ChangePasswordPage /></KonsumenRoute>}/>
              <Route path="/profil/alamat" element={<KonsumenRoute><AddressesPage /></KonsumenRoute>}/>
              <Route path="/profil/favorit" element={<KonsumenRoute><FavoritesPage /></KonsumenRoute>}/>
              <Route path="/profil/pembayaran" element={<KonsumenRoute><PaymentMethodsPage /></KonsumenRoute>}/>
              <Route path="/profil/bantuan" element={<KonsumenRoute><HelpPage /></KonsumenRoute>}/>
              <Route path="/profil/pengaturan" element={<KonsumenRoute><SettingsPage /></KonsumenRoute>}/>

              <Route path="/login" element={<PortalRedirect to="/login"/>}/>
              <Route path="/register" element={<PortalRedirect to="/pilih-peran"/>}/>
              <Route path="*" element={<NotFoundPage />}/>
            </Routes>
          </div>
        </CartProvider>
      </AuthProvider>
    </ToastProvider>);
}
