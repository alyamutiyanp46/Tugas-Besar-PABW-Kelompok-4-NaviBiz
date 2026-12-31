import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider } from './shared/auth/AuthContext.jsx';
import { ProtectedRoute } from './shared/auth/ProtectedRoute.jsx';

import { SplashPage } from './pages/SplashPage.jsx';
import { PilihPeranPage } from './pages/PilihPeranPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { RegisterPage } from './pages/RegisterPage.jsx';
import { RegisterSuccessPage } from './pages/RegisterSuccessPage.jsx';
import { QuizOnboardingPage } from './pages/QuizOnboardingPage.jsx';

import { DashboardPage } from './pages/DashboardPage.jsx';
import { PetaPeluangPage } from './pages/PetaPeluangPage.jsx';
import { SavedLocationsPage } from './pages/SavedLocationsPage.jsx';
import { ModalPage } from './pages/ModalPage.jsx';
import { RoadmapPage } from './pages/RoadmapPage.jsx';
import { RoadmapTahap1Page } from './pages/RoadmapTahap1Page.jsx';
import { RoadmapTahap2Page } from './pages/RoadmapTahap2Page.jsx';
import { RoadmapTahap3Page } from './pages/RoadmapTahap3Page.jsx';
import { RoadmapTahap4Page } from './pages/RoadmapTahap4Page.jsx';
import { RoadmapTahap5Page } from './pages/RoadmapTahap5Page.jsx';
import { BPlanPage } from './pages/BPlanPage.jsx';
import { ForumPage } from './pages/ForumPage.jsx';
import { ForumDetailPage } from './pages/ForumDetailPage.jsx';
import { ChatBotPage } from './pages/ChatBotPage.jsx';
import { ProfilPage } from './pages/ProfilPage.jsx';
import { BantuanPage } from './pages/BantuanPage.jsx';
import { EditProfilPage } from './pages/EditProfilPage.jsx';
import { NotifikasiPage } from './pages/NotifikasiPage.jsx';

const ALLOWED_ROLES = ['calon_pemilik', 'pemilik_umkm'];

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Auth & Onboarding Routes */}
          <Route path="/" element={<SplashPage />} />
          <Route path="/pilih-peran" element={<PilihPeranPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/register-success" element={<RegisterSuccessPage />} />

          {/* Role-Protected Routes: Calon Pemilik UMKM */}
          <Route
            path="/quiz"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <QuizOnboardingPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/peta"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <PetaPeluangPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/peta/tersimpan"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <SavedLocationsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/modal"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <ModalPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap/tahap/1"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapTahap1Page />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap/tahap/2"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapTahap2Page />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap/tahap/3"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapTahap3Page />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap/tahap/4"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapTahap4Page />
              </ProtectedRoute>
            }
          />
          <Route
            path="/roadmap/tahap/5"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <RoadmapTahap5Page />
              </ProtectedRoute>
            }
          />
          <Route
            path="/bplan"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <BPlanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forum"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <ForumPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/forum/:id"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <ForumDetailPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/chat"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <ChatBotPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profil/bantuan"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <BantuanPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profil/edit"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <EditProfilPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/notifikasi"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <NotifikasiPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profil"
            element={
              <ProtectedRoute allowedRoles={ALLOWED_ROLES}>
                <ProfilPage />
              </ProtectedRoute>
            }
          />

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}

export default App;