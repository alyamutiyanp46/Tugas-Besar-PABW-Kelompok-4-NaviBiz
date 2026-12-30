/**
 * API client dasar untuk backend NestJS.
 * Base URL diambil dari environment variable VITE_API_URL (lihat .env.example).
 * Jangan pernah menaruh secret / service key di sini.
 */
export const API_BASE_URL = (import.meta.env.VITE_API_URL ?? '/api').replace(/\/+$/, '');
export const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';
const REQUEST_TIMEOUT_MS = 15000;
const SESSION_STORAGE_KEY = 'navibiz.session';
/** Ambil access token JWT dari sesi yang tersimpan di localStorage (lihat AuthContext). */
export function getAccessToken() {
    try {
        const raw = window.localStorage.getItem(SESSION_STORAGE_KEY);
        if (!raw)
            return null;
        const parsed = JSON.parse(raw);
        return parsed.accessToken ?? null;
    }
    catch {
        return null;
    }
}
export class ApiError extends Error {
    status;
    code;
    fieldErrors;
    constructor(message, status = 0, fieldErrors, code) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
        this.fieldErrors = fieldErrors;
        this.code = code;
    }
}
export function getErrorMessage(error) {
    if (error instanceof ApiError)
        return error.message;
    if (error instanceof Error)
        return error.message;
    return 'Terjadi kesalahan. Silakan coba lagi.';
}
export async function apiRequest(path, options = {}) {
    const { body, token, timeoutMs = REQUEST_TIMEOUT_MS, headers, ...init } = options;
    const authToken = token !== undefined ? token : getAccessToken();
    const controller = new AbortController();
    const timeout = window.setTimeout(() => controller.abort(), timeoutMs);
    try {
        const response = await fetch(`${API_BASE_URL}${path}`, {
            ...init,
            signal: controller.signal,
            headers: {
                Accept: 'application/json',
                ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
                ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
                ...headers,
            },
            body: body !== undefined ? JSON.stringify(body) : undefined,
        });
        if (!response.ok) {
            let message = `Permintaan gagal (${response.status}).`;
            let fieldErrors;
            let code;
            try {
                const data = (await response.json());
                if (Array.isArray(data.message))
                    message = data.message.join(', ');
                else if (data.message)
                    message = data.message;
                fieldErrors = data.fieldErrors ?? data.errors;
                code = data.code;
            }
            catch {
                // Body bukan JSON — pakai pesan default.
            }
            throw new ApiError(message, response.status, fieldErrors, code);
        }
        if (response.status === 204)
            return undefined;
        return (await response.json());
    }
    catch (error) {
        if (error instanceof ApiError)
            throw error;
        if (error instanceof DOMException && error.name === 'AbortError') {
            throw new ApiError('Permintaan terlalu lama. Periksa koneksi lalu coba lagi.', 408);
        }
        throw new ApiError('Tidak dapat terhubung ke server NaviBiz. Pastikan backend sudah berjalan, lalu coba lagi.', 0);
    }
    finally {
        window.clearTimeout(timeout);
    }
}
/** Simulasi latency agar state loading terlihat pada mode mock. */
export function mockDelay(ms = 320) {
    const { promise, resolve } = Promise.withResolvers();
    window.setTimeout(resolve, ms);
    return promise;
}
