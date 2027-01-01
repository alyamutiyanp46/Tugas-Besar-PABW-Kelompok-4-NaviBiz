import { useCallback, useEffect, useState } from 'react';
const GRANTED_KEY = 'navibiz.location.granted';
const DISMISSED_KEY = 'navibiz.location.dismissed';
const EMPTY_LOCATION = 'Lokasi belum diatur';
const GEO_TIMEOUT_MS = 8000;
const REVERSE_GEOCODE_URL = 'https://api.bigdatacloud.net/data/reverse-geocode-client';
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
function isCoordinate(value) {
    return typeof value === 'number' && Number.isFinite(value);
}
/** True bila profil sudah punya nama lokasi (bukan placeholder bawaan). */
export function hasUserLocation(location) {
    const value = String(location ?? '').trim();
    return Boolean(value) && value !== EMPTY_LOCATION;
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
/** Ambil koordinat/nama lokasi yang sudah diizinkan sebelumnya (jika ada). */
export function getGrantedLocation() {
    try {
        const raw = window.localStorage.getItem(GRANTED_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        const hasCoords = isCoordinate(parsed?.lat) && isCoordinate(parsed?.lng);
        const name = typeof parsed?.name === 'string' ? parsed.name.trim() : '';
        if (!hasCoords && !name)
            return null;
        return parsed;
    }
    catch {
        return null;
    }
}
function formatLocationName(data) {
    const city = String(data?.city || data?.locality || '').trim();
    const admin = Array.isArray(data?.localityInfo?.administrative) ? data.localityInfo.administrative : [];
    const province = String(admin[2]?.name || '').trim();
    const parts = [];
    if (city)
        parts.push(city);
    if (province && province.toLowerCase() !== city.toLowerCase())
        parts.push(province);
    return parts.join(', ');
}
async function fetchReverseGeocode(coords) {
    const params = new URLSearchParams({ localityLanguage: 'id' });
    if (coords) {
        params.set('latitude', String(coords.lat));
        params.set('longitude', String(coords.lng));
    }
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), GEO_TIMEOUT_MS);
    try {
        const response = await fetch(`${REVERSE_GEOCODE_URL}?${params.toString()}`, {
            signal: controller.signal,
        });
        if (!response.ok)
            return null;
        return (await response.json());
    }
    finally {
        window.clearTimeout(timeout);
    }
}
/** Ubah koordinat menjadi nama lokasi yang mudah dibaca, fallback ke koordinat. */
export async function resolveLocationName(lat, lng) {
    try {
        const data = await fetchReverseGeocode({ lat, lng });
        const name = data ? formatLocationName(data) : '';
        if (name)
            return name;
    }
    catch {
        // Jaringan tidak tersedia — pakai koordinat sebagai fallback.
    }
    return `Lokasi aktif (${Number(lat).toFixed(4)}, ${Number(lng).toFixed(4)})`;
}
/**
 * Perkiraan lokasi dari alamat IP (tanpa izin browser).
 * Dipakai sebagai fallback saat izin lokasi perangkat ditolak/tidak tersedia.
 */
export async function resolveIpLocation() {
    try {
        const data = await fetchReverseGeocode();
        const name = data ? formatLocationName(data) : '';
        if (!name)
            return null;
        const lat = Number(data.latitude);
        const lng = Number(data.longitude);
        return {
            name,
            lat: Number.isFinite(lat) ? lat : null,
            lng: Number.isFinite(lng) ? lng : null,
        };
    }
    catch {
        return null;
    }
}
function geolocationErrorMessage(geoError) {
    if (!geoError)
        return 'Perangkat ini tidak mendukung fitur lokasi. Tulis lokasi kamu secara manual.';
    if (geoError.code === 1) // PERMISSION_DENIED
        return 'Izin lokasi perangkat ditolak. Tulis lokasi kamu secara manual.';
    if (geoError.code === 3) // TIMEOUT
        return 'Waktu permintaan lokasi habis. Tulis lokasi kamu secara manual.';
    return 'Lokasi perangkat tidak tersedia saat ini. Tulis lokasi kamu secara manual.';
}
/**
 * Menampilkan dialog izin lokasi secara otomatis saat halaman dibuka,
 * lalu meminta lokasi asli perangkat lewat navigator.geolocation.
 * Bila izin ditolak/tidak tersedia, lokasi diperkirakan dari alamat IP lalu
 * ditawarkan pengisian manual agar fitur lokasi tetap bisa dipakai.
 */
export function useLocationPrompt(options = {}) {
    const { onGranted, skip = false } = options;
    const [open, setOpen] = useState(false);
    const [requesting, setRequesting] = useState(false);
    const [manual, setManual] = useState(false);
    const [error, setError] = useState('');
    useEffect(() => {
        if (skip || hasLocationGranted() || isLocationDismissed())
            return;
        const timer = window.setTimeout(() => setOpen(true), 500);
        return () => window.clearTimeout(timer);
    }, [skip]);
    const dismiss = useCallback(() => {
        try {
            window.sessionStorage.setItem(DISMISSED_KEY, '1');
        }
        catch {
            // Abaikan bila storage tidak tersedia.
        }
        setError('');
        setManual(false);
        setOpen(false);
    }, []);
    const clearError = useCallback(() => setError(''), []);
    const finish = useCallback((location) => {
        const stored = { name: location.name ?? '', updatedAt: Date.now() };
        if (isCoordinate(location.lat) && isCoordinate(location.lng)) {
            stored.lat = location.lat;
            stored.lng = location.lng;
        }
        try {
            window.localStorage.setItem(GRANTED_KEY, JSON.stringify(stored));
            window.sessionStorage.removeItem(DISMISSED_KEY);
        }
        catch {
            // Abaikan bila storage tidak tersedia.
        }
        setRequesting(false);
        setManual(false);
        setError('');
        setOpen(false);
        onGranted?.(location);
    }, [onGranted]);
    const activateFallback = useCallback(async (geoError) => {
        const estimate = await resolveIpLocation();
        if (estimate) {
            finish(estimate);
            return;
        }
        setRequesting(false);
        setManual(true);
        setError(geolocationErrorMessage(geoError));
    }, [finish]);
    const requestLocation = useCallback(() => {
        setError('');
        setManual(false);
        if (!('geolocation' in navigator)) {
            setRequesting(true);
            void activateFallback(null);
            return;
        }
        setRequesting(true);
        navigator.geolocation.getCurrentPosition((position) => {
            finish({
                lat: position.coords.latitude,
                lng: position.coords.longitude,
            });
        }, (geoError) => {
            void activateFallback(geoError);
        }, { enableHighAccuracy: true, timeout: GEO_TIMEOUT_MS, maximumAge: 60000 });
    }, [activateFallback, finish]);
    const submitManual = useCallback((value) => {
        const name = String(value ?? '').trim();
        if (name.length < 3) {
            setError('Nama lokasi minimal 3 karakter.');
            return;
        }
        finish({ name });
    }, [finish]);
    return { open, requesting, manual, error, requestLocation, dismiss, submitManual, clearError };
}
