/**
 * API client dasar untuk backend NestJS.
 * Base URL diambil dari environment variable VITE_API_URL (lihat .env.example).
 * Jangan pernah menaruh secret / service key di sini.
 */

export const API_BASE_URL = ((import.meta.env.VITE_API_URL as string | undefined) ?? '/api').replace(/\/+$/, '');
export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const REQUEST_TIMEOUT_MS = 15000;

export class ApiError extends Error {
  status: number;
  code?: string;
  fieldErrors?: Record<string, string>;

  constructor(message: string, status = 0, fieldErrors?: Record<string, string>, code?: string) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fieldErrors = fieldErrors;
    this.code = code;
  }
}

export function getErrorMessage(error: unknown): string {
  if (error instanceof ApiError) return error.message;
  if (error instanceof Error) return error.message;
  return 'Terjadi kesalahan. Silakan coba lagi.';
}

interface RequestOptions extends Omit<RequestInit, 'body'> {
  body?: unknown;
  token?: string | null;
  timeoutMs?: number;
}

export async function apiRequest<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const { body, token, timeoutMs = REQUEST_TIMEOUT_MS, headers, ...init } = options;
  const controller = new AbortController();
  const timeout = window.setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(`${API_BASE_URL}${path}`, {
      ...init,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...headers,
      },
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });

    if (!response.ok) {
      let message = `Permintaan gagal (${response.status}).`;
      let fieldErrors: Record<string, string> | undefined;
      let code: string | undefined;
      try {
        const data = (await response.json()) as {
          message?: string | string[];
          errors?: Record<string, string>;
          fieldErrors?: Record<string, string>;
          code?: string;
        };
        if (Array.isArray(data.message)) message = data.message.join(', ');
        else if (data.message) message = data.message;
        fieldErrors = data.fieldErrors ?? data.errors;
        code = data.code;
      } catch {
        // Body bukan JSON — pakai pesan default.
      }
      throw new ApiError(message, response.status, fieldErrors, code);
    }

    if (response.status === 204) return undefined as T;
    return (await response.json()) as T;
  } catch (error) {
    if (error instanceof ApiError) throw error;
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new ApiError('Permintaan terlalu lama. Periksa koneksi lalu coba lagi.', 408);
    }
    throw new ApiError('Tidak dapat terhubung ke server. Periksa koneksi internetmu.', 0);
  } finally {
    window.clearTimeout(timeout);
  }
}

/** Simulasi latency agar state loading terlihat pada mode mock. */
export function mockDelay(ms = 320): Promise<void> {
  const { promise, resolve } = Promise.withResolvers<void>();
  window.setTimeout(resolve, ms);
  return promise;
}
