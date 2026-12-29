import { useEffect } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
/** Dialog alert untuk meminta izin lokasi pengguna. */
export function LocationDialog({ open, loading = false, error, onActivate, onDismiss }) {
    useEffect(() => {
        if (!open)
            return;
        const handleKey = (event) => {
            if (event.key === 'Escape' && !loading)
                onDismiss();
        };
        document.addEventListener('keydown', handleKey);
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        return () => {
            document.removeEventListener('keydown', handleKey);
            document.body.style.overflow = previousOverflow;
        };
    }, [open, loading, onDismiss]);
    if (!open)
        return null;
    return (<div className="dialog-backdrop" role="presentation" onClick={() => {
            if (!loading)
                onDismiss();
        }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="location-dialog-title" aria-describedby="location-dialog-desc" onClick={(event) => event.stopPropagation()}>
        <span className="state__icon">
          <Icon name="location_on" size={30} filled/>
        </span>
        <h2 className="dialog__title" id="location-dialog-title">
          Aktifkan Lokasi
        </h2>
        <p className="dialog__desc" id="location-dialog-desc">
          NaviBiz memakai lokasi kamu untuk menampilkan UMKM terdekat, estimasi jarak, dan promo di sekitarmu.
        </p>
        {error && (<p className="field-error" role="alert">
            <Icon name="error" size={14}/>
            {error}
          </p>)}
        <div className="dialog__actions">
          <Button block size="lg" icon="my_location" loading={loading} onClick={onActivate}>
            Aktifkan Lokasi
          </Button>
          <Button variant="secondary" block onClick={onDismiss} disabled={loading}>
            Nanti Saja
          </Button>
        </div>
      </div>
    </div>);
}
