import React from 'react';
import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import Splash from './pages/Splash.jsx';
import RoleSelection from './pages/RoleSelection.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import RegisterSuccess from './pages/RegisterSuccess.jsx';
import SetupStore from './pages/SetupStore.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Products from './pages/Products.jsx';
import Kasir from './pages/Kasir.jsx';
import Sales from './pages/Sales.jsx';
import Toko from './pages/Toko.jsx';
import PesananWA from './pages/PesananWA.jsx';
import PesananWADetail from './pages/PesananWADetail.jsx';
import Stok from './pages/Stok.jsx';
import StokKritis from './pages/StokKritis.jsx';
import ProductDetail from './pages/ProductDetail.jsx';
import ProductEdit from './pages/ProductEdit.jsx';
import Forum from './pages/Forum.jsx';
import ForumDetail from './pages/ForumDetail.jsx';
import Chat from './pages/Chat.jsx';
import Settings from './pages/Settings.jsx';

function ProtectedRoute({ children }) {
  const token = localStorage.getItem('navibiz_token');
  return token ? children : <Navigate to="/login" replace />;
}

export default function App() {
  return (
    <HashRouter>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Splash />} />
        <Route path="/role-selection" element={<RoleSelection />} />
        <Route path="/login" element={<Login />} />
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
          path="/pesanan-wa"
          element={<ProtectedRoute><PesananWA /></ProtectedRoute>}
        />
        <Route
          path="/pesanan-wa/:id"
          element={<ProtectedRoute><PesananWADetail /></ProtectedRoute>}
        />
        <Route
          path="/chat"
          element={<ProtectedRoute><Chat /></ProtectedRoute>}
        />
        <Route
          path="/chat/:conversationId"
          element={<ProtectedRoute><Chat /></ProtectedRoute>}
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

        {/* Fallback */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
