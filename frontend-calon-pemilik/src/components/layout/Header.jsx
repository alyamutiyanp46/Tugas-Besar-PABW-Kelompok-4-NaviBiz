import { Bell } from 'lucide-react';

export function Header({ title, subtitle }) {
  return (
    <header className="app-header">
      <div>
        <p>{subtitle}</p>
        <strong>{title}</strong>
      </div>
      <button className="icon-button" type="button" aria-label="Notifikasi">
        <Bell size={20} strokeWidth={2.2} />
      </button>
    </header>
  );
}
