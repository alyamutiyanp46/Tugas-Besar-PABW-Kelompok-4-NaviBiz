import { ChevronLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export function PageHeader({
  title,
  subtitle,
  onBack,
  backTo,
  rightAction,
  transparent = false,
  hideBack = false,
}) {
  const navigate = useNavigate();

  const handleBack = () => {
    if (onBack) return onBack();
    if (backTo) return navigate(backTo);
    return navigate(-1);
  };

  return (
    <header className={`nb-header ${transparent ? 'nb-header--transparent' : ''}`}>
      <div className="nb-header__left">
        {!hideBack && (
          <button
            type="button"
            className="nb-header__back"
            onClick={handleBack}
            aria-label="Kembali"
          >
            <ChevronLeft size={20} strokeWidth={2.3} />
          </button>
        )}
        <div className="nb-header__text">
          {title && <h1 className="nb-header__title">{title}</h1>}
          {subtitle && <p className="nb-header__subtitle">{subtitle}</p>}
        </div>
      </div>
      {rightAction && <div className="nb-header__right">{rightAction}</div>}
    </header>
  );
}
