import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState } from '../../../shared/services/mockDb';
import type { AuthSession, LoginInput, OtpChallenge, RegisterInput, User } from '../../../shared/types/entities';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MOCK_OTP = '123456';

function normalizePhone(value: string): string {
  return value.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
}

export const authService = {
  async login(input: LoginInput): Promise<AuthSession> {
    if (!USE_MOCK) return apiRequest<AuthSession>('/auth/login', { method: 'POST', body: input });
    await mockDelay(480);

    const phone = normalizePhone(input.phone);
    const email = input.email.trim().toLowerCase();
    const fieldErrors: Record<string, string> = {};

    const phoneExists = mockState.accounts.some((account) => normalizePhone(account.user.phone) === phone);
    const emailExists = mockState.accounts.some((account) => account.user.email.toLowerCase() === email);
    if (!phoneExists) fieldErrors.phone = 'Nomor WhatsApp belum terdaftar.';
    if (!emailExists) fieldErrors.email = 'Alamat email belum terdaftar.';
    if (phoneExists && emailExists) {
      const account = mockState.accounts.find(
        (item) => normalizePhone(item.user.phone) === phone && item.user.email.toLowerCase() === email,
      );
      if (!account) {
        fieldErrors.phone = 'Nomor WhatsApp dan email tidak cocok.';
        fieldErrors.email = 'Nomor WhatsApp dan email tidak cocok.';
      } else if (account.password !== input.password) {
        fieldErrors.password = 'Password salah.';
      }
    }
    if (Object.keys(fieldErrors).length > 0) {
      throw new ApiError('Nomor WhatsApp, email, atau password salah.', 401, fieldErrors);
    }

    const account = mockState.accounts.find(
      (item) => normalizePhone(item.user.phone) === phone && item.user.email.toLowerCase() === email,
    )!;
    mockState.currentUser = clone(account.user);
    const session: AuthSession = {
      accessToken: 'mock-access-token',
      user: clone(account.user),
    };
    mockState.session = session;
    return clone(session);
  },

  async register(input: RegisterInput): Promise<OtpChallenge> {
    if (!USE_MOCK) return apiRequest<OtpChallenge>('/auth/register', { method: 'POST', body: input });
    await mockDelay(480);

    const fieldErrors: Record<string, string> = {};
    if (input.name.trim().length < 3) fieldErrors.name = 'Nama minimal 3 karakter.';
    if (!EMAIL_PATTERN.test(input.email.trim())) fieldErrors.email = 'Format email tidak valid.';
    const phone = normalizePhone(input.phone);
    if (phone.length < 9 || phone.length > 13) {
      fieldErrors.phone = 'Nomor WhatsApp harus 9-13 digit setelah +62.';
    }
    if (input.password.length < 8) fieldErrors.password = 'Password minimal 8 karakter.';
    if (Object.keys(fieldErrors).length > 0) {
      throw new ApiError('Periksa kembali data pendaftaranmu.', 422, fieldErrors);
    }

    mockState.pendingRegistration = {
      input: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        phone,
        password: input.password,
      },
      code: MOCK_OTP,
    };
    return { phone, expiresInSeconds: 300, demoCode: MOCK_OTP };
  },

  async verifyRegisterOtp(phone: string, code: string): Promise<AuthSession> {
    if (!USE_MOCK) {
      return apiRequest<AuthSession>('/auth/register/verify', { method: 'POST', body: { phone, code } });
    }
    await mockDelay(480);

    const pending = mockState.pendingRegistration;
    if (!pending || pending.input.phone !== normalizePhone(phone)) {
      throw new ApiError('Kode OTP kedaluwarsa. Silakan daftar ulang.', 400);
    }
    if (code !== pending.code) {
      throw new ApiError('Kode OTP salah. Periksa kembali kode yang dikirim.', 422, { code: 'Kode OTP salah' });
    }

    const { input } = pending;
    const newUser: User = {
      id: `usr_${Date.now()}`,
      name: input.name,
      email: input.email,
      phone: input.phone,
      location: 'Lokasi belum diatur',
      avatarUrl: null,
      role: 'konsumen',
      stats: { totalOrders: 0, favorites: 0, rewardPoints: 0 },
    };
    mockState.currentUser = newUser;
    mockState.accounts.push({ user: clone(newUser), password: input.password });
    mockState.pendingRegistration = undefined;

    const session: AuthSession = {
      accessToken: 'mock-access-token',
      user: clone(newUser),
    };
    mockState.session = session;
    return clone(session);
  },

  async loginWithGoogle(): Promise<AuthSession> {
    if (!USE_MOCK) return apiRequest<AuthSession>('/auth/google', { method: 'POST' });
    await mockDelay(500);
    const session: AuthSession = { accessToken: 'mock-access-token', user: clone(mockState.currentUser) };
    mockState.session = session;
    return clone(session);
  },

  async logout(): Promise<void> {
    if (!USE_MOCK) {
      await apiRequest<void>('/auth/logout', { method: 'POST' });
      return;
    }
    await mockDelay(150);
    mockState.session = null;
  },

  async getCurrentUser(): Promise<User> {
    if (!USE_MOCK) return apiRequest<User>('/users/me');
    await mockDelay(180);
    return clone(mockState.currentUser);
  },
};
