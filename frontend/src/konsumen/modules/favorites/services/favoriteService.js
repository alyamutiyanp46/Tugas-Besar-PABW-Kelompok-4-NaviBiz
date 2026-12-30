import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState, mockUmkms, withFavorite } from '../../../shared/services/mockDb';
export const favoriteService = {
    async listFavorites() {
        if (!USE_MOCK)
            return apiRequest('/favorites');
        await mockDelay(320);
        return clone(mockUmkms.filter((u) => mockState.favorites.has(u.id)).map(withFavorite));
    },
    async toggleFavorite(umkmId) {
        if (!USE_MOCK) {
            const res = await apiRequest(`/favorites/${umkmId}`, { method: 'POST' });
            return res.isFavorite;
        }
        await mockDelay(180);
        if (mockState.favorites.has(umkmId))
            mockState.favorites.delete(umkmId);
        else
            mockState.favorites.add(umkmId);
        return mockState.favorites.has(umkmId);
    },
};
