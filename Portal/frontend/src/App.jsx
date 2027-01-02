import { HashRouter, Navigate, Route, Routes } from 'react-router-dom';
import { SplashPage } from './pages/SplashPage.jsx';
import { LoginPage } from './pages/LoginPage.jsx';
import { PilihPeranPage } from './pages/PilihPeranPage.jsx';

export default function App() {
  return (
    <HashRouter>
      <Routes>
        <Route path="/" element={<SplashPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/pilih-peran" element={<PilihPeranPage />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
