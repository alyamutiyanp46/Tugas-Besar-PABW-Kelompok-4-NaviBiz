import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState } from '../../../shared/services/mockDb';
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
function normalizePhone(value) {
    return value.replace(/\D/g, '').replace(/^0+/, '').replace(/^62/, '');
}
export const authService = {
    async login(input) {
        if (!USE_MOCK)
            return apiRequest('/auth/login', { method: 'POST', body: input });
        await mockDelay(480);
        const phone = normalizePhone(input.phone);
        const email = input.email.trim().toLowerCase();
        const fieldErrors = {};
        const phoneExists = mockState.accounts.some((account) => normalizePhone(account.user.phone) === phone);
        const emailExists = mockState.accounts.some((account) => account.user.email.toLowerCase() === email);
        if (!phoneExists)
            fieldErrors.phone = 'Nomor WhatsApp belum terdaftar.';
        if (!emailExists)
            fieldErrors.email = 'Alamat email belum terdaftar.';
        if (phoneExists && emailExists) {
            const account = mockState.accounts.find((item) => normalizePhone(item.user.phone) === phone && item.user.email.toLowerCase() === email);
            if (!account) {
                fieldErrors.phone = 'Nomor WhatsApp dan email tidak cocok.';
                fieldErrors.email = 'Nomor WhatsApp dan email tidak cocok.';
            }
            else if (account.password !== input.password) {
                fieldErrors.password = 'Password salah.';
            }
        }
        if (Object.keys(fieldErrors).length > 0) {
            throw new ApiError('Nomor WhatsApp, email, atau password salah.', 401, fieldErrors);
        }
        const account = mockState.accounts.find((item) => normalizePhone(item.user.phone) === phone && item.user.email.toLowerCase() === email);
        mockState.currentUser = clone(account.user);
        const session = {
            accessToken: 'mock-access-token',
            user: clone(account.user),
        };
        mockState.session = session;
        return clone(session);
    },
    async register(input) {
        if (!USE_MOCK)
            return apiRequest('/auth/register', { method: 'POST', body: input });
        await mockDelay(480);
        const fieldErrors = {};
        if (input.name.trim().length < 3)
            fieldErrors.name = 'Nama minimal 3 karakter.';
        if (!EMAIL_PATTERN.test(input.email.trim()))
            fieldErrors.email = 'Format email tidak valid.';
        const phone = normalizePhone(input.phone);
        if (phone.length < 9 || phone.length > 13) {
            fieldErrors.phone = 'Nomor WhatsApp harus 9-13 digit setelah +62.';
        }
        if (input.password.length < 8)
            fieldErrors.password = 'Password minimal 8 karakter.';
        if (Object.keys(fieldErrors).length > 0) {
            throw new ApiError('Periksa kembali data pendaftaranmu.', 422, fieldErrors);
        }
        const email = input.email.trim().toLowerCase();
        const duplicateErrors = {};
        if (mockState.accounts.some((account) => normalizePhone(account.user.phone) === phone)) {
            duplicateErrors.phone = 'Nomor WhatsApp sudah terdaftar. Silakan masuk.';
        }
        if (mockState.accounts.some((account) => account.user.email.toLowerCase() === email)) {
            duplicateErrors.email = 'Alamat email sudah terdaftar. Silakan masuk.';
        }
        if (Object.keys(duplicateErrors).length > 0) {
            throw new ApiError('Periksa kembali data pendaftaranmu.', 422, duplicateErrors);
        }
        const newUser = {
            id: `usr_${Date.now()}`,
            name: input.name.trim(),
            email,
            phone,
            location: 'Lokasi belum diatur',
            avatarUrl: null,
            role: 'konsumen',
            stats: { totalOrders: 0, favorites: 0, rewardPoints: 0 },
        };
        mockState.currentUser = newUser;
        mockState.accounts.push({ user: clone(newUser), password: input.password });
        const session = {
            accessToken: 'mock-access-token',
            user: clone(newUser),
        };
        mockState.session = session;
        return clone(session);
    },
    async loginWithGoogle() {
        if (!USE_MOCK)
            return apiRequest('/auth/google', { method: 'POST' });
        await mockDelay(500);
        const session = { accessToken: 'mock-access-token', user: clone(mockState.currentUser) };
        mockState.session = session;
        return clone(session);
    },
    async logout() {
        if (!USE_MOCK) {
            await apiRequest('/auth/logout', { method: 'POST' });
            return;
        }
        await mockDelay(150);
        mockState.session = null;
    },
    async getCurrentUser() {
        if (!USE_MOCK)
            return apiRequest('/users/me');
        await mockDelay(180);
        return clone(mockState.currentUser);
    },
};
