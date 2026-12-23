import { Home, Map, Workflow, Users, UserRound } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

/**
 * BottomNav khusus role Calon Pemilik UMKM (item & fungsi tetap),
 * dengan style visual diselaraskan persis seperti Figma Acuan Global (Alya):
 * - Container putih bersih, hairline border atas, tinggi 66px
 * - Item aktif: icon di dalam rounded-rect biru lembut (#DBEAFE) + ikon/label #2563EB
 * - Item non-aktif: ikon outline tipis #94A3B8 + label #6B7280
 */
const NAV_ITEMS = [
  { label: 'Beranda', icon: Home, path: '/dashboard', match: ['/dashboard', '/bplan', '/modal', '/chat'] },
  { label: 'Peta', icon: Map, path: '/peta', match: ['/peta'] },
  { label: 'Roadmap', icon: Workflow, path: '/roadmap', match: ['/roadmap'] },
  { label: 'Forum', icon: Users, path: '/forum', match: ['/forum'] },
  { label: 'Profil', icon: UserRound, path: '/profil', match: ['/profil'] },
];

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="nb-bottom-nav" aria-label="Navigasi utama">
      {NAV_ITEMS.map(({ label, icon: Icon, path, match }) => {
        const isActive = match.some(
          (prefix) => location.pathname === prefix || location.pathname.startsWith(`${prefix}/`),
        );
        return (
          <button
            key={path}
            type="button"
            className={`nb-nav-item ${isActive ? 'is-active' : ''}`}
            onClick={() => navigate(path)}
            aria-current={isActive ? 'page' : undefined}
          >
            <span className="nb-nav-item__icon-wrap">
              <Icon size={20} strokeWidth={isActive ? 2.1 : 1.7} />
            </span>
            <span className="nb-nav-item__label">{label}</span>
          </button>
        );
      })}
    </nav>
  );
}
