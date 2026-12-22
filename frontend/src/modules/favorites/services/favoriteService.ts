import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockState, mockUmkms, withFavorite } from '../../../shared/services/mockDb';
import type { Umkm } from '../../../shared/types/entities';

export const favoriteService = {
  async listFavorites(): Promise<Umkm[]> {
    if (!USE_MOCK) return apiRequest<Umkm[]>('/favorites');
    await mockDelay(320);
    return clone(mockUmkms.filter((u) => mockState.favorites.has(u.id)).map(withFavorite));
  },

  async toggleFavorite(umkmId: string): Promise<boolean> {
    if (!USE_MOCK) {
      const res = await apiRequest<{ isFavorite: boolean }>(`/favorites/${umkmId}`, { method: 'POST' });
      return res.isFavorite;
    }
    await mockDelay(180);
    if (mockState.favorites.has(umkmId)) mockState.favorites.delete(umkmId);
    else mockState.favorites.add(umkmId);
    return mockState.favorites.has(umkmId);
  },
};
