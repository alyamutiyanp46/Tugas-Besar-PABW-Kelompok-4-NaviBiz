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
        const email = input.email.trim().toLowerCase();
        const account = mockState.accounts.find((item) => item.user.email.toLowerCase() === email);
        if (!account || account.password !== input.password) {
            throw new ApiError('Email atau password salah.', 401, {
                password: 'Email atau password salah.',
            });
        }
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
            stats: { totalOrders: 0, favorites: 0 },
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
    async forgotPassword(email) {
        if (!USE_MOCK)
            return apiRequest('/auth/forgot-password', { method: 'POST', body: { email } });
        await mockDelay(420);
        return { message: 'Jika email terdaftar, link reset password sudah dikirim ke email tersebut.' };
    },
    async resetPassword(input) {
        if (!USE_MOCK)
            return apiRequest('/auth/reset-password', { method: 'POST', body: input });
        await mockDelay(420);
        if (input.newPassword !== input.newPassword_confirmation) {
            throw new ApiError('Periksa kembali data password.', 422, {
                newPassword_confirmation: 'Konfirmasi password tidak cocok.',
            });
        }
        return { message: 'Password berhasil direset. Silakan masuk dengan password baru.' };
    },
    async changePassword(input) {
        if (!USE_MOCK)
            return apiRequest('/auth/change-password', { method: 'POST', body: input });
        await mockDelay(360);
        const email = mockState.currentUser?.email?.toLowerCase();
        const account = mockState.accounts.find((item) => item.user.email.toLowerCase() === email);
        if (!account) {
            throw new ApiError('Akun tidak ditemukan. Silakan masuk kembali.', 401);
        }
        if (account.password !== input.currentPassword) {
            throw new ApiError('Password saat ini salah.', 422, { currentPassword: 'Password saat ini salah.' });
        }
        if (input.newPassword !== input.newPassword_confirmation) {
            throw new ApiError('Periksa kembali data password.', 422, {
                newPassword_confirmation: 'Konfirmasi password tidak cocok.',
            });
        }
        if (input.newPassword === input.currentPassword) {
            throw new ApiError('Password baru harus berbeda dari password saat ini.', 422, {
                newPassword: 'Password baru harus berbeda dari password saat ini.',
            });
        }
        account.password = input.newPassword;
        return { message: 'Password berhasil diubah.' };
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
