import { USE_MOCK, apiRequest, mockDelay } from '../../../shared/services/api';
import { clone, mockCategories, mockPromo } from '../../../shared/services/mockDb';
export const homeService = {
    async getCategories() {
        if (!USE_MOCK)
            return apiRequest('/categories');
        await mockDelay(180);
        return clone(mockCategories);
    },
    async getPromo() {
        if (!USE_MOCK)
            return apiRequest('/promos/active');
        await mockDelay(180);
        return clone(mockPromo);
    },
};
