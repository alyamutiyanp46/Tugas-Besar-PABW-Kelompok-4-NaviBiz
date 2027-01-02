import { ApiError, USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState } from '../../../shared/services/mockDb';
export const addressService = {
    async listAddresses() {
        if (!USE_MOCK)
            return apiRequest('/addresses');
        await mockDelay(280);
        return clone(mockState.addresses);
    },
    async saveAddress(input, id) {
        if (!USE_MOCK) {
            return id
                ? apiRequest(`/addresses/${id}`, { method: 'PATCH', body: input })
                : apiRequest('/addresses', { method: 'POST', body: input });
        }
        await mockDelay(360);
        if (id) {
            const idx = mockState.addresses.findIndex((a) => a.id === id);
            if (idx < 0)
                throw new ApiError('Alamat tidak ditemukan.', 404);
            const updated = { ...mockState.addresses[idx], ...input, id };
            mockState.addresses[idx] = updated;
            if (updated.isPrimary)
                mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: a.id === id }));
            return clone(mockState.addresses.find((a) => a.id === id));
        }
        const created = {
            ...input,
            id: `addr_${Date.now()}`,
            isPrimary: input.isPrimary ?? mockState.addresses.length === 0,
        };
        if (created.isPrimary)
            mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: false }));
        mockState.addresses = [...mockState.addresses, created];
        return clone(created);
    },
    async deleteAddress(id) {
        if (!USE_MOCK) {
            await apiRequest(`/addresses/${id}`, { method: 'DELETE' });
            return;
        }
        await mockDelay(260);
        mockState.addresses = mockState.addresses.filter((a) => a.id !== id);
        if (mockState.addresses.length > 0 && !mockState.addresses.some((a) => a.isPrimary)) {
            mockState.addresses[0] = { ...mockState.addresses[0], isPrimary: true };
        }
    },
    async setPrimaryAddress(id) {
        if (!USE_MOCK) {
            await apiRequest(`/addresses/${id}/primary`, { method: 'PATCH' });
            return;
        }
        await mockDelay(200);
        mockState.addresses = mockState.addresses.map((a) => ({ ...a, isPrimary: a.id === id }));
    },
};
