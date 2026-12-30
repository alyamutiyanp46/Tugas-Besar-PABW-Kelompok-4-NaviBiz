import { useNavigate } from 'react-router-dom';
import { Icon } from './Icon';
/** Logo NaviBiz (mark biru + wordmark) — dipakai di landing & halaman auth. */
export function BrandLogo({ light = false, large = false }) {
    return (<span className={`brand${light ? ' brand--light' : ''}`}>
      <span className={`brand__mark${large ? ' brand__mark--lg' : ''}`} aria-hidden="true">
        <Icon name="storefront" size={large ? 26 : 18} filled/>
      </span>
      <span className="brand__text">
        Navi<span className="text-primary">Biz</span>
      </span>
    </span>);
}
export function TopBar({ title, right, onBack, backLabel = 'Kembali', large = false, }) {
    const navigate = useNavigate();
    return (<header className="app-header">
      <button type="button" className="icon-btn" aria-label={backLabel} onClick={onBack ?? (() => navigate(-1))}>
        <Icon name="arrow_back" size={24}/>
      </button>
      <h1 className={large ? 'page-title grow' : 'top-bar__title grow'}>{title}</h1>
      {right}
    </header>);
}
export function PageHeader({ title, subtitle, right, back = false, }) {
    const navigate = useNavigate();
    return (<header className="app-header app-header--stack">
      <div className="row grow">
        {back && (<button type="button" className="icon-btn" aria-label="Kembali" onClick={() => navigate(-1)}>
            <Icon name="arrow_back" size={24}/>
          </button>)}
        <div className="grow">
          <h1 className="page-title">{title}</h1>
          {subtitle && <p className="page-subtitle">{subtitle}</p>}
        </div>
      </div>
      {right}
    </header>);
}
