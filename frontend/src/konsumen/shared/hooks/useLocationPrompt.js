import { useCallback, useEffect, useState } from 'react';
const GRANTED_KEY = 'navibiz.location.granted';
const DISMISSED_KEY = 'navibiz.location.dismissed';
function hasLocationGranted() {
    try {
        return Boolean(window.localStorage.getItem(GRANTED_KEY));
    }
    catch {
        return false;
    }
}
function isLocationDismissed() {
    try {
        return window.sessionStorage.getItem(DISMISSED_KEY) === '1';
    }
    catch {
        return false;
    }
}
/** Reset status dialog lokasi agar pop up muncul lagi setelah login. */
export function resetLocationPrompt() {
    try {
        window.localStorage.removeItem(GRANTED_KEY);
        window.sessionStorage.removeItem(DISMISSED_KEY);
    }
    catch {
        // Abaikan bila storage tidak tersedia.
    }
}
/** Ambil koordinat lokasi yang sudah diizinkan sebelumnya (jika ada). */
export function getGrantedLocation() {
    try {
        const raw = window.localStorage.getItem(GRANTED_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        if (typeof parsed?.lat !== 'number' || typeof parsed?.lng !== 'number')
            return null;
        return parsed;
    }
    catch {
        return null;
    }
}
/** Ubah koordinat menjadi nama lokasi yang mudah dibaca, fallback ke koordinat. */
export async function resolveLocationName(lat, lng) {
    try {
        const response = await fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${encodeURIComponent(lat)}&longitude=${encodeURIComponent(lng)}&localityLanguage=id`);
        if (response.ok) {
            const data = await response.json();
            const city = String(data.city || data.locality || '').trim();
            const admin = Array.isArray(data.localityInfo?.administrative) ? data.localityInfo.administrative : [];
            const province = String(admin[2]?.name || '').trim();
            const parts = [];
            if (city)
                parts.push(city);
            if (province && province.toLowerCase() !== city.toLowerCase())
                parts.push(province);
            if (parts.length > 0)
                return parts.join(', ');
        }
    }
    catch {
        // Jaringan tidak tersedia — pakai koordinat sebagai fallback.
    }
    return `Lokasi aktif (${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)})`;
}
/**
 * Menampilkan dialog izin lokasi secara otomatis saat halaman dibuka,
 * lalu meminta lokasi asli perangkat lewat navigator.geolocation.
 */
export function useLocationPrompt(options = {}) {
    const { onGranted } = options;
    const [open, setOpen] = useState(false);
    const [requesting, setRequesting] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        if (hasLocationGranted() || isLocationDismissed())
            return;
        const timer = window.setTimeout(() => setOpen(true), 500);
        return () => window.clearTimeout(timer);
    }, []);
    const dismiss = useCallback(() => {
        try {
            window.sessionStorage.setItem(DISMISSED_KEY, '1');
        }
        catch {
            // Abaikan bila storage tidak tersedia.
        }
        setError('');
        setOpen(false);
    }, []);
    const requestLocation = useCallback(() => {
        setError('');
        if (!('geolocation' in navigator)) {
            setError('Perangkat ini tidak mendukung fitur lokasi.');
            return;
        }
        setRequesting(true);
        navigator.geolocation.getCurrentPosition((position) => {
            try {
                window.localStorage.setItem(GRANTED_KEY, JSON.stringify({
                    lat: position.coords.latitude,
                    lng: position.coords.longitude,
                    updatedAt: Date.now(),
                }));
                window.sessionStorage.removeItem(DISMISSED_KEY);
            }
            catch {
                // Abaikan bila storage tidak tersedia.
            }
            setRequesting(false);
            setOpen(false);
            onGranted?.({
                lat: position.coords.latitude,
                lng: position.coords.longitude,
            });
        }, (geoError) => {
            setRequesting(false);
            if (geoError.code === geoError.PERMISSION_DENIED) {
                setError('Izin lokasi ditolak. Aktifkan izin lokasi di pengaturan browser, lalu coba lagi.');
            }
            else if (geoError.code === geoError.TIMEOUT) {
                setError('Waktu permintaan lokasi habis. Coba lagi.');
            }
            else {
                setError('Lokasi tidak tersedia saat ini. Coba lagi.');
            }
        }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 60000 });
    }, [onGranted]);
    return { open, requesting, error, requestLocation, dismiss };
}
