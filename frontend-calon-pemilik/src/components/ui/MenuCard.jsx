import { useNavigate } from 'react-router-dom';

export function MenuCard({ title, icon: Icon, tone = 'blue', to }) {
  const navigate = useNavigate();

  return (
    <button
      className={`menu-card menu-card--${tone}`}
      type="button"
      onClick={() => to && navigate(to)}
    >
      <span className="menu-card__icon">
        <Icon size={22} strokeWidth={2.2} />
      </span>
      <span className="menu-card__label">{title}</span>
    </button>
  );
}