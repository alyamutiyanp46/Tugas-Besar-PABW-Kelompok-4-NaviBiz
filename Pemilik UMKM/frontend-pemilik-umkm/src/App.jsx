import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import PortalRedirect from './components/PortalRedirect.jsx';
import { clearAuthSession, isSessionInvalidated } from './services/portalHandoff.js';
import Register from './pages/Register.jsx';
import RegisterSuccess from './pages/RegisterSuccess.jsx';
import SetupStore from './pages/SetupStore.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Kasir from './pages/Kasir.jsx';
import { PaymentPage, ReceiptPage } from './pages/Checkout.jsx';
import Sales from './pages/Sales.jsx';
import Toko from './pages/Toko.jsx';
import PesananWA from './pages/PesananWA.jsx';
import './pages/IncomingOrders.css';
import PesananWADetail from './pages/PesananWADetail.jsx';
import CustomerChat from './pages/CustomerChat.jsx';
import FeedbackPemilik from './pages/FeedbackPemilik.jsx';
import Stok from './pages/Stok.jsx';
import StokKritis from './pages/StokKritis.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import ProductEdit from './pages/ProductEdit.jsx';
import Forum from './pages/Forum.jsx';
import ForumDetail from './pages/ForumDetail.jsx';
import Settings from './pages/Settings.jsx';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('navibiz_token');
  if (token && isSessionInvalidated()) {
    clearAuthSession();
    return <PortalRedirect to="/login" />;
  }
  return token ? children : <PortalRedirect to="/login" />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<PortalRedirect to="/" />} />
        <Route path="/role-selection" element={<PortalRedirect to="/pilih-peran" />} />
        <Route path="/login" element={<PortalRedirect to="/login" />} />
        <Route path="/register" element={<Register />} />
        <Route path="/register-success" element={<RegisterSuccess />} />

        {/* Onboarding - protected */}
        <Route
          path="/setup-store"
          element={<ProtectedRoute><SetupStore /></ProtectedRoute>}
        />

        {/* App - protected with bottom nav */}
        <Route
          path="/dashboard"
          element={<ProtectedRoute><Dashboard /></ProtectedRoute>}
        />
        <Route
          path="/products"
          element={<ProtectedRoute><Products /></ProtectedRoute>}
        />
        <Route path="/kasir/pembayaran" element={<ProtectedRoute><PaymentPage /></ProtectedRoute>} />
        <Route path="/kasir/struk" element={<ProtectedRoute><ReceiptPage /></ProtectedRoute>} />
        <Route
          path="/kasir"
          element={<ProtectedRoute><Kasir /></ProtectedRoute>}
        />
        <Route
          path="/sales"
          element={<ProtectedRoute><Sales /></ProtectedRoute>}
        />
        <Route
          path="/toko"
          element={<ProtectedRoute><Toko /></ProtectedRoute>}
        />
        <Route
          path="/pesanan-masuk"
          element={<ProtectedRoute><PesananWA /></ProtectedRoute>}
        />
        <Route
          path="/pesanan-masuk/:id"
          element={<ProtectedRoute><PesananWADetail /></ProtectedRoute>}
        />
        <Route
          path="/feedback"
          element={<ProtectedRoute><FeedbackPemilik /></ProtectedRoute>}
        />
        <Route
          path="/stok"
          element={<ProtectedRoute><Stok /></ProtectedRoute>}
        />
        <Route
          path="/stok-kritis"
          element={<ProtectedRoute><StokKritis /></ProtectedRoute>}
        />
        <Route
          path="/product/:id"
          element={<ProtectedRoute><ProductDetail /></ProtectedRoute>}
        />
        <Route
          path="/product/:id/edit"
          element={<ProtectedRoute><ProductEdit /></ProtectedRoute>}
        />
        <Route
          path="/forum"
          element={<ProtectedRoute><Forum /></ProtectedRoute>}
        />
        <Route
          path="/forum/:id"
          element={<ProtectedRoute><ForumDetail /></ProtectedRoute>}
        />
        <Route
          path="/pengaturan"
          element={<ProtectedRoute><Settings /></ProtectedRoute>}
        />

        <Route path="/pesanan-masuk/:id/chat" element={<ProtectedRoute><CustomerChat /></ProtectedRoute>} />

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
