import { useEffect, useState } from 'react';
import { Button } from './Button';
import { Icon } from './Icon';
import { Input } from './Field';
/** Dialog alert untuk meminta izin lokasi pengguna (dengan fallback isi manual). */
export function LocationDialog({ open, loading = false, manual = false, error, onActivate, onDismiss, onSubmitManual, onClearError }) {
    const [manualValue, setManualValue] = useState('');
    useEffect(() => {
        if (open)
            setManualValue('');
    }, [open, manual]);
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
    const handleManualSubmit = (event) => {
        event.preventDefault();
        onSubmitManual?.(manualValue);
    };
    return (<div className="dialog-backdrop" role="presentation" onClick={() => {
            if (!loading)
                onDismiss();
        }}>
      <div className="dialog" role="alertdialog" aria-modal="true" aria-labelledby="location-dialog-title" aria-describedby="location-dialog-desc" onClick={(event) => event.stopPropagation()}>
        <span className="state__icon">
          <Icon name="location_on" size={30} filled/>
        </span>
        <h2 className="dialog__title" id="location-dialog-title">
          {manual ? 'Atur Lokasi' : 'Aktifkan Lokasi'}
        </h2>
        <p className="dialog__desc" id="location-dialog-desc">
          {manual
            ? 'Lokasi perangkat tidak bisa diakses. Tulis kota atau kecamatanmu agar UMKM terdekat tetap tampil.'
            : 'NaviBiz memakai lokasi kamu untuk menampilkan UMKM terdekat dan estimasi jarak di sekitarmu.'}
        </p>
        {manual ? (<form className="dialog__form" onSubmit={handleManualSubmit}>
            <Input label="Kota/Kecamatan" icon="location_on" placeholder="Contoh: Bandung, Jawa Barat" value={manualValue} autoFocus error={error || undefined} onChange={(event) => {
                setManualValue(event.target.value);
                if (error)
                    onClearError?.();
            }}/>
            <div className="dialog__actions">
              <Button type="submit" block size="lg" icon="save">
                Simpan Lokasi
              </Button>
              <Button variant="secondary" block onClick={onDismiss}>
                Nanti Saja
              </Button>
            </div>
          </form>) : (<div className="dialog__actions">
            <Button block size="lg" icon="my_location" loading={loading} onClick={onActivate}>
              Aktifkan Lokasi
            </Button>
            <Button variant="secondary" block onClick={onDismiss} disabled={loading}>
              Nanti Saja
            </Button>
          </div>)}
      </div>
    </div>);
}
