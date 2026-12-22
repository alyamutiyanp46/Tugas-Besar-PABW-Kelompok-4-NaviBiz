import { Home, Briefcase, Workflow, Users, UserRound } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';

const navItems = [
  { label: 'Beranda', icon: Home, path: '/dashboard' },
  { label: 'B-Plan', icon: Briefcase, path: '/bplan' },
  { label: 'Roadmap', icon: Workflow, path: '/roadmap' },
  { label: 'Forum', icon: Users, path: '/forum' },
  { label: 'Profil', icon: UserRound, path: '/profil' },
];

export function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  return (
    <nav className="bottom-nav" aria-label="Navigasi utama">
      {navItems.map(({ label, icon: Icon, path }) => {
        const isActive = location.pathname === path;
        return (
          <button
            key={label}
            className={isActive ? 'nav-item is-active' : 'nav-item'}
            type="button"
            onClick={() => navigate(path)}
          >
            <Icon size={22} strokeWidth={2.2} />
            <span>{label}</span>
          </button>
        );
      })}
    </nav>
  );
}