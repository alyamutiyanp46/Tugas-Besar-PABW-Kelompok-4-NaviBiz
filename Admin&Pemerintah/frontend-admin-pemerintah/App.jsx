import { HashRouter, Navigate, Route, Routes } from 'react-router-dom'
import { AuthProvider } from './shared/auth/AuthContext'
import ProtectedRoute from './shared/auth/ProtectedRoute'
import { MobileContainer } from './shared/components'
import AdminLayout from './features/admin/AdminLayout'
import PortalRedirect from './shared/auth/PortalRedirect'
import DashboardPage from './features/admin/pages/DashboardPage'
import UsersPage from './features/admin/pages/UsersPage'
import UserDetailPage from './features/admin/pages/UserDetailPage'
import BusinessesPage from './features/admin/pages/BusinessesPage'
import ServiceInfoPage from './features/admin/pages/ServiceInfoPage'
import ActivityLogsPage from './features/admin/pages/ActivityLogsPage'
import ReportsPage from './features/admin/pages/ReportsPage'
import ReportInboxPage from './features/admin/pages/ReportInboxPage'
import GovernmentReportInboxPage from './features/government/pages/GovernmentReportInboxPage'
import AccountPage from './features/admin/pages/AccountPage'
import GovernmentDashboardPage from './features/government/pages/GovernmentDashboardPage'
import GovernmentBusinessesPage from './features/government/pages/GovernmentBusinessesPage'
import TrainingPage from './features/government/pages/TrainingPage'
import ProgramsPage from './features/government/pages/ProgramsPage'
import AnnouncementsPage from './features/government/pages/AnnouncementsPage'
import ProgramMonitoringPage from './features/government/pages/ProgramMonitoringPage'
import GovernmentAccountPage from './features/government/pages/GovernmentAccountPage'

export default function App() {
  return (
    <HashRouter>
      <AuthProvider>
        <MobileContainer>
          <Routes>
            <Route path="/login" element={<PortalRedirect to="/login" />} />
            <Route element={<ProtectedRoute allow={['admin']} />}>
              <Route path="/admin" element={<AdminLayout />}>
                <Route index element={<DashboardPage />} />
                <Route path="pengguna" element={<UsersPage />} />
                <Route path="pengguna/:id" element={<UserDetailPage />} />
                <Route path="umkm" element={<BusinessesPage />} />
                <Route path="laporan" element={<ReportsPage />} />
                <Route path="laporan-masuk" element={<ReportInboxPage />} />
                <Route path="layanan" element={<ServiceInfoPage />} />
                <Route path="aktivitas" element={<ActivityLogsPage />} />
                <Route path="akun" element={<AccountPage />} />
              </Route>
            </Route>
            <Route element={<ProtectedRoute allow={['pemerintah']} />}>
              <Route path="/pemerintah" element={<AdminLayout government />}>
                <Route index element={<GovernmentDashboardPage />} />
                <Route path="umkm" element={<GovernmentBusinessesPage />} />
                <Route path="pelatihan" element={<TrainingPage />} />
                <Route path="pembinaan" element={<ProgramsPage />} />
                <Route path="pengumuman" element={<AnnouncementsPage />} />
                <Route path="monitoring" element={<ProgramMonitoringPage />} />
                <Route path="laporan-masuk" element={<GovernmentReportInboxPage />} />
                <Route path="akun" element={<GovernmentAccountPage />} />
              </Route>
            </Route>
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Routes>
        </MobileContainer>
      </AuthProvider>
    </HashRouter>
  )
}
