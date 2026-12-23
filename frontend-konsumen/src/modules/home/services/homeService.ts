import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockCategories, mockPromo } from '../../../shared/services/mockDb';
import type { Category, Promo } from '../../../shared/types/entities';

export const homeService = {
  async getCategories(): Promise<Category[]> {
    if (!USE_MOCK) return apiRequest<Category[]>('/categories');
    await mockDelay(180);
    return clone(mockCategories);
  },

  async getPromo(): Promise<Promo | null> {
    if (!USE_MOCK) return apiRequest<Promo | null>('/promos/active');
    await mockDelay(180);
    return clone(mockPromo);
  },
};
